/* GENERATED from src/cabin.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* cabin.ts (Aboard 7.4.3): the Mi-8's cabin as the page draws it and looks out of it, and the eye in a real head.

   Pure and presentation only. Nothing here is read by any battle, and nothing here writes into one: it reads the
   aircraft of parts (rotors.ts) and the men aboard them, and keeps what it works out in its own WeakMaps. The page loads
   it after portraits.js, where the headless battles and the battle's worker never reach; the tests and the tools
   require it by name.

     THE AIRCRAFT AS DRAWN   the battle's pose between the steps (draw-tween.js TW.rotor), with an attitude of its own:
                             the bank a coordinated turn needs, towards the turn, and the nose where the acceleration
                             puts it and down with speed, as a rotor's disc is tilted to pull; each reached on the
                             two-stage spring a head turns on, at a transport helicopter's rates (25 and 20 degrees a
                             second). The battle's own pitch and roll come from one step alone and jumped 1.2 rad in a
                             step; they are never hit-tested, so the drawing may be right. Height is the battle's, but
                             for a jump in the ground under it at a river bank, eased over a quarter of a second. A
                             little turbulence low and fast, on both the hull and the eye, never in the band where
                             vertical motion sickens.
     THE MAN IN THE SEAT     his joints laid out sat on the bench from his own body, the eye 8 cm forward of and 7.5 cm
                             above the pivot of his neck and turning with his head; his upper body turned about his hips
                             as the battle rides him (Riders 7.113: rotors.ts ridersStep, aboard.ts rideStep, driven by
                             what his seat feels of the aircraft's real motion, rotorFelt). Till then this file kept a
                             trunk of its own, a damped spring on his hips driven by a follower of the drawn path.
     WHERE HIS EYES GO       the battle's own attention rules, read in the page: a startle (the gun opening up beside
                             him, a round through the airframe, the man beside him hit, a man getting up near him), a
                             signal in his field, the opening he sees most of swept as senses.js sweeps an arc, or
                             facing in. Afresh every half second of battle time, on the step clock.
     GETTING OUT             the battle has decided the order out (rotorUnloadStep); read ahead: the touchdown from the
                             approach's own law run on a copy, each man's turn at the door or the clamshell, and a walk to
                             the sill that has him there at his turn.

   Everything is stepped once a battle step (sample, from river-cabin.js's wrap of the tween's `after`) and drawn
   between the steps by the tween's alpha, so a paused battle holds still and the same moment always gives the same
   frame. Trigonometry is the maths kit's (CinderDMath), so that a tool run headless and the page agree. */
(function (root     ) {
  'use strict';

  const DM = root.CinderDMath, RS = root.CinderRotors;
  if (!DM || !RS || !RS.model || !RS.model.cabins) return;
  const RT = RS.model, TAU = Math.PI * 2, G = 9.81, DEG = Math.PI / 180;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));
  const wrap = (a        ) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const lerp = (a        , b        , t        ) => a + (b - a) * t;
  const TWk = () => root.CinderTween || null;
  const hashStr = (s        ) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const unit = (n        , k        ) => ((Math.imul((n | 0) + 1, 2654435761) ^ Math.imul(k + 7, 40503)) >>> 0) / 4294967296;

  /* ---- the figures ---------------------------------------------------------------------------------------------- */

  const K = {
    /* the drawn attitude: the springs (w, the second stage's stiffness; vmax, the most it turns a second), the bank the
       battle allows, the nose up in the hover and down with speed (EST: +3 degrees hovering, -3 at 55 m/s) */
    roll: { w: 3, vmax: 25 * DEG }, rollFalling: { w: 3, vmax: 60 * DEG }, pitch: { w: 3, vmax: 20 * DEG },
    bankMax: .6, noseHover: .052, noseFall: .0019, smooth: .25,
    /* turbulence low over the fields (EST): roll and pitch amplitudes, three frequencies (Hz), all above the 0.1-0.3 Hz
       band where vertical motion sickens most (O'Hanlon & McCauley 1974) */
    turb: { roll: .5 * DEG, pitch: .35 * DEG, hz: [.55, .83, 1.21], w: [.5, .3, .2] },
    /* a jump in the ground under it, eased over this long (s), and what counts as one (m) */
    ease: { over: .25, jump: .1 },
    /* the head: Laurutis & Robinson's 600 degrees a second, 400 with STEADY VIEW; how far it turns off facing in, with
       the twist a man can make on the bench in armour (EST), and up and down (EST) */
    head: { w: 30, vmax: 600 * DEG, steadyVmax: 400 * DEG, yaw: 1.7, pitchLo: -.87, pitchHi: .7 },
    /* the gaze: chosen afresh this often (s); a startle held as senses.js holds one (SENSE.startle), the deaf side's
       wrong look (SENSE.wrongSide); a signal seen within this of where he is looking (rad) */
    gaze: { every: .5, startle: 2.4, wrongSide: 1.2, signalField: 1.6, getUp: 2 },
    /* the seated body: the eye over the pan from his stature (physique.js's eye 0.936, hip 0.530, and the hip joint's
       0.09 m over the pan, EST), the neck's pivot and where his back is */
    seat: { hipU: .36, neckU: .3, hipZ: .09, eyeK: .936 - .53 },
    /* the door line (EST): rising takes this long (s), walking stooped this fast (m/s), hurrying at most this fast; the
       commander up this long before wheels-down at the earliest, the straight-down descent permitting; going down onto
       the sill and round to face out of the door takes this long (s) */
    walk: { rise: .5, speed: 1, hurry: 2.5, early: 3.1, standU: .55, margin: .3, kneel: .35, gap: .7 },
    /* the door's mouth as drawn (EST). Till 7.4.4 the battle sat a man in the door's after half (rotors.ts seat 1), and the gun's
       pivot at its forward edge: the sill is this far aft of the forward edge and this far in from the wall, between
       them; the doorway man leans aft this far while another of the door line comes to the sill (all of it within the
       first distance of the sill, none beyond the second, m); the engineer kneels this far forward of the pivot and this
       far in from it, clear of the way to the sill */
    door: { sillAft: .36, sillIn: .25, lean: .2, leanNear: [.2, 1], engFwd: .15, engIn: .42 },
    /* the drop (s): from the sill to his crouched eye, inside the battle's 0.6 s hold; the leaves of the clamshell (s);
       a man of the door line seen going out (s): the sill, the drop and two strides, ending at his let-off */
    drop: .45, leaves: 1.5, jump: .9,
    /* the crew's signs, held this long (s); the commander repeats them this long after (s) */
    sign: { hold: 2, repeat: .4 },
    /* the door gun as drawn: its slew (rad/s), and with nothing to fire at, its sweep of the battle's arc */
    gun: { slew: 90 * DEG, sweep: 25 * DEG },
  };

  /* ---- springs ------------------------------------------------------------------------------------------------- */

  /* The two-stage spring a head turns on (draw-tween.js headStep): where it means to go chases the target no faster
     than vmax, and the thing itself chases that; each critically damped, solved exactly over 1/240 s pieces, so it
     starts from rest and stops into rest. Here with the maths kit's exp. */
                                                              
  const sp0 = (a        )     => ({ x: a, v: 0, r: a, rv: 0 });
  function spring2(s    , target        , dt        , w        , vmax        )         {
    if (!(dt > 0) || !Number.isFinite(target)) return s.x;
    const n = Math.min(64, Math.max(1, Math.ceil(dt * 240))), h = dt / n, ex = DM.exp(-w * h);
    for (let i = 0; i < n; i++) {
      const r0 = s.r;
      let e = s.r - target, c = s.rv + w * e, r = target + (e + c * h) * ex, rv = (s.rv - w * c * h) * ex;
      if (r - r0 > vmax * h) { r = r0 + vmax * h; rv = vmax; } else if (r0 - r > vmax * h) { r = r0 - vmax * h; rv = -vmax; }
      s.r = r; s.rv = rv;
      e = s.x - r; c = s.v + w * e; s.x = r + (e + c * h) * ex; s.v = (s.v - w * c * h) * ex;
    }
    if (!Number.isFinite(s.x + s.v + s.r + s.rv)) { s.x = s.r = target; s.v = s.rv = 0; }
    return s.x;
  }

  /* ---- the aircraft's frame, with the drawn attitude ---------------------------------------------------------------- */

  /* The frame's rotation, local to world: roll about x, then pitch about y, through a point 2 m up (river-fx.js's xf, the
     right way round: positive roll puts the starboard side down, positive pitch the nose up), then the heading. */
  const legOf = (h     )         => { const FL = root.CinderFlight; return FL && FL.legReach ? FL.legReach(h) : 0; };
  const rolledOf = (h     )         => { const FL = root.CinderFlight; return FL && FL.wheelRolled ? FL.wheelRolled(h) : 0; };
  function frameOf(P     ) {
    P.ca = DM.cos(P.angle); P.sa = DM.sin(P.angle); P.cp = DM.cos(P.pitch); P.sp = DM.sin(P.pitch); P.cr = DM.cos(P.roll); P.sr = DM.sin(P.roll);
    return P;
  }
  function rotW(P     , v          , out           ) {
    const y1 = v[1] * P.cr + v[2] * P.sr, z1 = -v[1] * P.sr + v[2] * P.cr;
    const x2 = v[0] * P.cp - z1 * P.sp, z2 = v[0] * P.sp + z1 * P.cp;
    const o = out || [0, 0, 0];
    o[0] = x2 * P.ca - y1 * P.sa; o[1] = x2 * P.sa + y1 * P.ca; o[2] = z2;
    return o;
  }
  function rotL(P     , v          , out           ) {
    const x = v[0] * P.ca + v[1] * P.sa, y = -v[0] * P.sa + v[1] * P.ca, z = v[2];
    const x1 = x * P.cp + z * P.sp, z1 = -x * P.sp + z * P.cp;
    const o = out || [0, 0, 0];
    o[0] = x1; o[1] = y * P.cr - z1 * P.sr; o[2] = y * P.sr + z1 * P.cr;
    return o;
  }
  function toWorld(P     , l          , out           ) {
    const o = rotW(P, [l[0], l[1], l[2] - 2], out);
    o[0] += P.x; o[1] += P.y; o[2] += P.base + 2;
    return o;
  }
  function toLocal(P     , w                                                , out           ) {
    const a      = w, wx = Array.isArray(a) ? a[0] : a.x, wy = Array.isArray(a) ? a[1] : a.y, wz = Array.isArray(a) ? a[2] : a.z;
    const o = rotL(P, [wx - P.x, wy - P.y, wz - P.base - 2], out);
    o[2] += 2;
    return o;
  }
  /* A look in the aircraft's frame (an azimuth, an elevation and a roll of the head) as the eye's camera wants it: the
     heading, pitch and roll of povMatrix (gl-world.js), whose roll is positive with the right-hand side of the view down. */
  function lookWorld(P     , az        , el        , roll         ) {
    const ce = DM.cos(el), se = DM.sin(el), ca = DM.cos(az), sa = DM.sin(az);
    const F = [ce * ca, ce * sa, se];
    let U = [-se * ca, -se * sa, ce];
    if (roll) { const R = [-sa, ca, 0], c = DM.cos(roll), s = DM.sin(roll); U = [U[0] * c + R[0] * s, U[1] * c + R[1] * s, U[2] * c + R[2] * s]; }
    const Fw = rotW(P, F), Uw = rotW(P, U);
    const yaw = DM.atan2(Fw[1], Fw[0]), hz = Math.sqrt(Fw[0] * Fw[0] + Fw[1] * Fw[1]), pitch = DM.atan2(Fw[2], hz);
    const cy = DM.cos(yaw), sy = DM.sin(yaw), cpp = DM.cos(pitch), spp = DM.sin(pitch);
    const c = -Uw[0] * spp * cy - Uw[1] * spp * sy + Uw[2] * cpp, s = -Uw[0] * sy + Uw[1] * cy;
    return { yaw, pitch, roll: DM.atan2(s, c), F: Fw };
  }
  /* The direction from a point to another in the frame, as an azimuth and an elevation. */
  function aimAt(from          , to          ) {
    const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], hz = Math.sqrt(dx * dx + dy * dy);
    return { az: DM.atan2(dy, dx), el: DM.atan2(dz, hz), d: Math.sqrt(dx * dx + dy * dy + dz * dz) };
  }

  /* ---- the records ---------------------------------------------------------------------------------------------- */

  const AIR = new WeakMap          ();
  const stats = { easedFrames: 0, easeMax: 0, cuts: 0, doorLine: 0, struckAway: 0, samples: 0 };
  let FOCUS      = null, STEADY = true;
  /* (Seen aboard) aircraft the page draws near the eye this second, with the time it last said so: their men walked too */
  const NEARBY = new WeakMap             ();
  function recOf(h     ) {
    let R = AIR.get(h);
    if (!R) {
      R = { roll: 0, pitch: 0, pRoll: 0, pPitch: 0, rs: sp0(0), ps: sp0(0), w: 0, acc: 0, yawRate: 0, lastAngle: h.angle, lastSpeed: h.speed, t: null,
        off: 0, pOff: 0, offRate: 0, lastBase: null, lastH: h.h, hits: {}, struck: [], burstFrom: null, burst: null,
        gun: { yaw: Math.PI / 2, pitch: -.15, pYaw: Math.PI / 2, pPitch: -.15, dir: 1 },
        gun2: { yaw: -Math.PI / 2, pitch: -.15, pYaw: -Math.PI / 2, pPitch: -.15, dir: 1 }, men: new Map(), plan: null, signs: [], approachAt: null, landedSeen: null,
        n: 0, poseKey: '', pose: null, tw: {} };
      AIR.set(h, R);
    }
    return R;
  }
  const typeCabin = (h     ) => h && h.type && h.type.seats ? RT.cabins[h.kind] || null : null;

  /* ---- the attitude, the ground's jumps, the follower: every aircraft, every step -------------------------------------- */

  const flies = (s        ) => s === 'ENROUTE' || s === 'APPROACH' || s === 'LIFTING' || s === 'ORBIT' || s === 'ATTACK' || s === 'HOLDING';
  /* (In hot 7.12) An aircraft flown by the forces on it (flight.ts, its h.fm its own) has a real attitude: the one its
     thrust is pointed by, the one its guns and its sight are laid from. That is what is drawn, step to step as the draw
     tween carries its position, and nothing invented on top (the flight's own tremor is in it). On the ground, falling
     or down, the drawing is as before. */
  /* (The rotor's own speed 7.204: and one flown down on its forces with its engines gone, rotor-pilot.ts flyDown: the
     flare's nose-up and the cushion's level are the aircraft's own) */
  const flown = (h     ) => !!h.fm && h.fm.owner === h && (flies(h.state) || h.state === 'HOVER' || h.state === 'FLOWN' || h.state === 'FALLING' && !!h.fallFlown);
  function attitudeStep(R     , h     , dt        ) {
    if (flown(h) && Number.isFinite(h.pitch) && Number.isFinite(h.roll)) {
      R.lastAngle = h.angle; R.lastSpeed = h.speed; R.w = 0; R.acc = 0;
      R.pRoll = R.roll; R.pPitch = R.pitch; R.real = true;
      R.roll = h.roll; R.pitch = h.pitch;
      /* the springs kept where the aircraft is, so that a hand-over back to the drawn attitude starts from here at rest */
      R.rs.x = R.rs.r = R.roll; R.rs.v = R.rs.rv = 0; R.ps.x = R.ps.r = R.pitch; R.ps.v = R.ps.rv = 0;
      return;
    }
    R.real = false;
    /* the turn's rate and the acceleration along, each smoothed over a quarter of a second */
    const k = 1 - DM.exp(-dt / K.smooth);
    const w = wrap(h.angle - R.lastAngle) / dt, a = (h.speed - R.lastSpeed) / dt;
    R.w += (clamp(w, -3, 3) - R.w) * k; R.acc += (clamp(a, -12, 12) - R.acc) * k;
    R.yawRate += (clamp(w, -4, 4) - R.yawRate) * k;
    R.lastAngle = h.angle; R.lastSpeed = h.speed;
    const fly = flies(h.state), v = h.speed;
    const bank = fly ? clamp(DM.atan(v * R.w / G), -K.bankMax, K.bankMax) : 0;
    /* (in the last few metres of height the nose comes to the hover's, as a pilot levels before the wheels touch, EST: the
       battle brakes at its full rate to the last step, and an aircraft drawn on its braking attitude to the ground pivoted
       level on its wheels afterwards) */
    const low = h.state === 'APPROACH' ? clamp((h.h - .6) / 3, 0, 1) : 1;
    const nose = fly ? K.noseHover + low * (DM.atan2(-R.acc, G) - K.noseFall * v) : 0;
    R.pRoll = R.roll; R.pPitch = R.pitch;
    /* going down, and lying where it came down, the battle's own roll: the way it fell */
    const down = h.state === 'FALLING' || h.state === 'DOWN', RO = down ? K.rollFalling : K.roll;
    R.roll = spring2(R.rs, down ? clamp(h.roll || 0, -1.2, 1.2) : bank, dt, RO.w, RO.vmax);
    R.pitch = spring2(R.ps, nose, dt, K.pitch.w, K.pitch.vmax);
  }
  function easeStep(R     , h     , base        , dt        , t        ) {
    R.pOff = R.off;
    if (R.lastBase != null) {
      /* what the ground did under it this step: the change of its base less its own climb. A river's bank under it is a
         staircase of such steps a few battle steps apart: each is eased over no longer than the time since the last, so
         that they do not pile up (eased over a quarter of a second each, the drawn hull fell 1.4 m behind the struck one
         at the Vir) */
      const dg = (base - R.lastBase) - (h.h - R.lastH);
      if (Math.abs(dg) > K.ease.jump && Math.abs(dg) < 6) {
        const over = R.jumpT == null ? K.ease.over : clamp(t - R.jumpT, 2 * dt, K.ease.over);
        R.off -= dg; R.offRate = Math.abs(R.off) / over; R.jumpT = t;
      }
    }
    if (R.off) { const d = R.offRate * dt; R.off = Math.abs(R.off) <= d ? 0 : R.off - Math.sign(R.off) * d; }
    R.lastBase = base; R.lastH = h.h;
  }

  /* ---- the door gun as drawn: laid where the battle lays it ----------------------------------------------------------- */

  /* (Seen aboard) `k` 1: the second gun (the H-60's port M134, its own gunner's), laid the same way from its own pivot */
  function gunStep(sim     , R     , h     , P     , dt        , k = 0) {
    const C = typeCabin(h), g = h.type.guns && h.type.guns[k], Gs = h.guns && h.guns[k];
    if (!C || !g || !Gs || (k && !C.gun2)) return;
    const D = k ? R.gun2 : R.gun;
    D.pYaw = D.yaw; D.pPitch = D.pitch;
    let wantYaw                = null, wantPitch = -.12;
    const u = Gs.target != null && sim.unitById ? sim.unitById(Gs.target) : null;
    if (u && u.alive) {
      /* rotorDoorGun's own lay: at the middle of him, laid off for the drop over the time of flight, without its scatter */
      const gz = sim.rotorBase(h), from = RS.toWorld(h, gz, g.at), z = (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + (u.posture === 'prone' ? .25 : .9);
      const dx = u.x - from.x, dy = u.y - from.y, dz = z - from.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const tof = g.drag ? (DM.exp(g.drag * d) - 1) / (g.drag * g.speed) : d / g.speed;
      const yaw = DM.atan2(dy, dx), pitch = DM.atan2(dz, Math.sqrt(dx * dx + dy * dy)) + 4.905 * tof * tof / d;
      const v = rotL(P, [DM.cos(yaw) * DM.cos(pitch), DM.sin(yaw) * DM.cos(pitch), DM.sin(pitch)]);
      wantYaw = DM.atan2(v[1], v[0]); wantPitch = DM.atan2(v[2], Math.sqrt(v[0] * v[0] + v[1] * v[1]));
    }
    const side = Math.PI / 2 * (g.side || 1), arc = g.arc || 1.25;
    if (wantYaw == null) {
      /* nothing to fire at: over the battle's arc and back */
      const next = D.yaw + D.dir * K.gun.sweep * dt;
      if (Math.abs(wrap(next - side)) > arc) D.dir = -D.dir;
      wantYaw = D.yaw + D.dir * K.gun.sweep * dt;
    }
    const laid = side + clamp(wrap((wantYaw          ) - side), -arc, arc), st = K.gun.slew * dt;
    D.yaw = D.yaw + clamp(wrap(laid - D.yaw), -st, st);
    D.pitch = D.pitch + clamp(clamp(wantPitch, -.9, .5) - D.pitch, -st, st);
  }
  /* The gun in the frame, as drawn at the frame's alpha: its pivot, the line it is laid along, its muzzle. */
  function gunAt(h     , a        , k         ) {
    const C = typeCabin(h), R = AIR.get(h);
    if (!C || (k && !C.gun2)) return null;
    const y0 = k ? -Math.PI / 2 : Math.PI / 2, D = R ? (k ? R.gun2 : R.gun) : { yaw: y0, pitch: -.15, pYaw: y0, pPitch: -.15 };
    const yaw = D.pYaw + wrap(D.yaw - D.pYaw) * a, pitch = lerp(D.pPitch, D.pitch, a);
    const dir = [DM.cos(pitch) * DM.cos(yaw), DM.cos(pitch) * DM.sin(yaw), DM.sin(pitch)], p = k ? C.gun2 : C.gun.pivot, L = C.gun.barrel;
    return { pivot: p, dir, yaw, pitch, muzzle: [p[0] + dir[0] * L, p[1] + dir[1] * L, p[2] + dir[2] * L] };
  }

  /* ---- reading ahead: the touchdown, the turns at the exits ----------------------------------------------------------- */

  const angleTo = (a        , b        ) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
  /* The approach's law (rotors.ts approachStep and fly) run forward on a copy, with the same arithmetic in the same order
     on the same step clock, so the step it puts down on is the battle's: the brake speed √(2·decel·0.85·(d−6)), the creep
     at 4 m/s, the stop inside 4 m below 2.5 m/s, and the height under 0.6 m. The height is flown as the approach flies it
     over open ground: straight down once over the spot (exact), and short of it the approach's own profile without what
     stands near it, which only the battle's cached grid knows (rotorTopNear builds it, so it is not called here). On the
     airfield's spots the height is never the last of the three to be met; on a spot among trees it can be, a few steps
     late. Null if it cannot say. */
  /* (Flown in 7.107) an aircraft flown by its forces and its pilot's hands is read ahead by the battle itself, on a copy
     flown by the same forces and hands (rotors.ts rotorTouchdownAhead): this file keeps no law of its own for it. Read
     again each half second of battle time, and whenever its landing is changed. */
  const AHEAD = new WeakMap                                      ();
  function touchdownAhead(h     , sim     ) {
    const T = h.type, lz = h.lz, dt = sim.stepSeconds || 1 / 60;
    if (h.state === 'LANDED' || h.state === 'UNLOADING') return { t: h.landedAt != null ? h.landedAt : sim.time, desc: null, exact: true };
    if (h.state !== 'APPROACH' || !lz || h.evade) return null;
    const RP = root.CinderRotorPilot;
    if (RP && RP.wants(sim, h) && sim.rotorTouchdownAhead) {
      const c = AHEAD.get(h);
      if (c && c.lz === lz && sim.time - c.at < .5 && sim.time >= c.at) return c.v;
      const r = sim.rotorTouchdownAhead(h), v = r ? { t: r.t, desc: r.desc, exact: false } : null;
      AHEAD.set(h, { at: sim.time, lz, v });
      return v;
    }
    let x = h.x, y = h.y, angle = h.angle, speed = h.speed, hh = h.h, t = sim.time, desc                = null;
    const yawRate = h.yawRate || 0, maxV = (h.power < 1 ? .6 : 1) * T.max;
    for (let i = 0; i < 6000; i++) {
      t += dt;
      const d = Math.hypot(lz.x - x, lz.y - y);
      const brake = Math.sqrt(2 * T.decel * .85 * Math.max(0, d - 6));
      let want = d < 4 ? 0 : Math.max(RT.creep, Math.min(T.cruise, brake));
      want = Math.min(want, maxV);
      const dx = lz.x - x, dy = lz.y - y;
      const goal = d > .5 ? DM.atan2(dy, dx) : angle, err = angleTo(angle, goal);
      const rate = speed < 12 ? .55 : T.turn * Math.min(1.6, 50 / Math.max(20, speed));
      const turn = clamp(err, -rate * dt, rate * dt);
      angle += turn + yawRate * dt;
      const corner = Math.abs(err) > .9 ? .45 : 1, target = want * corner;
      if (speed < target) speed = Math.min(target, speed + T.acc * dt);
      else speed = Math.max(target, speed - T.decel * dt);
      const step = speed * dt;
      x += DM.cos(angle) * step; y += DM.sin(angle) * step;
      const wantH = d > 260 ? Math.max(T.low, hh) : d < 22 ? 0 : Math.max(d > 60 ? RT.clear : 2, RT.flareFrom * Math.min(1, d / 260));
      hh = Math.max(0, hh + clamp((wantH - hh) * 1.2, -T.sink, T.climb) * dt);
      if (desc == null && d < 22) desc = t;
      if (d < 4 && speed < 2.5 && hh < .6) return { t, desc, exact: false };
    }
    return null;
  }
  /* When the battle will let man k of n out, and of which exit (rotors.ts rotorUnloadStep): the door takes h.men[0] every
     1.05 s and the clamshell the last of h.men every 0.8 s, both from the first UNLOADING step, so k goes by whichever end
     reaches him first. */
  function turnOf(k        , n        , tDoor        , tClam        , T     ) {
    const d = tDoor + k * T.doors[0].every, c = tClam + (n - 1 - k) * T.doors[1].every;
    return d <= c ? { door: 0, t: d } : { door: 1, t: c };
  }
  /* The battle's step clock from now: the first step whose time is at or past t, by the same additions the battle makes
     (sim.js: this.time += dt), since a let-off waits for `this.time < next` to fail. */
  function stepAt(sim     , t        ) {
    const dt = sim.stepSeconds || 1 / 60;
    let s = sim.time, n = 0;
    while (s < t && n < 20000) { s += dt; n++; }
    return s;
  }
  /* The order out, read ahead: each man aboard, his exit (0 the door, 1 the clamshell) and the step he is let off at.
     Exact once unloading has started (h.unloadNext is the battle's own number); from the approach, as exact as the read
     touchdown. Null while it cannot be read. */
  function exitPlan(h     , sim     ) {
    const T = h.type, n = h.men.length, dt = sim.stepSeconds || 1 / 60;
    /* (Seen aboard) a cabin whose men do not yet walk to its doors as drawn (the H-60's: its two doors are not the Mi-8's
       door and clamshell): no plan, and they are seated until the battle lets them off */
    const Cw = typeCabin(h);
    if (Cw && Cw.walks === false) return null;
    if (!T.doors || T.doors.length < 2 || !n) return null;
    let t0d        , t0c        , exact = false, td      = null;
    if (h.state === 'UNLOADING') {
      t0d = h.unloadNext && h.unloadNext[T.doors[0].key] != null ? h.unloadNext[T.doors[0].key] : sim.time + dt;
      t0c = h.unloadNext && h.unloadNext[T.doors[1].key] != null ? h.unloadNext[T.doors[1].key] : sim.time + dt;
      exact = true;
    } else if (h.state === 'LANDED' && (h.unload || h.unloadAll)) { t0d = t0c = sim.time + dt; exact = true; }
    else if (h.state === 'APPROACH' && (h.unload || h.unloadAll)) {
      td = touchdownAhead(h, sim);
      if (!td) return null;
      t0d = t0c = td.t + dt;
    } else return null;
    /* each exit's sequence of let-offs on the step clock: the next one is a step at or past the last one plus `every` */
    const seq = (t0        , every        , m        ) => { const out           = []; let t = stepAt(sim, t0); for (let i = 0; i < m; i++) { out.push(t); t = stepAt(sim, t + every); } return out; };
    const D = seq(t0d, T.doors[0].every, n), Cl = seq(t0c, T.doors[1].every, n);
    const men        = [];
    /* (In and out) by the nearer door (the H-60's): the let-offs in the battle's order (door by door within a step), each
       door's next man the nearest aboard it (rotors.ts nextOut) */
    /* (Mount up 7.150) in a cabin whose men use the nearer door (the H-60's), each man down off the floor in his own time
       (doorway.ts wayClimbTime, as rotors.ts lets him off): the two doors' next let-offs played forward, the earlier first and
       the first door on a tie, as the battle's loop. (The Mi-8's door line and clamshell keep their own times: its walk to the
       door is drawn to them.) */
    if (Cw && Cw.exits === 'nearest' && sim.wayClimbTime) {
      {
        /* (The remodel 7.237) every way out the type has, each from its own next let-off (the Mi-8's two doors and its
           clamshell; the H-60's two doors as before), the earliest first and the first on a tie */
        const nx           = [], left = h.men.slice();
        for (let q = 0; q < T.doors.length; q++) nx.push(stepAt(sim, h.state === 'UNLOADING' ? (h.unloadNext && h.unloadNext[T.doors[q].key] != null ? h.unloadNext[T.doors[q].key] : sim.time + dt) : q ? t0c : t0d));
        while (left.length) {
          let d = 0;
          for (let q = 1; q < nx.length; q++) if (nx[q] < nx[d]) d = q;
          const id = RS.model.nextOut(h, T.doors[d], left);
          left.splice(left.indexOf(id), 1);
          men.push({ id, k: men.length, door: d, t: nx[d] });
          const u = sim.unitById ? sim.unitById(id) : null;
          nx[d] = stepAt(sim, nx[d] + (u ? sim.wayClimbTime(u, h, 'out') + 0.25 : T.doors[d].every));
        }
        return { men, exact, touchdown: td ? td.t : h.landedAt, desc: td ? td.desc : null, at: sim.time };
      }
    }
    if (Cw && Cw.exits === 'nearest') {
      const ev        = [];
      for (let k = 0; k < n; k++) { ev.push({ t: D[k], d: 0 }); ev.push({ t: Cl[k], d: 1 }); }
      ev.sort((a, b) => a.t - b.t || a.d - b.d);
      const left = h.men.slice();
      for (const e of ev) {
        if (!left.length) break;
        const id = RS.model.nextOut(h, T.doors[e.d], left);
        left.splice(left.indexOf(id), 1);
        men.push({ id, k: men.length, door: e.d, t: e.t });
      }
      return { men, exact, touchdown: td ? td.t : h.landedAt, desc: td ? td.desc : null, at: sim.time };
    }
    for (let k = 0; k < n; k++) {
      const d = D[k], c = Cl[n - 1 - k];
      men.push({ id: h.men[k], k, door: d <= c ? 0 : 1, t: d <= c ? d : c });
    }
    return { men, exact, touchdown: td ? td.t : h.landedAt, desc: td ? td.desc : null, at: sim.time };
  }

  /* ---- the crew's reckoning, and their signs -------------------------------------------------------------------------- */

  /* The plan's own clock: the flight as river-launch timed it on paper (its length at 48 m/s and twelve seconds to put
     down). On seed 11 it runs a few seconds ahead of the flight, as a crew's reckoning may. */
  function planClock(h     ) { return h.launchAt != null && h.routeLen ? h.launchAt + h.routeLen / 48 + 12 : null; }
  /* The engineer's signs by that clock (a raised finger at a minute, a flat hand at thirty seconds), "stand by" as the
     approach starts and "go" at wheels-down; each waits for the end of a burst, and the commander repeats it. */
  function signStep(sim     , R     , h     ) {
    const due                            = [['minute', planClock(h) != null ? (planClock(h)          ) - 60 : null], ['thirty', planClock(h) != null ? (planClock(h)          ) - 30 : null],
      ['standby', R.approachAt], ['go', R.landedSeen]];
    const Gs = h.guns && h.guns[0], firing = !!Gs && sim.time < (Gs.until || 0);
    for (const [kind, at] of due) {
      if (at == null || sim.time < at || R.signs.some((s     ) => s.kind === kind)) continue;
      if (h.state === 'WAITING' || firing && kind !== 'go') continue;
      R.signs.push({ kind, from: sim.time, until: sim.time + K.sign.hold, by: 'engineer' });
      R.signs.push({ kind, from: sim.time + K.sign.repeat, until: sim.time + K.sign.repeat + K.sign.hold, by: 'commander' });
    }
  }
  function signAt(h     , t        , by        ) {
    const R = AIR.get(h);
    if (!R) return null;
    for (const s of R.signs) if (s.by === by && t >= s.from && t < s.until) return s;
    return null;
  }

  /* ---- the seat and the man in it ------------------------------------------------------------------------------------ */

  /* Where seat i is (7.4's seats: rotors.ts seatAt) and which bench: -1 port, +1 starboard. */
  /* (Seen aboard) A seat in a row across the cabin (the H-60's: rotors.ts H60_CABIN rows) carries its own frame: his back
     (bx, by: his hips 0.36 m in front of it), the way he faces (fx, fy) and his bench's axis to his right (ex, ey; L = 1).
     A bench seat down a wall (the Mi-8's) has its frame from the wall, as before: his back on it, facing across, the bench
     along the cabin. */
  function seatOf(i        , h      ) {
    const C = h ? typeCabin(h) : null, Rw = C && C.rows;
    if (Rw && Rw.length) {
      const r = Rw[i % Rw.length], hu = K.seat.hipU;
      return { x: r.x, side: r.y < 0 ? -1 : 1, i, bx: r.x - r.fx * hu, by: r.y - r.fy * hu, fx: r.fx, fy: r.fy, ex: -r.fy, ey: r.fx, L: 1 };
    }
    const s = RS.seatAt(i); return { x: s[0], side: s[1] < 0 ? -1 : 1, i };
  }
  /* A seat's frame: his back, the way he faces, his bench's axis and which way along it his right is (L) */
  function frameOfSeat(C     , st     ) {
    if (st.fx != null) return st;
    return { bx: st.x, by: st.side * C.wall, fx: 0, fy: -st.side, ex: 1, ey: 0, L: st.side };
  }
  /* His stature, from the record the battle made and keeps on him, never asked for (asking writes it): else the
     standard man's. */
  const statureOf = (u     ) => u && u.physique && u.physique.stature > 1 ? u.physique.stature : 1.75;
  /* The seat's frame, into the aircraft's: u from the wall into the cabin, s along the bench (forward), z up from the floor. */
  function seatPt(C     , st     , u        , s        , z        , out                         , j        ) {
    if (st.fx == null) { out[j * 3] = st.x + s; out[j * 3 + 1] = st.side * (C.wall - u); out[j * 3 + 2] = C.floor + z; return; }
    /* (Seen aboard) a row's seat: u along the way he faces from his back, s along his bench */
    out[j * 3] = st.bx + st.fx * u + st.ex * s; out[j * 3 + 1] = st.by + st.fy * u + st.ey * s; out[j * 3 + 2] = C.floor + z;
  }
  /* The joints (ragdoll.js's seventeen) of a man sat on the bench, in the aircraft's frame: back to his pack, hips on the
     pan, thighs and shanks of his own length to his boots on the floor, his weapon upright between his knees, muzzle on
     the floor, as men sit in any aircraft. `o`: {yaw, pitch} his head off facing in, {ds, du, dz} a shift of his trunk
     (along the bench, into the aisle, up: the doorway man leaning aft out of the way), ride (his ride as the battle has
     it at the frame, AB.drawn's [th, ph, al, be, s]), gun (the weapon's length), dead, breath, hand. The ragdoll's left is
     its own (+L of his facing), so a seated pose blends into its crouch without the limbs crossing. */
  const JN = { pelvis: 0, chest: 1, head: 2, lSh: 3, lEl: 4, lHa: 5, rSh: 6, rEl: 7, rHa: 8, lHi: 9, lKn: 10, lFo: 11, rHi: 12, rKn: 13, rFo: 14, butt: 15, muzzle: 16 };
  /* (Riders 7.113) HIS RIDE, as drawn: every joint of him above his hips (his chest, his shoulders, his head; his elbows
     follow his shoulders to his hands, which stay on his weapon) turned about his hips by his trunk's lean forward, th,
     and to his right, ph, and lifted by his bounce, s; his head's own nod on his neck, al, is in its pitch. Facing in, his
     forward is across the cabin (-side in y) and his right along the bench (+side in x: sat on the starboard bench, facing
     port, the nose is on his right). In the frame, about the hips' middle at (x, y, z). */
  function turnUp(q                         , j        , x        , y        , z        , side        , R          , st      ) {
    const th = R[0], ph = R[1], ct = DM.cos(th), sn = DM.sin(th), cp = DM.cos(ph), sp = DM.sin(ph);
    /* (Seen aboard) a row's seat: forward the way he faces, right along his bench */
    const row = !!st && st.fx != null, fx = row ? st.fx : 0, fy = row ? st.fy : 0, rx = row ? st.ex : 0, ry = row ? st.ey : 0;
    let vf = row ? (q[j * 3] - x) * fx + (q[j * 3 + 1] - y) * fy : -(q[j * 3 + 1] - y) * side;
    let vr = row ? (q[j * 3] - x) * rx + (q[j * 3 + 1] - y) * ry : (q[j * 3] - x) * side, vu = q[j * 3 + 2] - z;
    const f1 = vf * ct + vu * sn, u1 = -vf * sn + vu * ct; vf = f1; vu = u1;
    const r2 = vr * cp + vu * sp, u2 = -vr * sp + vu * cp; vr = r2; vu = u2 + R[4];
    if (row) { q[j * 3] = x + fx * vf + rx * vr; q[j * 3 + 1] = y + fy * vf + ry * vr; }
    else { q[j * 3] = x + vr * side; q[j * 3 + 1] = y - vf * side; }
    q[j * 3 + 2] = z + vu;
  }
  function seatedPose(C     , st     , H        , o     , out               ) {
    const p = out || new Float64Array(51), k = H / 1.75, pan = C.seat.pan, S = K.seat;
    /* (Right-handed) R: which way along the bench his right is (the seat's frame: ex, ey is his right, the facing turned
       toward +y); L, his left, the other way. The ragdoll's left was its +L of his facing (-Fy, Fx), which is his right in
       this frame (y to starboard, as the world's y runs south), and every man sat as his own mirror image */
    const R = st.L != null ? st.L : st.side, L = -R;
    const du = o.du || 0, ds = o.ds || 0, dz = o.dz || 0, br = o.breath || 0, ride = o.ride || null;
    const eyeZ = pan + S.eyeK * H + S.hipZ, pivZ = eyeZ - C.neck.up;
    const P = (j        , u        , s        , z        ) => seatPt(C, st, u, s, z, p, j);
    /* (Riders 7.113) ridden, a dead man is the battle's: he goes as the ride takes a body with nothing holding it up */
    const dead = !!o.dead && !ride;
    /* hips and legs */
    const thigh = .245 * H, shank = .246 * H, hipZ = pan + S.hipZ, footZ = .05, kneeZ = footZ + Math.sqrt(Math.max(.01, shank * shank - .0025));
    const kneeU = S.hipU + Math.sqrt(Math.max(.01, thigh * thigh - (kneeZ - hipZ) * (kneeZ - hipZ))) - (o.tuck || 0);
    P(JN.pelvis, S.hipU - .03, 0, hipZ + .04);
    P(JN.lHi, S.hipU, L * .1 * k, hipZ); P(JN.rHi, S.hipU, -L * .1 * k, hipZ);
    P(JN.lKn, kneeU, L * .15 * k, kneeZ); P(JN.rKn, kneeU, -L * .15 * k, kneeZ);
    P(JN.lFo, kneeU + .05 - (o.tuck || 0) * .5, L * .17 * k, footZ); P(JN.rFo, kneeU + .05 - (o.tuck || 0) * .5, -L * .17 * k, footZ);
    /* the trunk: against his pack, swaying on the hips; slumped forward over his knees if he is dead */
    const cu = (dead ? .45 : .31) + du, cz = (dead ? hipZ + .04 + .36 * k : hipZ + .04 + .47 * k) + dz + br;
    P(JN.chest, cu, ds, cz);
    P(JN.lSh, cu - .01, L * .19 * k + ds, cz - .03); P(JN.rSh, cu - .01, -L * .19 * k + ds, cz - .03);
    /* the head: off the neck's pivot, turned with his look (and nodded with his ride) */
    const yaw = o.yaw || 0, pitch = dead ? -.9 : (o.pitch || 0) - (ride ? ride[2] : 0);
    const fu = DM.cos(pitch) * DM.cos(yaw), fs = DM.cos(pitch) * DM.sin(yaw) * R;   // (a yaw grows to his right, as the world's)
    const pu = (dead ? .42 : S.neckU) + du, pz = (dead ? pivZ - .2 : pivZ) + dz + br * .6;
    P(JN.head, pu + fu * .03, ds + fs * .03, pz + .07);
    /* the weapon upright between his knees, and his hands on it, the upper hand shifting now and then */
    const gl = o.gun || .9, mu = kneeU - .17, mz = .04, bu = S.hipU + .06, bz = mz + Math.sqrt(Math.max(.04, gl * gl - (mu - bu) * (mu - bu)));
    P(JN.muzzle, mu, 0, mz); P(JN.butt, bu, 0, bz);
    const at = (f        , j        ) => P(j, mu + (bu - mu) * f, 0, mz + (bz - mz) * f);
    const hand = o.hand || 0;
    if (dead) { P(JN.lHa, kneeU - .1, L * .16, kneeZ + .06); P(JN.rHa, kneeU - .1, -L * .16, kneeZ + .06); }
    else { at(.5 + hand * .08, JN.rHa); at(.78 - hand * .05, JN.lHa); }
    if (ride) {
      const Fr = frameOfSeat(C, st), hx = Fr.bx + Fr.fx * S.hipU, hy = Fr.by + Fr.fy * S.hipU, hz = C.floor + hipZ;
      for (const j of [JN.chest, JN.lSh, JN.rSh, JN.head]) turnUp(p, j, hx, hy, hz, st.side, ride, st);
    }
    for (const [sh, el, ha] of [[JN.lSh, JN.lEl, JN.lHa], [JN.rSh, JN.rEl, JN.rHa]]) {
      const j = el * 3;
      p[j] = (p[sh * 3] + p[ha * 3]) / 2; p[j + 1] = (p[sh * 3 + 1] + p[ha * 3 + 1]) / 2 + (sh === JN.lSh ? 1 : -1) * L * .07; p[j + 2] = (p[sh * 3 + 2] + p[ha * 3 + 2]) / 2 - .1;
    }
    return p;
  }
  /* His eye in the aircraft's frame: the pivot of his neck (where his trunk has swayed it) and the eye off it, turned with
     his head. Facing in is the azimuth -side·π/2; `yaw` is off that. 0.80 m over the pan for a man of 1.75 m. (Riders
     7.113) `sway.ride`, his ride as the battle has it: the pivot turned about his hips with his trunk, and lifted by his
     bounce. Where he looks stays his look: a man's eyes hold their line on what he looks at as his head moves (the
     vestibulo-ocular reflex), so his ride moves where he looks from, not where he looks. */
  const PV = [0, 0, 0];
  function seatEye(C     , st     , H        , yaw        , pitch        , sway      ) {
    const S = K.seat, du = sway ? sway.du || 0 : 0, ds = sway ? sway.ds || 0 : 0, dz = sway ? sway.dz || 0 : 0;
    const pivZ = C.seat.pan + S.eyeK * H + S.hipZ - C.neck.up;
    const Fr = frameOfSeat(C, st), az = (st.fx != null ? DM.atan2(st.fy, st.fx) : -st.side * Math.PI / 2) + yaw, ce = DM.cos(pitch);
    const nu = S.neckU + du, pv = [Fr.bx + Fr.fx * nu + Fr.ex * ds, Fr.by + Fr.fy * nu + Fr.ey * ds, C.floor + pivZ + dz];
    if (sway && sway.ride) { const hx = Fr.bx + Fr.fx * S.hipU + Fr.ex * ds, hy = Fr.by + Fr.fy * S.hipU + Fr.ey * ds, hz = C.floor + C.seat.pan + S.hipZ; PV[0] = pv[0]; PV[1] = pv[1]; PV[2] = pv[2]; turnUp(PV, 0, hx, hy, hz + dz, st.side, sway.ride, st); pv[0] = PV[0]; pv[1] = PV[1]; pv[2] = PV[2]; }
    const F = [ce * DM.cos(az), ce * DM.sin(az), DM.sin(pitch)], U = [-DM.sin(pitch) * DM.cos(az), -DM.sin(pitch) * DM.sin(az), ce];
    return { at: [pv[0] + F[0] * C.neck.fwd + U[0] * C.neck.up, pv[1] + F[1] * C.neck.fwd + U[1] * C.neck.up, pv[2] + F[2] * C.neck.fwd + U[2] * C.neck.up], az, el: pitch, pivot: pv };
  }
  /* The crew's eyes in the frame: the commander's and the pilot's in their seats; the engineer's where he kneels at his
     gun (engineerAt), a quarter of a metre over its pivot, along its lay (EST). Behind the gun, half a metre back along
     its line, he knelt in the doorway man's lap and in the way to the sill. */
  /* (The remodel 7.224) A gunner's seat (C.gunSeat, the H-60's): a seat's frame as a row's, its back `back` out from the
     middle line on his gun's side, facing out; his right along it is aft on the starboard side, forward on the port. */
  function gunSeatOf(C     , side        ) {
    const G = C && C.gunSeat;
    if (!G) return null;
    return { x: G.x, side, i: -1, bx: G.x, by: side * G.back, fx: 0, fy: side, ex: -side, ey: 0, L: 1 };
  }
  function crewEye(h     , role        , a         ) {
    const C = typeCabin(h);
    if (!C) return null;
    /* (The remodel 7.224) a gunner sat at his gun: his eye where a seated man's is, turned along the gun's lay */
    if ((role === 'engineer' || role === 'gun2') && C.gunSeat) {
      const k = role === 'gun2' ? 1 : 0, g = gunAt(h, a == null ? 1 : a, k);
      if (!g) return null;
      const st = gunSeatOf(C, g.pivot[1] < 0 ? -1 : 1) , e = seatEye(C, st, 1.75, g.yaw - DM.atan2(st.fy, st.fx), g.pitch);
      return { at: e.at, az: g.yaw, el: g.pitch };
    }
    if (role === 'engineer') {
      const g = gunAt(h, a == null ? 1 : a);
      if (!g) return null;
      const e = engineerAt(C, g);
      return { at: [e[0], e[1], g.pivot[2] + .25], az: g.yaw, el: g.pitch };
    }
    /* (From every seat) the second gunner's (the H-60's port M134): where he kneels at his gun, the engineer's place at his
       mirrored to the other side, a quarter of a metre over its pivot, along its lay */
    if (role === 'gun2') {
      const g = gunAt(h, a == null ? 1 : a, 1);
      if (!g) return null;
      const e = engineerAt(C, { pivot: [g.pivot[0], -g.pivot[1], g.pivot[2]], yaw: -g.yaw });
      return { at: [e[0], -e[1], g.pivot[2] + .25], az: g.yaw, el: g.pitch };
    }
    const e = role === 'pilot' ? C.crewEye.pilot : C.crewEye.commander;
    return { at: e.slice(), az: 0, el: -.08 };
  }

  /* ---- (From every seat) the aircraft's seats, in one order -------------------------------------------------------------- */

  /* Every seat of an aircraft with a cabin: its crew's (the commander's, then the pilot's, each in the seat his type puts him
     in: rotors.ts crewEye, First seat 7.244; the crew chief's at his gun, the second gunner's at his) where it has them, then each rider's by his seat, a man aboard in it.
     Each with its eye in the frame: a crewman's (crewEye), a rider's seated 0.8 m over his pan and facing as his seat
     faces (seatEye, a man of 1.75 m). [ and ] go round this list; the free camera's I picks from it. */
  function seats(h     , sim     ) {
    const C = typeCabin(h), out        = [];
    if (!C) return out;
    for (const role of ['commander', 'pilot']) { const e = crewEye(h, role); if (e) out.push({ role, at: e.at }); }
    if (h.crew && h.crew[2] && h.type.guns && h.type.guns[0]) { const e = crewEye(h, 'engineer'); if (e) out.push({ role: 'engineer', at: e.at }); }
    if (h.crew && h.crew[3] && C.gun2) { const e = crewEye(h, 'gun2'); if (e) out.push({ role: 'gun2', at: e.at }); }
    for (let i = 0; i < (h.seats ? h.seats.length : 0); i++) {
      const id = h.seats[i], u = id != null && sim && sim.unitById ? sim.unitById(id) : null;
      if (!u || u.dead || u.aboardHost !== h) continue;
      out.push({ u, i, at: seatEye(C, seatOf(i, h), 1.75, 0, 0).at });
    }
    return out;
  }
  /* The seat nearest the middle of a picture (eye e, looking along the unit vector v, a picture fovY high) of the aircraft
     near it: the free camera's rule for a man (free-cam.js intoEyes), the angle off the middle first and at much the same
     angle the nearer (off + d / 3000), within half the picture's height and 600 m; an aircraft only if `ok(h)`. */
  function seatNear(sim     , e     , v          , fovY        , ok                      ) {
    let best      = null, bs = Infinity;
    for (const h of sim.rotors || []) {
      if (!typeCabin(h) || h.state === 'GONE' || h.state === 'WAITING' || h.state === 'DOWN' || (ok && !ok(h))) continue;
      if (Math.hypot(h.x - e.x, h.y - e.y) > 650) continue;
      const P = pose(h);
      for (const s of seats(h, sim)) {
        const w = toWorld(P, s.at), dx = w[0] - e.x, dy = w[1] - e.y, dz = w[2] - e.z, d = Math.hypot(dx, dy, dz);
        if (d < .3 || d > 600) continue;
        const off = Math.acos(clamp((dx * v[0] + dy * v[1] + dz * v[2]) / d, -1, 1));
        if (off > fovY * .5) continue;
        const sc = off + d / 3000;
        if (sc < bs) { bs = sc; best = { h, seat: s, score: sc, d, off }; }
      }
    }
    return best;
  }

  /* ---- what he can see out of: the opening he sees most of, once a seat ------------------------------------------------- */

  const OPEN = new Map             ();
  function opening(C     , st     , H        ) {
    H = Math.round(H * 20) / 20;
    const key = st.x + ':' + (st.fx != null ? st.by + ':' + st.fx : st.side) + ':' + H;
    let o = OPEN.get(key);
    if (o) return o;
    const count                                                                                                                    = {};
    for (let yaw = -K.head.yaw; yaw <= K.head.yaw + 1e-9; yaw += .05) for (let pitch = K.head.pitchLo; pitch <= K.head.pitchHi + 1e-9; pitch += .05) {
      const e = seatEye(C, st, H, yaw, pitch), ce = DM.cos(pitch), d = [ce * DM.cos(e.az), ce * DM.sin(e.az), DM.sin(pitch)];
      const hit = RT.cabinView(C, e.at, d, undefined, ['clamshell']);
      /* the flight deck through its doorway is outside only for a line well up from the floor (EST: within 20 degrees) */
      if (!hit || hit.hole === 'doorway' && pitch < -20 * DEG) continue;
      const c = count[hit.hole] || (count[hit.hole] = { n: 0, az: 0, el: 0, azMin: Infinity, azMax: -Infinity, elMin: Infinity, elMax: -Infinity });
      c.n++; c.az += yaw; c.el += pitch; c.azMin = Math.min(c.azMin, yaw); c.azMax = Math.max(c.azMax, yaw); c.elMin = Math.min(c.elMin, pitch); c.elMax = Math.max(c.elMax, pitch);
    }
    let best                = null;
    for (const k in count) if (!best || count[k].n > count[best].n) best = k;
    const all      = {};
    for (const k in count) { const c = count[k]; all[k] = { yaw: c.az / c.n, pitch: c.el / c.n, width: Math.max(.05, (c.azMax - c.azMin) / 2), n: c.n }; }
    o = { hole: best, yaw: best ? all[best].yaw : 0, pitch: best ? all[best].pitch : 0, width: best ? all[best].width : .3, all };
    OPEN.set(key, o);
    return o;
  }

  /* ---- the men aboard the eye's aircraft: where they look, how they sway, the walk to the door -------------------------- */

  const SEATED_HEAD = { r: .13 };
  function headVol(C     , st     , H        , M     , ride                  )      {
    const e = seatEye(C, st, H, M ? M.yaw : 0, M ? M.pitch : 0, ride ? { ride } : null);
    return { c: e.pivot.slice(0, 2).concat([e.pivot[2] + .08]), r: SEATED_HEAD.r };
  }
  /* (Riders 7.113) The ride of the man in seat i of h as the battle has it (rotors.ts h.ride, aboard.ts rideStep), at
     the tween's share of the way between the battle's last two steps, k: [th, ph, al, be, s], AB.drawn's. Null for a
     man the battle does not ride (the ride model off, or the seat's ride not yet his). */
  function rideOf(h     , u     , k        , out           )                  {
    const SS = root.CinderSim && root.CinderSim.Simulation, AB = SS && SS.aboardModel;
    const i = u.rotorSeat != null ? u.rotorSeat : h.seats.indexOf(u.id), c = h.ride && i >= 0 ? h.ride[i] : null;
    if (!AB || !AB.drawn || !c || c.unitId !== u.id || !c.ride) return null;
    return AB.drawn(c, k, out);
  }
  /* The sill a man of the door line kneels on, in the frame (K.door). At the door's middle it was in the doorway man's lap
     and against the engineer's back, and the eye of a man kneeling there was inside their heads. */
  /* (In and out) by its door's key (the port door's as the starboard's mirrored), and for a row cabin's man his own place
     along the door, square from where he stands, within the door less 0.3 m at either end */
  function sillOf(C     , key         , st      ) {
    const door = C.holes.find((q     ) => q.key === (key || 'door')), side = door.wall === 'port' ? -1 : 1;
    if (st && st.fx != null) { const a = standOf(C, st); return [clamp(a[0], door.x[0] + .3, door.x[1] - .3), side * (C.wall - K.door.sillIn)]; }
    return [door.x[1] - K.door.sillAft, side * (C.wall - K.door.sillIn)];
  }
  /* Where he stands up from his seat: off a bench square out from the wall; out of a row a pace in front of it */
  function standOf(C     , st     ) {
    if (st.fx != null) return [st.bx + st.fx * K.walk.standU, st.by + st.fy * K.walk.standU];
    return [st.x, st.side * (C.wall - K.walk.standU)];
  }
  /* (In and out) Whether the men going out by the type's door d walk to it as drawn: a side door of the cabin's (the Mi-8's
     door, the H-60's two), not the Mi-8's clamshell, whose line stage 1 leaves in its seats */
  function walked(C     , h     , d        ) {
    const D = h.type.doors && h.type.doors[d], H = D && C.holes.find((q     ) => q.key === D.key);
    return !!H && H.kind === 'door';
  }
  /* Whether a seat is in the door's mouth (the doorway man's) */
  function inDoorway(C     , st     ) {
    const door = C.holes.find((q     ) => q.key === 'door');
    return st.fx == null && st.side > 0 && st.x >= door.x[0] - .1 && st.x <= door.x[1] + .1;
  }
  /* Where the engineer kneels at his gun, in the frame: forward of its pivot and in from it, his hands back on the grips */
  function engineerAt(C     , g     ) {
    const kn = C.kneel;
    if (kn) { const cy = DM.cos(g.yaw), sy = DM.sin(g.yaw); return [g.pivot[0] - cy * kn, g.pivot[1] - sy * kn]; }
    return [Math.min(C.fore - .2, g.pivot[0] + K.door.engFwd), g.pivot[1] - K.door.engIn];
  }
  /* A walk's path in the frame, from where he stands up to the sill: his seat's standing point, the aisle, along it to
     the sill's mark and in to the sill, square; the doorway man straight to it. Straight from the aisle to the sill, the
     way went over the doorway man's knees and through his head. */
  /* (In and out) a row's man: along his row to the door's side (the men nearer the door gone before him), then along the
     wall to his place at the sill if he stood up behind the door */
  function pathOf(C     , st     , key         ) {
    const sill = sillOf(C, key, st), a = standOf(C, st);
    let pts            ;
    if (st.fx != null) { const m = [a[0], sill[1]]; pts = Math.hypot(m[0] - sill[0], m[1] - sill[1]) < 1e-6 ? [a, sill] : [a, m, sill]; }
    else pts = inDoorway(C, st) ? [a, sill] : [a, [st.x, 0], [sill[0], 0], sill];
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return { pts, L };
  }
  function along(path     , s        ) {
    let left = clamp(s, 0, path.L);
    for (let i = 1; i < path.pts.length; i++) {
      const a = path.pts[i - 1], b = path.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (left <= l || i === path.pts.length - 1) { const f = l > 1e-9 ? Math.min(1, left / l) : 1; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, az: DM.atan2(b[1] - a[1], b[0] - a[0]) }; }
      left -= l;
    }
    const e = path.pts[path.pts.length - 1];
    return { x: e[0], y: e[1], az: 0 };
  }
  /* The way he faces as he walks: towards a point 0.4 m on along his way (EST), so that he turns into the aisle's corner
     over a few steps; facing each leg of the way as it came, his eye turned 41 degrees in one frame at the corner. */
  function headingAt(path     , s        ) {
    const a = along(path, s), b = along(path, Math.min(path.L, s + .4)), dx = b.x - a.x, dy = b.y - a.y;
    return dx * dx + dy * dy > 1e-6 ? DM.atan2(dy, dx) : a.az;
  }
  /* Where a man of the door line is at time t, from his walk as it was set when he got up: 'rise', 'walk', 'sill'
     (kneeling, his turn to come), or null while he is still sat. At the sill he goes down onto it and round to face out
     of the door over K.walk.kneel (k, 0 to 1): arrived in one frame, the eye of a man walking stooped dropped 0.43 m and
     turned 41 degrees at once. */
  function walkAt(W     , t        ) {
    if (!W || t < W.rise) return null;
    const p = along(W.path, 0);
    if (t < W.rise + K.walk.rise) return { phase: 'rise', f: (t - W.rise) / K.walk.rise, k: 0, x: p.x, y: p.y, az: headingAt(W.path, 0), s: 0 };
    const s = walkS(W, t);
    if (s < W.path.L) { const q = along(W.path, s); return { phase: 'walk', f: s / W.path.L, k: 0, x: q.x, y: q.y, az: headingAt(W.path, s), s, held: !!W.hold && s === W.hold.s }; }
    const q = along(W.path, W.path.L), k = clamp((t - arriveAt(W)) / K.walk.kneel, 0, 1), e = k * k * (3 - 2 * k);
    return { phase: 'sill', f: 1, k, x: q.x, y: q.y, az: q.az + wrap(Math.PI / 2 - q.az) * e, s: W.path.L };
  }
  /* How far along his way he is: walking stooped, but held a pace short of the sill (K.walk.gap) until the man before him
     has gone down off it (W.hold). Walked straight on, he came up behind the man kneeling there and leant over him, his
     head a hand's breadth from the other's. */
  function walkS(W     , t        ) {
    const s = W.v * (t - W.rise - K.walk.rise), H = W.hold;
    if (!H || s <= H.s) return s;
    return t < H.until ? H.s : H.s + W.v * (t - Math.max(H.until, W.rise + K.walk.rise + H.s / W.v));
  }
  /* (In and out) A man just in by a walked door, at time t: walking stooped from the sill he came in at to where he stands
     at his seat (his way out backwards, at the door line's pace), facing along his way; then down into his seat over
     K.walk.rise ('sit', f 0 to 1); null once he is sat. The battle has him in his seat from the moment he is aboard: the
     drawing is then away from it, as a man of the door line's is on his way out (counted, stats.struckAway). */
  function walkInAt(W     , t        ) {
    if (!W || t < W.from) return null;
    const L = W.path.L, s = W.v * (t - W.from), back = (r        ) => { const a = along(W.path, r), b = along(W.path, Math.max(0, r - .4)), dx = b.x - a.x, dy = b.y - a.y; return dx * dx + dy * dy > 1e-6 ? DM.atan2(dy, dx) : a.az + Math.PI; };
    if (s < L) { const q = along(W.path, L - s); return { phase: 'walk', x: q.x, y: q.y, az: back(L - s), s, f: s / L }; }
    const f = (t - W.from - L / W.v) / K.walk.rise;
    if (f >= 1) return null;
    const q = along(W.path, 0);
    return { phase: 'sit', x: q.x, y: q.y, az: W.lastAz != null ? W.lastAz : back(Math.min(L, .4)), s: L, f: clamp(f, 0, 1) };
  }
  /* When he is at the sill */
  function arriveAt(W     ) {
    const walked = W.rise + K.walk.rise + W.path.L / W.v, H = W.hold;
    return H ? Math.max(walked, H.until + (W.path.L - H.s) / W.v) : walked;
  }
  /* When the man before him in the door line goes down off the sill (his going out's first third, jumpPose), or null */
  function sillFreeAt(R     , plan     , mine     ) {
    let ahead      = null;
    for (const m of plan.men) if (m.door === mine.door && m.t < mine.t && (!ahead || m.t > ahead.t)) ahead = m;
    if (!ahead) return null;
    const M = R.men.get(ahead.id), t0 = M && M.walk ? jumpAt(M.walk, ahead.t) : null, s = t0 != null ? t0 : ahead.t - K.jump;
    return s + (ahead.t - s) * .33;
  }
  /* When a man of the door line is seen going out (the sill, the drop and two strides, ending where the battle lets him
     off at his turn): K.jump before his turn, or as soon as he is at the sill if he gets there later; null if he is not
     there in time, when he is let off from his walk (a cut, counted). His walk is timed to have him at the sill by then,
     so that the drawing goes on from where it was: timed to the turn itself, a man still walking was put in the doorway
     in one frame, half a metre and more on. */
  function jumpAt(W     , turn        ) {
    if (!W) return null;
    const s = Math.max(turn - K.jump, arriveAt(W));
    return s < turn - .05 ? s : null;
  }
  function manRec(R     , u     ) {
    let M = R.men.get(u.id);
    if (!M) { M = { ys: sp0(0), ps: sp0(-.1), yaw: 0, pitch: -.1, pYaw: 0, pPitch: -.1, tYaw: 0, tPitch: -.1, why: 'in', next: -1, hp: u.hp, hitAt: -99, walk: null, seat: null }; R.men.set(u.id, M); }
    return M;
  }
  function menStep(sim     , R     , h     , P     , dt        ) {
    const C = typeCabin(h);
    if (!C) return;
    const t = sim.time, plan = R.plan, ids = new Set        ();
    const men        = [];
    for (let i = 0; i < h.seats.length; i++) { const id = h.seats[i]; if (id == null) continue; const u = sim.unitById(id); if (u) men.push([u, i]); }
    const seated = men.map(([u, i]) => ({ u, st: seatOf(i, h), H: statureOf(u) }));
    for (const { u, st, H } of seated) {
      ids.add(u.id);
      const M = manRec(R, u);
      M.seat = st;
      /* (In and out) just in by a walked door (rotors.ts doorIn): walked from his sill to his seat */
      const di = u.doorIn;
      if (di && di.at != null && !M.walkIn && t - di.at < 4 && !u.dead && !u.incapacitated) {
        const d = h.type.doors ? h.type.doors.findIndex((q     ) => q.key === di.key) : -1;
        if (d >= 0 && walked(C, h, d)) { const path = pathOf(C, st, di.key); M.walkIn = { from: di.at, path, v: K.walk.speed, lastAz: path.pts.length > 1 ? DM.atan2(path.pts[0][1] - path.pts[1][1], path.pts[0][0] - path.pts[1][0]) : null }; }
      }
      /* hit: his hp gone down since the last step (the battle's), for the men beside him to look at */
      if (u.hp < M.hp - .5 || u.dead && !M.dead) M.hitAt = t;
      M.hp = u.hp; M.dead = !!u.dead;
      /* (his trunk is the battle's: rideOf) */
      /* the door line: up in time to be at the sill when his going out is drawn, K.jump before his turn (jumpAt). Not a
         man who cannot get up: dead, out, or down hurt, whom the battle lets off as a casualty (extraction.js letOff) */
      const mine = plan && plan.men.find((m     ) => m.id === u.id);
      if (mine) M.exit = mine.door;
      if (mine && walked(C, h, mine.door) && !M.walk && !u.dead && !u.incapacitated && !(u.injury && u.injury.out)) {
        const path = pathOf(C, st, h.type.doors[mine.door].key), first = plan.men.filter((m     ) => m.door === mine.door)[0] === mine, due = mine.t - K.jump;
        let latest = due - K.walk.rise - path.L / K.walk.speed - (plan.exact ? 0 : K.walk.margin);
        if (first && plan.desc != null) latest = Math.min(latest, Math.max(plan.desc, mine.t - K.walk.early));
        if (t >= latest) {
          const left = due - t - K.walk.rise, v = Math.min(K.walk.hurry, Math.max(K.walk.speed, path.L / Math.max(.05, left)));
          const free = sillFreeAt(R, plan, mine), hold = free != null && path.L > K.walk.gap ? { s: path.L - K.walk.gap, until: free } : null;
          M.walk = { rise: t, v, path, turn: mine.t, hold, late: false };
          M.walk.late = arriveAt(M.walk) > due + 1e-6;
        }
      }
      /* struck while drawn away from his seat: counted, as the drawing is then not where the battle strikes him */
      if (M.walk && M.hitAt === t) stats.struckAway++;
    }
    /* where each looks, afresh every half second, staggered by the man */
    for (const { u, st, H } of seated) {
      const M = R.men.get(u.id);
      if (u.dead) { M.pYaw = M.yaw; M.pPitch = M.pitch; continue; }
      const slot = Math.floor((t + unit(u.id, 3) * K.gaze.every) / K.gaze.every);
      if (slot !== M.next) { M.next = slot; gaze(sim, R, h, C, u, st, H, M, seated, t); }
      M.pYaw = M.yaw; M.pPitch = M.pitch;
      const vmax = STEADY ? K.head.steadyVmax : K.head.vmax;
      M.yaw = spring2(M.ys, clamp(M.tYaw, -K.head.yaw, K.head.yaw), dt, K.head.w, vmax);
      M.pitch = spring2(M.ps, clamp(M.tPitch, K.head.pitchLo, K.head.pitchHi), dt, K.head.w, vmax);
    }
    /* the men let off are forgotten a little after (their drop and the hand-off read the record meanwhile) */
    for (const [id, M] of R.men) {
      if (ids.has(id)) continue;
      if (M.offAt == null) {
        /* out: by the door from his place at the sill (a continuous exit), or a cut (the clamshell's line, which stage 1
           leaves in its seats, or a door man not yet at the sill) */
        M.offAt = t;
        const w = M.walk ? walkAt(M.walk, t) : null;
        if (M.exit != null && walked(C, h, M.exit) && w && w.phase === 'sill') stats.doorLine++; else stats.cuts++;
      } else if (t - M.offAt > 5) R.men.delete(id);
    }
  }
  /* The choice of where a man looks: the first rule that applies. */
  function gaze(sim     , R     , h     , C     , u     , st     , H        , M     , seated       , t        ) {
    const e = seatEye(C, st, H, M.yaw, M.pitch), facing = -st.side * Math.PI / 2;
    const toRel = (pt          ) => { const a = aimAt(e.at, pt); return { yaw: wrap(a.az - facing), pitch: a.el }; };
    const person = !!u.person;
    let pick      = null, at = -99;
    /* 1. a startle: the gun opening up a metre from him, a round through the airframe, the man beside him hit, a man
       getting up near him; the latest of them */
    const g = gunAt(h, 1);
    if (R.burstFrom != null && t - R.burstFrom < K.gaze.startle && g) { pick = toRel(g.muzzle); at = R.burstFrom; pick.why = 'the gun'; }
    for (const s of R.struck) if (t - s.t < K.gaze.startle && s.t > at) { pick = toRel(s.at); at = s.t; pick.why = 'a round through ' + s.label; }
    for (const o of seated) {
      if (o.u === u) continue;
      const O = R.men.get(o.u.id);
      if (!O) continue;
      const beside = o.st.side === st.side && Math.abs(o.st.x - st.x) < .7;
      const head = seatEye(C, o.st, o.H, 0, 0).pivot;
      if (beside && t - O.hitAt < K.gaze.startle && O.hitAt > at) { pick = toRel(head); at = O.hitAt; pick.why = 'the man beside him, hit'; }
      if (O.walk && t - O.walk.rise < K.gaze.startle && O.walk.rise > at) {
        const w = walkAt(O.walk, t), p = w ? [w.x, w.y, C.floor + 1.3] : head;
        if (Math.hypot(p[0] - e.at[0], p[1] - e.at[1]) < K.gaze.getUp) { pick = toRel(p); at = O.walk.rise; pick.why = 'a man getting up'; }
      }
    }
    if (pick) {
      /* a man who places sounds badly looks the mirror way first (senses.js), for as long as his quirk holds him */
      const deaf = person ? quirkOf(u, 'deaf-side').k : 0, SE = senseOf();
      if (deaf && t - at < (SE ? SE.wrongSide : K.gaze.wrongSide) * deaf) { pick.yaw = -pick.yaw; pick.why += ', looked for on the wrong side'; }
      M.tYaw = pick.yaw; M.tPitch = pick.pitch; M.why = pick.why; return;
    }
    /* 2. a signal held in his field, the line to the hand clear of heads */
    for (const by of ['commander', 'engineer']) {
      const s = signAt(h, t, by);
      if (!s) continue;
      const hand = handOf(h, C, by, seated);
      if (!hand) continue;
      const r = toRel(hand);
      if (Math.abs(wrap(r.yaw - M.yaw)) > K.gaze.signalField) continue;
      const d = [hand[0] - e.at[0], hand[1] - e.at[1], hand[2] - e.at[2]];
      let clear = true;
      for (const o of seated) { if (o.u === u || by === 'commander' && o.u.isCommander) continue; const v = headVol(C, o.st, o.H, R.men.get(o.u.id), rideOf(h, o.u, 1)); const k = RT.volHit(e.at, d, v); if (k >= 0 && k < .97) { clear = false; break; } }
      if (!clear) continue;
      M.tYaw = r.yaw; M.tPitch = r.pitch; M.why = 'the ' + by + '\'s sign: ' + SIGN_WORD[s.kind]; return;
    }
    /* 3. the opening he sees most of, his eyes over it as senses.js sweeps an arc (sim.sweep: a dwell set by the man, his
       scan's drift); the section's commander in the crew's last minute on the opening towards his brief, else forward */
    const O = opening(C, st, H);
    const clock = planClock(h);
    if (u.isCommander && clock != null && clock - t < 60 && h.state !== 'LANDED' && h.state !== 'UNLOADING') {
      const Rd = sim.river || sim.lift, B = Rd && Rd.brief && Rd.brief[u.squad], to = B && B.task && B.task.at;
      let best      = null;
      if (to) {
        const P = frameOf({ x: h.x, y: h.y, base: 0, angle: h.angle, pitch: 0, roll: 0 }), l = toLocal(P, { x: to.x, y: to.y, z: 2 });
        const want = wrap(DM.atan2(l[1] - e.at[1], l[0] - e.at[0]) - facing);
        for (const k in O.all) { const a = O.all[k]; if (k === 'doorway') continue; if (Math.abs(wrap(a.yaw - want)) < .5 && (!best || Math.abs(wrap(a.yaw - want)) < Math.abs(wrap(best.yaw - want)))) best = { ...a, key: k }; }
      }
      const pickO = best || (O.all.doorway ? { ...O.all.doorway, key: 'doorway' } : null);
      if (pickO) { const off = sweepOf(sim, u, pickO.width); M.tYaw = pickO.yaw + off; M.tPitch = pickO.pitch; M.why = best ? 'out towards his part of the plan' : 'forward, to the flight deck'; return; }
    }
    if (O.hole) { const off = sweepOf(sim, u, O.width); M.tYaw = O.yaw + off; M.tPitch = O.pitch + (unit(u.id, Math.floor(t / 1.1)) - .5) * .06; M.why = 'out of ' + holeWord(O.hole); return; }
    /* 4. facing in, his eyes over the cabin */
    M.tYaw = sweepOf(sim, u, 1); M.tPitch = -.12; M.why = 'about the cabin';
  }
  const SIGN_WORD                         = { minute: 'a minute', thirty: 'thirty seconds', standby: 'stand by', go: 'go' };
  const holeWord = (k        ) => k === 'door' ? 'the door' : k === 'doorway' ? 'the doorway to the flight deck' : k === 'clamshell' ? 'the clamshell' : /^port/.test(k) ? 'a port window' : 'a starboard window';
  /* senses.js's sweep (P.sweep), worked out here rather than asked of the battle: a dwell set by the man and a part of the
     arc chosen by his own hash, his scan's drift to one side if he has the quirk. senses.js's hash, so the eyes go where
     the battle's own scan would take them; the quirks read from his person as experience.js reads them (P.quirk), never
     asked of the battle, which makes a person for a man who has none. */
  function shash(a        , b        , c        ) {
    let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x632be5ab, 0xc2b2ae35) ^ Math.imul((c | 0) + 0x27d4eb2f, 0x165667b1);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  const senseOf = () => root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.senseModel || null;
  function quirkOf(u     , id        ) {
    const p = u && u.person, q = p && p.quirks ? p.quirks.find((x     ) => x.id === id) : null;
    if (!q) return { k: 0, sign: 0 };
    const PQ = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.prototype, info = PQ && PQ.quirkInfo ? PQ.quirkInfo(id) : null;
    return { k: q.strength * (!info || info.deep ? 1 : 1 - info.mitigation * (p.training || 0)), sign: q.sign };
  }
  function sweepOf(sim     , u     , width        ) {
    const n = typeof u.id === 'number' ? u.id : hashStr(String(u.id)) | 0, SE = senseOf(), D = SE && SE.dwell ? SE.dwell : [.7, 1.5];
    const dw = D[0] + shash(n, 11, 0) * (D[1] - D[0]), seg = Math.floor((sim.time + shash(n, 12, 0) * 7) / dw);
    let off = width * (2 * shash(n, seg, 13) - 1);
    const drift = quirkOf(u, 'scan-drift');
    if (drift.k) off += width * .35 * drift.k * (drift.sign || 1);
    return clamp(off, -width * 1.2, width * 1.2);
  }
  /* The hand a sign is made with, in the frame: the engineer's, turned from his gun towards the cabin; the commander's,
     raised from his seat. */
  function handOf(h     , C     , by        , seated       ) {
    if (by === 'engineer') return [3.85, .7, 2.05];
    const c = seated.find((o) => o.u.isCommander);
    if (!c) return null;
    return [c.st.x + .05, c.st.side * (C.wall - .55), C.floor + 1.55];
  }

  /* ---- the step ------------------------------------------------------------------------------------------------------- */

  /* Once a battle step (river-cabin.js wraps the tween's `after`): every aircraft's drawn attitude and its ground's jumps;
     the door guns' lay; the signs; and for the men aboard the eye's aircraft, where they look and the door line (how
     they sway is the battle's: rideOf). Reads the battle; writes only its own records. */
  function sample(sim     ) {
    if (!sim || !sim.rotors || !sim.rotors.length) return;
    stats.samples++;
    for (const h of sim.rotors) {
      const R = recOf(h);
      if (R.t != null && sim.time <= R.t) continue;
      const dt = R.t == null ? (sim.stepSeconds || 1 / 60) : Math.min(.25, sim.time - R.t);
      R.t = sim.time; R.n++;
      if (h.state === 'WAITING' || h.state === 'GONE') { R.lastAngle = h.angle; R.lastSpeed = h.speed; R.lastBase = null; continue; }
      const base = sim.rotorBase(h);
      attitudeStep(R, h, dt);
      easeStep(R, h, base, dt, sim.time);
      if (h.state === 'APPROACH' && R.approachAt == null) R.approachAt = sim.time;
      if ((h.state === 'LANDED' || h.state === 'UNLOADING') && R.landedSeen == null) R.landedSeen = h.landedAt != null ? h.landedAt : sim.time;
      if (h.state === 'LIFTING' && R.landedSeen != null) R.liftAt = sim.time;
      if (h.state === 'ENROUTE' || h.state === 'LIFTING') { R.landedSeen = null; if (h.state === 'LIFTING') R.approachAt = null; }
      if (h.type.role !== 'transport') continue;
      /* the strikes on its parts, and the door gun's bursts: what the men aboard startle at */
      for (const p of h.type.parts) {
        const s = h.parts[p.name], was = R.hits[p.name] || 0;
        if (s && s.hits > was) R.struck.push({ t: sim.time, at: [(p.x[0] + p.x[1]) / 2, (p.y[0] + p.y[1]) / 2, (p.z[0] + p.z[1]) / 2], label: p.kind === 'crew' ? 'the cockpit' : p.kind === 'cabin' ? 'the cabin' : 'the airframe' });
        if (s) R.hits[p.name] = s.hits;
      }
      while (R.struck.length && sim.time - R.struck[0].t > K.gaze.startle) R.struck.shift();
      const Gs = h.guns && h.guns[0];
      if (Gs && Gs.burstFrom != null && Gs.burstFrom !== R.burst) { R.burst = Gs.burstFrom; R.burstFrom = Gs.burstFrom; }
      const P = frameOf({ x: h.x, y: h.y, base, angle: h.angle, pitch: R.pitch, roll: R.roll });
      gunStep(sim, R, h, P, dt);
      if (typeCabin(h) && typeCabin(h).gun2) gunStep(sim, R, h, P, dt, 1);
      signStep(sim, R, h);
      const nt = NEARBY.get(h);
      if (h === FOCUS || FOCUS === 'all' || nt != null && sim.time - nt < 1) {
        R.plan = exitPlan(h, sim) || (h.state === 'UNLOADING' ? R.plan : null);
        menStep(sim, R, h, P, dt);
      }
    }
  }

  /* ---- the frame ------------------------------------------------------------------------------------------------------ */

  /* The aircraft as drawn this frame, read once and kept for the frame, so the eye and the drawing never disagree: the
     battle's pose between the steps, the drawn attitude between its steps, the turbulence and the eased ground. With its
     rotation worked out (toWorld, toLocal, lookWorld take it). */
  function pose(h     ) {
    const R = recOf(h), T = TWk(), fr = T ? T.frameNo : -1, key = fr + ':' + R.n + ':' + (T && T.valid ? T.alpha : 1);
    if (R.pose && R.poseKey === key) return R.pose;
    let b     ;
    if (T && T.rotor) b = T.rotor(h, R.tw);
    else b = { x: h.x, y: h.y, base: R.lastBase, angle: h.angle, rotorPhase: h.rotorPhase, tailPhase: h.tailPhase, speed: h.speed, state: h.state, tween: false };
    const a = b.tween && T ? T.alpha : 1;
    const t = T && T.valid ? T.time : R.t != null ? R.t : 0;
    const P      = { h, x: b.x, y: b.y, base: b.base != null ? b.base : (h.h || 0), angle: b.angle, rotorPhase: b.rotorPhase, tailPhase: b.tailPhase, speed: b.speed, state: b.state, t, alpha: a,
      roll: lerp(R.pRoll, R.roll, a), pitch: lerp(R.pPitch, R.pitch, a),
      /* (Wheels 7.121) its legs' reach below where the drawing stands them, carried between the steps with its base (flight.ts
         legReach: the battle's own stroke) */
      leg: b.leg != null ? b.leg : legOf(h),
      /* (Round 7.129) how far it has rolled on its wheels, carried between the steps the same way: its wheels' turn */
      rolled: b.rolled != null ? b.rolled : rolledOf(h) };
    const off = lerp(R.pOff, R.off, a);
    if (off) { P.base += off; if (h === FOCUS) { stats.easedFrames++; stats.easeMax = Math.max(stats.easeMax, Math.abs(off)); } }
    P.eased = off;
    /* turbulence: low and fast, nothing on the ground, the phases the aircraft's own */
    const kt = flies(b.state) && !R.real ? clamp((b.speed || 0) / 55, 0, 1) : 0;
    if (kt > 0) {
      const ph = hashStr(String(h.id)), Tb = K.turb;
      let r = 0, q = 0;
      for (let i = 0; i < 3; i++) { r += Tb.w[i] * DM.sin(TAU * Tb.hz[i] * t + ((ph >>> (i * 5)) & 31) / 5); q += Tb.w[i] * DM.sin(TAU * Tb.hz[i] * 1.07 * t + ((ph >>> (i * 5 + 15)) & 31) / 5); }
      P.roll += Tb.roll * kt * r; P.pitch += Tb.pitch * kt * q;
    }
    frameOf(P);
    R.pose = P; R.poseKey = key;
    return P;
  }
  /* The doorway man leaning aft out of the way while another of the door line comes to the sill and goes (K.door): his
     trunk along the bench, as the cabin's motions sway it, so that his eye goes with it. */
  function doorLean(R     , C     , u     , st     , t        ) {
    if (!R || !R.plan || !C || !inDoorway(C, st)) return 0;
    const sill = sillOf(C), N = K.door.leanNear;
    let near = 0;
    for (const [id, M] of R.men) {
      if (id === u.id || !M.walk) continue;
      const q = R.plan.men.find((m     ) => m.id === id);
      if (!q || t >= q.t) continue;
      const w = walkAt(M.walk, t);
      if (w) near = Math.max(near, clamp(1 - (Math.hypot(w.x - sill[0], w.y - sill[1]) - N[0]) / (N[1] - N[0]), 0, 1));
    }
    return -K.door.lean * near * near * (3 - 2 * near);
  }
  /* A man aboard, as drawn at the frame: his seat, his head (off facing in), his trunk's sway, his walk, if he is in the
     door line; from the records of the last two steps by the frame's alpha. (Riders 7.113) His sway is the battle's ride
     (sway.ride, rideOf) and the doorway man's lean aft out of the way (sway.ds). */
  function manAt(h     , u     ) {
    const R = AIR.get(h), P = pose(h);
    const M = R && R.men.get(u.id);
    const i = u.rotorSeat != null ? u.rotorSeat : h.seats.indexOf(u.id);
    const st = M && M.seat ? M.seat : i >= 0 ? seatOf(i, h) : null;
    if (!st) return null;
    const a = P.alpha;
    const yaw = M ? M.pYaw + wrap(M.yaw - M.pYaw) * a : 0, pitch = M ? lerp(M.pPitch, M.pitch, a) : -.1;
    const lean = doorLean(R, typeCabin(h), u, st, P.t);
    const sway = { ds: lean, du: 0, dz: 0, ride: rideOf(h, u, a) };
    const w = M && M.walk ? walkAt(M.walk, P.t) : null, wi = M && M.walkIn ? walkInAt(M.walkIn, P.t) : null;
    return { st, H: statureOf(u), yaw, pitch, sway, walk: w, walkIn: wi, why: M ? M.why : 'about the cabin', M, plan: R ? R.plan : null, dead: !!u.dead };
  }

  root.CinderCabin = {
    K, stats, sample, pose, manAt, toWorld, toLocal, rotW, rotL, lookWorld, aimAt, frameOf, attitudeStep, recOf,
    seatOf, frameOfSeat, seatPt, seatedPose, seatEye, gunSeatOf, seats, seatNear, walked, standOf, crewEye, gunAt, touchdownAhead, turnOf, stepAt, exitPlan, walkAt, walkInAt, jumpAt, pathOf, sillOf, engineerAt, planClock, signAt, opening, statureOf, rideOf,
    spring2, JN, holeWord, SIGN_WORD, sweepOf, quirkOf,
    focus(h     ) { FOCUS = h || null; },
    /* (Seen aboard) the page draws this aircraft's cabin from outside, near the eye, at battle time t */
    near(h     , t        ) { if (h) NEARBY.set(h, t); },
    get focused() { return FOCUS; },
    get steady() { return STEADY; }, set steady(v         ) { STEADY = !!v; },
    cabinOf: typeCabin,
    record: (h     ) => AIR.get(h) || null,
  };
  if (typeof module !== 'undefined') module.exports = root.CinderCabin;
})(typeof globalThis !== 'undefined' ? globalThis : this);

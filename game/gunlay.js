/* GENERATED from src/gunlay.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The gun (The tracks 7.28) — a vehicle's main gun is one thing, where its hull, its turret and its own elevation put it.

   Before this the battle and the drawing each had a gun of their own. The battle's round left from half a metre in front of
   the hull's centre, at a fixed height over the ground under it (the class's muzzleZ); the drawing put the barrel on the
   turret, level with the hull, its muzzle seven metres further on for the Basilisk. So the flash and the tracer came out
   of the turret roof beside the commander's head, a round climbing to a target up a slope left a barrel that stayed
   level, and on a hull pitched on a bank the round started a metre from where the muzzle was drawn. Here the battle keeps
   the gun as the drawing draws it, and both read it:

     THE TRUNNION  the pin the gun pivots on, at the turret's front: 0.35 of the turret's length ahead of the turret ring's
                   centre and 0.45 of the turret's height up from its base (where the drawing has always put the barrel's
                   root), turned with the turret about the hull's own up, and carried with the hull wherever its body has
                   it (chassis.ts: the datum and the attitude).
     THE BORE      along the turret's bearing, raised by the gun's own elevation in its cradle, e (rad, + up), measured from
                   the turret ring's plane. In the hull's own axes (x forward, y right, z up), with a the turret's bearing
                   from the hull's nose:   bore = (cos a cos e, sin a cos e, sin e)
                   and in the world   bore_w = R bore,   muzzle = datum + R (trunnion + L bore),   L the barrel's length.
     LAYING        the gunner lays the bore on the target: the line from the trunnion to it, raised by the round's drop
                   over its time of flight (drop = g t^2 / 2). That line is taken into the hull's axes (R^T d) and its
                   angle over the ring's plane is the elevation he must give the gun, e* = atan2(d_z, sqrt(d_x^2 + d_y^2)).
                   A gun elevates in its cradle only between its limits: a tank's from about 9 degrees down to 20 up. A
                   hull nosed down a forward slope can therefore not get its gun down onto something below it, and a hull
                   on a reverse slope cannot see past the crest without it; a crew picks a position for that (the
                   hull-down position is chosen for the gun's depression). The elevating drive takes the gun there at its
                   own rate; until it is there, and while e* is past a limit, the gun does not fire.
     THE ROUND     leaves from the muzzle, along the line the gunner laid (his error and all), and the gun's drawn elevation
                   is that line's: what is drawn is what flew.
     THE RECOIL    a gun pushes back on what holds it with the momentum it gave the round and the powder's gas,
                   J = (m_p + beta m_c) v_p   (beta 1.5: the gas leaves faster than the round, the rule of thumb of gun
                   design for a gun without a muzzle brake). Through the recoil system that is a force on the trunnions for
                   as long as the recoiling parts take to stop in their stroke: a buffer that holds them at a constant
                   force F over its stroke s, with the parts of mass m_r sent back at v_r = J / m_r, stops them in
                   t = 2 s / v_r at F = J / t. A Basilisk firing APFSDS: J = (4.6 + 1.5 x 8.1) x 1750 = 29.5 kN s; v_r
                   = 29,500 / 3,800 = 7.8 m/s; t = 0.087 s; F = 340 kN on its trunnions, 2.3 m over the ground, and its
                   62 t hull rocks back on its springs. The chassis (chassis.ts CH.force) takes it as a force at the
                   trunnion against the bore for that time.

   The charges and the recoiling parts are the guns' own (the charges as rounds.js gives them for the page's sound, which
   no battle file loads; the recoiling masses and strokes EST from the guns these are modelled on). Elevation limits and
   rates per class (EST, from the vehicles each class is drawn from), in the class's own table where it has them.

   Switched off (S.gunLayModel.on = false), nothing here runs and every round leaves as it did. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const sqrt = Math.sqrt;
  /* runOut (the kick 7.37.4): the recuperator's push holds the gun in battery at its highest elevation with half again in
     hand, and rises by 1.6 over its stroke as its gas is squeezed (EST) */
  const GL      = S.gunLayModel = { on: true, beta: 1.5, tol: 0.02, g: 9.81, stab: 0.2, runOut: { hold: 1.5, rise: 1.6 } };
  /* A bursting round's line of fire must be clear: its fuze sets it off on the first thing it strikes (operations.js
     aimPointFor's `through`, which reads this). */
  S.fuzeModel = { on: true };
  /* The tracks 7.28's switches, all of them (the proof turns them off with SWITCHES_OFF=@tracks and must fight v7.27's
     battles to the bit): the gun, the fuze, the crews' sense with their hulls (ai-vehicles.js), men and hulls
     (hullmen.ts), the coxswain's look ahead (seaborne.js), the track's band and the glacis (chassis.ts). */
  S.tracksSwitches = ['gunLayModel', 'fuzeModel', 'tankSenseModel', 'hullMenModel', 'coxswainModel', 'trackBandModel'];

  /* The guns' charges (kg, rounds.js), recoiling parts (kg) and stroke (m). EST where the gun is not a published one:
     the Culverin as a 120 mm L/55 (a recoiling mass of some 3.8 t, a 34 cm stroke: the drawing's recoil); the Falconet as
     a 30 mm chain gun (the barrel and receiver, 160 kg, a few centimetres); the Saker's 75 mm M3 (405 kg, 30 cm); the
     Snapper's pack howitzer (some 220 kg recoiling, a long 80 cm stroke). */
  const GUN      = {
    culverin120: { charge: 8.1, mr: 3800, stroke: 0.34 },
    falconet30: { charge: 0.16, mr: 160, stroke: 0.04 },
    saker75: { charge: 1.0, mr: 405, stroke: 0.30 },
    snapper75: { charge: 0.35, mr: 220, stroke: 0.80 },
  };
  /* Elevation limits (rad: down, up) and the elevating drive's rate (rad/s), by class, EST: a modern battle tank -9/+20 at
     some 0.35 rad/s powered; a carrier's or a reconnaissance vehicle's 30 mm -10/+45 (it must reach upper floors and
     hillsides) and quick; a 1944 medium tank's 75 mm -10/+25, laid by hand wheel at about 0.12 rad/s; the amphibious
     tank's howitzer -20/+40, hand-laid. A class may carry its own (`gunArc: [down, up]`, `elevRate`). */
  const ARC      = {
    tank: [-0.157, 0.349, 0.35], carrier: [-0.175, 0.785, 0.6], recce: [-0.175, 0.611, 0.6],
    saker: [-0.175, 0.436, 0.12], snapper: [-0.349, 0.698, 0.12], caiman: [-0.14, 0.785, 0.5], otter: [-0.175, 0.785, 0.6],
  };
  GL.GUN = GUN; GL.ARC = ARC;
  function arcOf(c     )           {
    if (c.gunArc) return [c.gunArc[0], c.gunArc[1], c.elevRate || 0.3];
    return ARC[c.key] || [-0.157, 0.349, 0.3];
  }

  /* (Head out 7.277) THE DECK CLEARANCE. A gun on a turret sweeps the deck in front of it, and the deck has things on it: a
     driver with his head out of his hatch, the lid of that hatch swung open (boarding.ts BOARD.lidOf). The 30 mm, laid
     level over the Kestrel's driver's hatch, ran through his head and his lid. Turrets are built for this: the gun is
     lifted over what is under it as it comes round (a deck clearance), and the traverse waits for it, as general
     specifications for tracked vehicles' turrets ask the gun to rise automatically over the rear deck. Each thing on the
     deck is a round column in plan, its middle (cx, cy), its radius R, its top; the barrel a rod of radius rb along the
     bore from the trunnion T, bearing a from the nose. In plan, the bore passes the column's middle at d across it and s0
     along it; it is over the column for the chord of the circle of R + rb that the line cuts, from s0 - c to s0 + c,
     c = sqrt((R + rb)^2 - d^2), and must be over its top where it first meets it, the nearest point (the steepest):
         e_clear = atan2(top + rb + margin - T_z, s0 - c)
     A Kestrel's driver's head out, the turret on him: T 0.88 m out at 1.82 m; his head's column 0.26 m (his shoulders)
     to 2.04 m (his crown, 0.14 over his head's point at 1.9); s0 0.86 m, d 0: e_clear = atan2(2.04 + 0.06 + 0.03 - 1.82,
     0.86 - 0.32) = 30 degrees, inside the cradle's 45. The barrel's sleeve's radius rb is the gun's own (the drawing's
     sleeve, EST); his crown and shoulders EST for a man of 1.78 m with his helmet and his carrier. Returns {e, why}:
     the lowest elevation at bearing a (rad, -9 where nothing is under it) and what sets it ('driver', 'lid'). With asOut
     the driver is taken as out of his hatch whether he is or not (whether putting him in would free the gun). */
  GUN.culverin120.r = 0.085; GUN.falconet30.r = 0.06; GUN.saker75.r = 0.085; GUN.snapper75.r = 0.1;
  GL.crown = 0.14; GL.shoulders = 0.26; GL.margin = 0.03;
  const CL      = { e: -9, why: '' }, CLP      = {}, CLL      = {}, CLO        = [];
  function clearAt(sim     , v     , a        , asOut          )      {
    CL.e = -9; CL.why = '';
    const c = sim.vehicleClass ? sim.vehicleClass(v) : null, BD = S.boardingModel;
    if (!c || c.wheeled || !(c.guns || []).length || !BD || !BD.lidOf || !sim.hatchPoint || !sim.crewOutside) return CL;
    let drv      = null;
    for (const cr of v.crew || []) if (cr.station === 'Driver' && !cr.passenger) { drv = cr; break; }
    if (!drv) return CL;
    const tw = c.turretW ?? 2.1, th = c.turretH ?? 0.52, tz = c.turretZ ?? ((c.h || 2) - 0.45), L = c.barrel ?? 2.3;
    const g = GUN[v.weaponId], rb = (g && g.r) || 0.06, ca = DM.cos(a), sa = DM.sin(a);
    const Tx = 0.35 * tw * ca, Ty = 0.35 * tw * sa, Tz = tz + 0.45 * th;
    const need = (cx        , cy        , R        , top        , why        )       => {
      const dx = cx - Tx, dy = cy - Ty, s0 = dx * ca + dy * sa, dl = Math.abs(dy * ca - dx * sa), RR = R + rb;
      if (dl >= RR) return;
      const ch = sqrt(RR * RR - dl * dl), sn = Math.max(0.05, s0 - ch);
      if (s0 + ch < 0 || sn > L) return;
      const e = DM.atan2(top + rb + GL.margin - Tz, sn);
      if (e > CL.e) { CL.e = e; CL.why = why; }
    };
    const w = v.w || c.w || 4.6, d = v.d || c.d || 2.6, h = v.h || c.h || 2.05;
    let hz      = null;
    if (!drv.dismounted) for (const m of sim.crewOutside(v, CLO)) if (m.c === drv && m.kind === 'head') { hz = m.hz; break; }
    if (hz == null && asOut && !drv.dismounted) hz = h - 0.5 + BD.hold.headOut;
    if (hz != null && sim.hatchPoint(v, 'Driver', CLP)) need(CLP.x, CLP.y, GL.shoulders, hz + GL.crown, 'driver');
    const lid = BD.lidOf(c, 'Driver', w, d, h, CLL);
    if (lid && lid.swing && (hz != null || drv.dismounted)) need(lid.x, lid.y, lid.half * Math.SQRT2, lid.z + lid.th, 'lid');
    return CL;
  }
  P.clearElevation = function (           v     , a        , asOut          )         { return clearAt(this, v, a, asOut).e; };
  /* (Head out 7.277) THE TRAVERSE INTERLOCK. What a turret carries beyond its gun cannot be lifted over a head out of a
     hatch as the gun is: the Basilisk's bustle rack (its class's rack: 2.62 m behind its turret's middle, its corners 2.84
     m out) comes round over its driver's hatch (2.74 m ahead, on the middle line) at his head's height, and went 13 cm
     through it. So the turret is not brought round over his hatch while he is up in it: the commander orders him in and
     the traverse waits until he is (as the gun waits for its deck clearance), and he does not come up while it is there
     (boarding.ts crewOutside). Over him: the rack's rectangle in plan, turned to bearing a, within his shoulders and the
     margin of his hatch's middle, and its heights across his column's (the deck to his crown, his head out). Geometry
     alone, with him taken as up: crewOutside asks it. */
  function rackOver(sim     , v     , a        )          {
    const c = sim.vehicleClass ? sim.vehicleClass(v) : null, BD = S.boardingModel;
    if (!c || !c.rack || c.wheeled || !BD || !BD.hatchOf || !BD.hold) return false;
    const A = BD.hatchOf(c, 'Driver');
    if (!A || A.turret) return false;
    const w = v.w || c.w || 4.6, d = v.d || c.d || 2.6, h = v.h || c.h || 2.05, tz = c.turretZ ?? (h - 0.45), deck = h - 0.5;
    const K = c.rack, top = deck + BD.hold.headOut + GL.crown;
    if (!(tz + K.z[0] < top && tz + K.z[1] > deck)) return false;
    const hx = A.x * w, hy = A.y * d, ca = DM.cos(a), sa = DM.sin(a), px = hx * ca + hy * sa, py = hy * ca - hx * sa;
    const qx = Math.max(K.x[0] - px, 0, px - K.x[1]), qy = Math.max(Math.abs(py) - K.y, 0), R = GL.shoulders + GL.margin;
    return qx * qx + qy * qy < R * R;
  }
  P.turretBarred = function (           v     , a        )          { return rackOver(this, v, a); };
  function driverUp(sim     , v     )          {
    for (const m of sim.crewOutside ? sim.crewOutside(v, CLO) : []) if (m.kind === 'head' && m.c.station === 'Driver') return true;
    return false;
  }

  /* The hull's attitude as a matrix (row-major, world = R body), from the body's quaternion when the chassis carries the
     vehicle; level and turned by its heading otherwise. The datum: the body's, or the ground under it (afloat, its
     draught's height). Written into M, returned as the datum's height. */
  const M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function frame(sim     , v     )         {
    const CH = S.chassisModel;
    if (CH && CH.on && v._ch && v.chq && v.z != null && !v.swim && !(v.floatZ > 0)) {
      const x = v.chq[0], y = v.chq[1], z = v.chq[2], w = v.chq[3];
      M[0] = 1 - 2 * (y * y + z * z); M[1] = 2 * (x * y - w * z); M[2] = 2 * (x * z + w * y);
      M[3] = 2 * (x * y + w * z); M[4] = 1 - 2 * (x * x + z * z); M[5] = 2 * (y * z - w * x);
      M[6] = 2 * (x * z - w * y); M[7] = 2 * (y * z + w * x); M[8] = 1 - 2 * (x * x + y * y);
      return v.z;
    }
    const c = DM.cos(v.angle || 0), s = DM.sin(v.angle || 0);
    M[0] = c; M[1] = -s; M[2] = 0; M[3] = s; M[4] = c; M[5] = 0; M[6] = 0; M[7] = 0; M[8] = 1;
    return (sim.heightAt ? sim.heightAt(v.x, v.y) : 0) + (v.floatZ || 0);
  }
  /* The gun now: the trunnion and the muzzle in the world, the bore (a unit vector), and the turret's bearing from the
     nose (a) and the gun's elevation (e). One object a vehicle, written afresh at each call. */
  P.gunMount = function (           v     )      {
    const c = this.vehicleClass ? this.vehicleClass(v) : {};
    const tw = c.turretW ?? 2.1, th = c.turretH ?? 0.52, tz = c.turretZ ?? ((c.h || 2) - 0.45), L = c.barrel ?? 2.3;
    const a = (v.turretAngle != null ? v.turretAngle : v.angle || 0) - (v.angle || 0), e = v.gunEl || 0;
    const ca = DM.cos(a), sa = DM.sin(a), ce = DM.cos(e), se = DM.sin(e);
    const z0 = frame(this, v);
    /* in the hull's axes: the trunnion, and the bore */
    const tx = 0.35 * tw * ca, ty = 0.35 * tw * sa, tzz = tz + 0.45 * th;
    const bx = ca * ce, by = sa * ce, bz = se;
    const G = v._gun || (v._gun = {});
    G.x = v.x + M[0] * tx + M[1] * ty + M[2] * tzz; G.y = v.y + M[3] * tx + M[4] * ty + M[5] * tzz; G.z = z0 + M[6] * tx + M[7] * ty + M[8] * tzz;
    G.ax = M[0] * bx + M[1] * by + M[2] * bz; G.ay = M[3] * bx + M[4] * by + M[5] * bz; G.az = M[6] * bx + M[7] * by + M[8] * bz;
    G.mx = G.x + L * G.ax; G.my = G.y + L * G.ay; G.mz = G.z + L * G.az;
    G.a = a; G.e = e; G.L = L; G.z0 = z0; G.tw = tw;
    return G;
  };

  /* (Muzzles 7.30) The machine guns, where they are. Before this a vehicle's coaxial and roof guns fired from a point on
     the hull's centre line turned with the hull, not the turret, at 1.6 m over the ground whatever the vehicle (a man's
     shoulder: sim.js shoot's height for anybody who is not a vehicle, which a mount is not), so a Basilisk's coax fired
     from inside its own hull, 0.85 m under the roof, and from its nose with the turret turned away; and no machine gun
     was drawn on a turret at all. Each now has one place, from what the battle already keeps:

       THE COAX       beside the main gun in the mantlet, on the same trunnion and bore: the trunnion, moved sideways
                      by the class table's y (the turret's right), and out along the bore to the turret's face (the trunnion
                      is 0.15 of the turret's length behind it) and past it by 0.5 m (what of a coax shows past the
                      mantlet, EST). It turns with the turret and rises with the gun.
       A ROOF GUN     on a skate ring round its gunner's hatch (boarding.js hatchPoint: where he stands), before him along
                      the bearing he points it on (mounts.js layMount) by its own length to his grips, its bore at his chest
                      (THE GUNNER AT HIS GUN, below; 0.3 m ahead of the hatch on the turret's bearing until Aboard 7.37.13),
                      raised to what it is fired at.
       A RING         a wheeled carrier's gunner's ring is its turret (boarding.js ringOf): the gun is the turret's, and
                      its muzzle the turret's barrel's end.
       ANY OTHER      (a door gun, a cab's gun) on its post where the class table puts it, in the hull's axes, carried with
                      the hull's attitude, pointed by its gunner.

     The muzzle is the pivot and the gun's reach along its bore, pivot to muzzle (EST, the guns' own lengths ahead of the
     grip): a 7.62 mm M240 0.65 m, a .50 M2 0.95 m, a 40 mm Mk 19 0.55 m. */
  const REACH      = { m240b: 0.65, m2hb: 0.95, mk19: 0.55 };
  GL.REACH = REACH; GL.coaxReach = 0.5; GL.postUp = 0.45;
  /* (Vision points 7.99) the hull's frame for anyone who places a point of it in the world (vision.ts: where its crew
     look from): its attitude into out (row-major, world = R body), the datum's height returned */
  GL.frame = function (sim     , v     , out          )         {
    const z0 = frame(sim, v);
    for (let i = 0; i < 9; i++) out[i] = M[i];
    return z0;
  };
  function ring(c     , m     )          { return !!c.wheeled && m.kind === 'pintle' && m.station === 'Gunner'; }
  GL.ring = ring;

  /* THE GUNNER AT HIS GUN (Aboard 7.37.13). A man worked each of these guns from where the battle stood him (his hatch,
     his ring, his seat), but the gun was put where the turret's box put it: a ring gun's trunnion 0.35 of the turret's
     length ahead of the ring's middle, a roof gun's post 0.3 m ahead of its hatch. With the guns built as guns (7.37.6) a
     .50's receiver reached 0.62 m back from its pivot, through the chest of the man meant to hold it, and a door gun stood
     behind the seat of the man who fired it and swung through the cab. Each gun now has its own length (the drawing's and
     the battle's), and is placed from the man outward:
       HIS GRIPS   0.3 m before his chest along the gun's bearing (forearms forward, elbows bent at about a right angle,
                   as a man holds spade grips: EST), a hand either side of the bore, under it by the back plate's drop.
       THE PIVOT   the gun's own length behind its pivot (`back`) ahead of the grips. A roof gun rides a ring round its
                   hatch (a skate mount), so wherever he turns it the gun is before him; a ring gun's trunnion is that far
                   ahead of where he stands in the ring; a gun on a post (the Jackal's commander's) is fixed, and he can
                   bring it only as far round as his arms reach (the mount's `arc`, mounts.js).
       THE KICK    each round pushes the gun back on its cradle with the round's and the gas's momentum, J = (m_p + beta
                   m_c) v_p (as THE RECOIL, above). The gun (its mass m_g, the hands.js table's) on its cradle is a mass on
                   a spring, a buffer tuned to 8 to 11 Hz and damped at 0.3 of critical (EST: a soft mount's), so it goes
                   back and comes home:  x(tau) = (v0 / w_d) e^(-z w tau) sin(w_d tau),   v0 = J / m_g
                   a .50: J = (0.042 + 1.5 x 0.015) x 890 = 57 N s, v0 = 1.5 m/s, 1.8 cm back at 23 ms; a 7.62 mm 0.95
                   m/s and 1 cm. What goes into the gunner through his arms is their share of the stiffness, k_arm /
                   (k_arm + m_g w^2) (aboard.ts), a few per cent.
     The numbers (m, EST from the guns these echo): pivot to muzzle `reach` (THE MUZZLE, above), pivot to the grips `back`,
     the grips under the bore `drop` and either side of it `half`; m_g the gun's mass (kg, hands.js S.gunKg where it is
     loaded); the cradle's frequency (Hz) and damping. */
  const MG      = GL.MG = {
    m2hb: { reach: 0.95, back: 0.62, drop: 0.08, half: 0.075, kg: 38, hz: 9, zeta: 0.3 },
    m240b: { reach: 0.65, back: 0.42, drop: 0.07, half: 0.06, kg: 12.3, hz: 11, zeta: 0.3 },
    mk19: { reach: 0.55, back: 0.5, drop: 0.08, half: 0.085, kg: 35, hz: 8, zeta: 0.3 },
  };
  /* the grips before his chest; where a ring's gunner stands from its middle, on the floor (a wheeled hull's, boarding.js),
     his gun's bore at his chest, 1.3 m over his feet (a standing man of 1.78 m: EST), as a roof gun's is 0.3 m over a
     hatch's rim he stands 1.05 m under. A ring gun's bore was 0.45 of the ring's box up, 1.12 m over his feet: at his belt. */
  GL.gripGap = 0.3; GL.ringChest = -0.32; GL.ringFloor = 0.8; GL.ringBore = 1.3; GL.roofUp = 0.3;
  function mgOf(id     )      { return MG[id] || MG.m240b; }
  function mgKg(id     )         { const k = S.gunKg ? S.gunKg(id) : 0; return k > 0 ? k : mgOf(id).kg; }
  GL.mgKg = mgKg; GL.mgOf = mgOf;
  const HP      = {};
  P.mountHost = function (           m     )      {
    if (!m || !m.mount) return null;
    for (const v of this.vehicles || []) if (v.id === m.host) return v;
    return null;
  };
  /* Where a mount's muzzle is now, and its bore (a unit vector), into the mount's own object: laid on `target` when given
     (a free gun's elevation), else on the elevation it was last laid at. */
  P.mountMuzzle = function (           v     , m     , target      )      {
    const c = this.vehicleClass(v), G = this.gunMount(v);
    const O = m._mz || (m._mz = { x: 0, y: 0, z: 0, ax: 1, ay: 0, az: 0 });
    if (m.kind === 'coax') {
      /* the turret's right in the world: R (-sin a, cos a, 0) */
      const rx = -DM.sin(G.a), ry = DM.cos(G.a);
      const wx = M[0] * rx + M[1] * ry, wy = M[3] * rx + M[4] * ry, wz = M[6] * rx + M[7] * ry;
      const lat = (m.offset && m.offset.y) || 0, k = 0.15 * G.tw + GL.coaxReach;
      O.x = G.x + lat * wx + k * G.ax; O.y = G.y + lat * wy + k * G.ay; O.z = G.z + lat * wz + k * G.az;
      O.ax = G.ax; O.ay = G.ay; O.az = G.az; O.r = k;
      return O;
    }
    /* its bearing: a ring gun's is its ring's (the turret's), any other's its gunner's */
    const b = ring(c, m) ? (v.turretAngle != null ? v.turretAngle : v.angle || 0) : m.bearing != null ? m.bearing : (v.turretAngle != null ? v.turretAngle : v.angle || 0);
    const pv = pivotOf(this, v, c, m, b - (v.angle || 0)), px = pv.x, py = pv.y, pz = pv.z;
    const wx = v.x + M[0] * px + M[1] * py + M[2] * pz, wy = v.y + M[3] * px + M[4] * py + M[5] * pz, wz = G.z0 + M[6] * px + M[7] * py + M[8] * pz;
    /* its bore: the gunner's bearing, raised to what he fires at */
    let e = m._mzE || 0;
    if (target) { const dx = target.x - wx, dy = target.y - wy; e = DM.atan2(aimZ(this, target) - wz, sqrt(dx * dx + dy * dy) || 1); }
    m._mzE = e;
    const ce = DM.cos(e), r = mgOf(m.mountGun).reach;
    O.r = r;
    O.ax = ce * DM.cos(b); O.ay = ce * DM.sin(b); O.az = DM.sin(e);
    O.x = wx + r * O.ax; O.y = wy + r * O.ay; O.z = wz + r * O.az;
    /* the same in the hull's own axes, for its gunner's hands and the drawing (mountGrips): the pivot, and the bore's
       bearing from the hull's nose and its elevation over the hull's deck (R^T bore) */
    const lx = M[0] * O.ax + M[3] * O.ay + M[6] * O.az, ly = M[1] * O.ax + M[4] * O.ay + M[7] * O.az, lz = M[2] * O.ax + M[5] * O.ay + M[8] * O.az;
    const L = m._lay || (m._lay = { x: 0, y: 0, z: 0, rb: 0, el: 0 });
    L.x = px; L.y = py; L.z = pz; L.rb = DM.atan2(ly, lx); L.el = DM.atan2(lz, sqrt(lx * lx + ly * ly));
    return O;
  };
  /* A mount's pivot in the hull's axes from its datum (x forward, y right, z up) with its gun on bearing rb from the hull's
     nose (THE GUNNER AT HIS GUN): a wheeled carrier's ring gun's trunnion that far ahead of where its gunner stands in the
     ring, its bore 0.45 of the ring's height up as before; a roof gun on its skate ring round its gunner's hatch, its bore
     at his chest 0.3 m over the rim (EST); any other on its post, where its class puts it. */
  const PV = { x: 0, y: 0, z: 0 };
  function pivotOf(sim     , v     , c     , m     , rb        )      {
    if (ring(c, m)) {
      const tf = GL.ringChest + GL.gripGap + mgOf(m.mountGun).back;
      PV.x = tf * DM.cos(rb); PV.y = tf * DM.sin(rb); PV.z = GL.ringFloor + GL.ringBore;
    } else if ((c.guns || []).length && sim.hatchPoint && sim.hatchPoint(v, m.station, HP) && HP.kind === 'turret') {
      const R = mgOf(m.mountGun).back + GL.gripGap;
      PV.x = HP.x + R * DM.cos(rb); PV.y = HP.y + R * DM.sin(rb); PV.z = HP.z + GL.roofUp;
    } else if (m.seat && S.boardingModel && S.boardingModel.seatAt) {
      /* a post before a seat: its gunner's chest 0.1 m behind his seat's place (the drawing's seated pose), his grips 0.3
         before it with the gun pointed ahead, its pivot the gun's own length on (the post does not turn) */
      const sa = S.boardingModel.seatAt(c, m.station, v.w || c.w || 4.6, v.d || c.d || 2.6);
      PV.x = sa[0] - 0.1 + GL.gripGap + mgOf(m.mountGun).back; PV.y = sa[1]; PV.z = m.muzzleZ != null ? m.muzzleZ : 1.48;
    } else { PV.x = (m.offset && m.offset.x) || 0; PV.y = (m.offset && m.offset.y) || 0; PV.z = m.muzzleZ != null ? m.muzzleZ : 2.2; }
    return PV;
  }
  /* The elevation in the cradle that lays the bore along the world direction (dx, dy, dz), with the hull's attitude M as
     frame() last left it. */
  function cradleElevation(dx        , dy        , dz        )         {
    const bx = M[0] * dx + M[3] * dy + M[6] * dz, by = M[1] * dx + M[4] * dy + M[7] * dz, bz = M[2] * dx + M[5] * dy + M[8] * dz;
    return DM.atan2(bz, sqrt(bx * bx + by * by));
  }
  /* The height to lay on: a hull's middle, a man's chest by how he stands (as the shot is laid: sim.js laySolution). */
  function aimZ(sim     , t     )         {
    if (t.aimZ != null) return t.aimZ;
    const g = sim.heightAt ? sim.heightAt(t.x, t.y) : 0;
    /* (Open sky 7.364) a man up on something or in the air is laid on up there (u.perchZ, as operations.ts aimPointFor
       lays the round): the gun wants the elevation to him, and a cradle that cannot give it does not bear */
    return g + (t.perchZ > 0 ? t.perchZ : 0) + (t.vehicle ? 1.4 : t.posture === 'prone' ? 0.4 : t.posture === 'crouch' ? 0.9 : 1.2);
  }
  /* A vehicle with a main gun, and whose gun this file lays. */
  function laid(sim     , v     )          {
    if (!GL.on || !v || !v.vehicle) return false;
    const c = sim.vehicleClass ? sim.vehicleClass(v) : null;
    return !!(c && c.guns && c.guns.length);
  }

  /* The elevation the gun wants for a target (rad, in its cradle) and whether its cradle allows it: the line from the
     trunnion to the target, raised by the round's drop over its flight (the nature loaded: weapons.js's speed and drag),
     into the hull's axes. Leaves G (the mount) and M (the hull's attitude) as they are now. */
  const WANT = { e: 0, bears: true };
  function wantFor(sim     , v     , t     , arc          )      {
    const G = sim.gunMount(v);
    const dx = t.x - G.x, dy = t.y - G.y, dh = sqrt(dx * dx + dy * dy) || 1;
    const W = S.weaponProfiles && S.weaponProfiles[v.weaponId], n = W && W.natures && v.nature ? W.natures[v.nature] || W : W;
    const sp = (n && n.speed) || 900, k = (n && n.drag) || 0;
    const tof = k ? (DM.exp(k * dh) - 1) / (k * sp) : dh / sp;
    WANT.e = cradleElevation(dx, dy, aimZ(sim, t) - G.z + 0.5 * GL.g * tof * tof);
    WANT.bears = WANT.e >= arc[0] - 0.005 && WANT.e <= arc[1] + 0.005;
    return WANT;
  }
  /* (Open sky 7.364) Whether v's main gun can be brought onto t in its cradle. Its coaxial gun lies in the same cradle
     (mounts.ts layMount), so what the gun cannot be raised to, the coax cannot fire at. True for a vehicle whose gun this
     file does not lay. */
  P.gunBearsOn = function (           v     , t     )          {
    if (!laid(this, v) || !t) return true;
    return !!wantFor(this, v, t, arcOf(this.vehicleClass(v))).bears;
  };

  /* Laying: after the turret has come round (vehicles.js slewTurret), the gun is brought up or down onto what the gunner
     is engaging (the target he last fired or tried to fire at, else the one the turret is on), at the elevating drive's
     rate and within the cradle's limits. With nothing to lay on it comes back to the level in its cradle, the way a crew
     carries it. */
  const slew0 = P.slewTurret;
  P.slewTurret = function (           v     , dt        )      {
    /* (Head out 7.277) the turret's bearing from the nose before it moves this step */
    const rel0 = (v.turretAngle != null ? v.turretAngle : v.angle || 0) - (v.angle || 0);
    /* (and whether the driver is up, before it moves: once it is round, crewOutside no longer has him up under its rack) */
    const cr = this.vehicleClass ? this.vehicleClass(v) : null, up0 = !!(cr && cr.rack) && driverUp(this, v);
    const r = slew0.call(this, v, dt);
    if (!laid(this, v) || v.hp <= 0) return r;
    /* (Head out 7.277) THE TRAVERSE INTERLOCK: coming round with its rack over the driver's hatch while he is up in it,
       he is ordered in and the turret waits where it was (driving it himself, the player is not ordered: it waits for him) */
    {const relA = (v.turretAngle != null ? v.turretAngle : v.angle || 0) - (v.angle || 0);
     if (up0 && rackOver(this, v, relA) && !rackOver(this, v, rel0)) {
       const c = this.closeDownDriver ? this.closeDownDriver(v, 'the turret coming round over his hatch') : null;
       if (c && c.drop && c.drop.from === this.time) v.intent = 'Driver, close down';
       v.turretAngle = (v.angle || 0) + rel0;
     }}
    const arc = arcOf(this.vehicleClass(v));
    let t = v._layOn != null && this.time - v._layAt < 2 && this.entity ? this.entity(v._layOn) : null;
    if (!t || t.alive === false) t = this.vehicleTarget ? this.vehicleTarget(v) : null;
    const want = t && t.alive !== false ? wantFor(this, v, t, arc).e : 0;
    let goal = Math.max(arc[0], Math.min(arc[1], want));
    /* (Head out 7.277) THE DECK CLEARANCE at the bearing it has come to: the gun rides up over what is on the deck under it.
       Laid on something lower than a head-out driver lets it go, the commander orders him in (boarding.ts closeDownDriver),
       and keeps him in while the gun works over his hatch; with nothing to lay on, the gun just rides over him. */
    const rel1 = (v.turretAngle != null ? v.turretAngle : v.angle || 0) - (v.angle || 0);
    if (t && t.alive !== false && want < clearAt(this, v, rel1, true).e - GL.tol && this.closeDownDriver) {
      const c = this.closeDownDriver(v, 'the gun laid low over his hatch');
      if (c && c.drop && c.drop.from === this.time) v.intent = 'Driver, close down';
    }
    const cl = clearAt(this, v, rel1).e;
    if (goal < cl) goal = Math.min(arc[1], cl);
    const e = v.gunEl || 0, step = arc[2] * dt;
    v.gunEl = Math.abs(goal - e) <= step ? goal : e + Math.sign(goal - e) * step;
    /* and the traverse waits for it: the turret does not carry the barrel into what the gun has not risen over yet (it
       stays where it was, clear, while the gun comes up) */
    if (v.gunEl < cl - GL.tol && clearAt(this, v, rel0).e <= v.gunEl + GL.tol) v.turretAngle = (v.angle || 0) + rel0;
    return r;
  };

  /* The gunner's error. sim.js lays every shot with an error in both axes made of a steady man's own, his fear, his
     tiredness, firing on the move, his wounds and a crossing target (fall-of-shot.js baseSpread). His wounds were counted
     as (100 - hp) x 0.00025, which is a man's: 100 hit points whole. A vehicle's hit points are its hull's, 500 whole, so
     a hull with nothing wrong with it added -0.1 rad, the largest error there was (the sign does not matter to a spread
     drawn either side), and it shrank as the hull was shot up: a Kestrel with a whole hull laid its 30 mm within 3 degrees
     either way and put rounds into the ground 70 m short of a man 157 m off. The gun is laid by its gunner: his wounds are
     the error (the gunner's station, crew.js: a wounded gunner, or the commander laying in his place), and a gun on the
     move is steadied by its stabiliser where it has one (every class here but the 1944 ones: EST, a fifth of the error). */
  const spread0 = P.baseSpread;
  P.baseSpread = function (           u     , target     , crossing        )         {
    if (!laid(this, u)) return spread0 ? spread0.call(this, u, target, crossing) : 0.008;
    const c = this.vehicleClass(u), on = u.chd ? Math.abs(u.chd.kmh) > 2 : !!(u.path && u.path.length);
    const moving = on ? (this.movingSpread ? this.movingSpread(u) : 0.025) * (c.era === '1944' ? 1 : GL.stab) : 0;
    const gunner = this.stationCrew ? this.stationCrew(u, 'Gunner') : null;
    const hurt = !gunner || (this.crewAble && !this.crewAble(gunner)) ? 0.006 : gunner.condition === 'Wounded' ? 0.004 : 0;
    return 0.008 + (u.suppression || 0) * 0.06 + (u.fatigue || 0) * 0.012 + moving + hurt + (crossing || 0);
  };

  /* Where the round leaves from: the muzzle (sim.js shoot lays the round from here, and operations.js's line-of-fire
     check looks from here). */
  const point0 = P.gunPoint;
  P.gunPoint = function (           u     )      {
    if (laid(this, u)) { const G = this.gunMount(u); return { x: G.mx, y: G.my, z: G.mz }; }
    if (GL.on && u && u.mount) {
      const v = this.mountHost(u);
      if (v) { const O = this.mountMuzzle(v, u, u._mzAt); return { x: O.x, y: O.y, z: O.z }; }
    }
    return point0 ? point0.call(this, u) : null;
  };

  /* The shot: not until the gun is laid on this target and its cradle lets it bear; then the round, the flash and the
     recoil from the muzzle. */
  const shoot0 = P.shoot;
  P.shoot = function (           u     , target     )      {
    if (GL.on && u && u.mount && target) return shootMount(this, u, target);
    if (!laid(this, u) || !target) return shoot0.call(this, u, target);
    const arc = arcOf(this.vehicleClass(u)), W = wantFor(this, u, target, arc);
    u._layOn = target.id; u._layAt = this.time;
    if (!W.bears) {
      u.gunBarredAt = this.time; u.gunBarred = W.e < arc[0] ? 'down' : 'up';
      u.intent = u.gunBarred === 'down' ? 'Cannot get the gun down onto the target from here' : 'Cannot get the gun up onto the target from here';
      u.cooldown = Math.max(u.cooldown || 0, 0.5);
      return;
    }
    /* (Head out 7.277) the gun held up over the deck (THE DECK CLEARANCE): not until the driver is in */
    const cl = clearAt(this, u, this.gunMount(u).a);
    if (W.e < cl.e - GL.tol) {
      u.gunBarredAt = this.time; u.gunBarred = 'deck'; u.cooldown = Math.max(u.cooldown || 0, 0.5);
      u.intent = u.handDriven ? 'The gun cannot come down over the driver\'s head' : 'Driver, close down';
      return;
    }
    if (Math.abs(W.e - (u.gunEl || 0)) > GL.tol) { u.intent = 'Laying the gun'; return; }
    const n = this.projectiles.length, ne = this.effects ? this.effects.length : 0;
    const r = shoot0.call(this, u, target);
    if (this.projectiles.length <= n) return r;
    const p = this.projectiles[n];
    if (p.owner !== u.id) return r;
    /* the round's own line, which the gunner laid (his error in it): the gun is drawn on it */
    const sp = sqrt(p.vx * p.vx + p.vy * p.vy + p.vz * p.vz) || 1;
    this.gunMount(u);
    u.gunEl = Math.max(arc[0], Math.min(arc[1], cradleElevation(p.vx / sp, p.vy / sp, p.vz / sp)));
    const G = this.gunMount(u);
    p.x = p.px = G.mx; p.y = p.py = G.my; p.z = p.pz = G.mz;
    if (this.effects) for (let i = ne; i < this.effects.length; i++) {
      const e = this.effects[i];
      if (e.type === 'muzzle' && e.owner === u.id) { e.x = G.mx; e.y = G.my; e.z = G.mz; e.ax = G.ax; e.ay = G.ay; e.az = G.az; }
    }
    /* the recoil: the gun's stroke (the kick, for the drawing), and for the chassis to push the hull with */
    const gun = GUN[u.weaponId];
    if (gun) {
      const J = ((p.mass || 0) + GL.beta * gun.charge) * (p.muzzle || sp);
      const K = u.gunKick = kickOf(gun, J, arc, this.time);
      blastOf(this, G, gun, K);
      if (S.chassisModel && S.chassisModel.on && u._ch) {
        u._recoil = { k: K, c: 0, ax: G.ax, ay: G.ay, az: G.az, J };
        u._ch.asleep = false; u._ch.still = 0;
      }
    }
    return r;
  };

  /* THE STROKE (the kick 7.37.4). The recoiling parts (the barrel and its breech, m_r) are sent back by the shot at
     v_r = J / m_r and stopped in their stroke s by the brake at a constant pull: x = v_r t - v_r t^2 / 2T, T = 2 s / v_r
     (THE RECOIL, above: the force on the hull is that pull). Then the recuperator pushes them home against the
     counter-recoil buffer, which lets them in without a blow: taken as a mass on a spring that holds it at the gun's
     highest elevation with half again in hand and rises 1.6 times over the stroke, k = 1.5 x 1.6 m_r g sin(e_max) / s,
     damped at critical, so they come home as fast as they can without going past:
       x(tau) = s (1 + w tau) e^(-w tau),   w = sqrt(k / m_r) = sqrt(2.4 g sin(e_max) / s)
     (a Basilisk: 4.9 rad/s, a tenth of a metre still out at 0.6 s and home at about 1.1 s; the Falconet's chain gun 20
     rad/s, home between rounds). The parts' mass cancels: how fast a gun runs out is its stroke and its elevation.
     Before, the drawing slid its barrel on numbers of its own, back in 0.05 s and out in 0.5 s, whatever the round. */
  function kickOf(gun     , J        , arc          , t        )      {
    const vr = J / gun.mr, T = 2 * gun.stroke / Math.max(0.5, vr);
    const w = sqrt(GL.runOut.hold * GL.runOut.rise * GL.g * DM.sin(arc[1]) / gun.stroke);
    return { t, vr, T, s: gun.stroke, w, mr: gun.mr };
  }
  /* how far back the parts are (m), and how fast they are going back (m/s), tau s after the shot */
  function strokeAt(K     , tau        )         {
    if (!(tau > 0)) return 0;
    if (tau < K.T) return K.vr * tau - K.vr * tau * tau / (2 * K.T);
    const q = K.w * (tau - K.T);
    return q > 40 ? 0 : K.s * (1 + q) * DM.exp(-q);
  }
  function speedAt(K     , tau        )         {
    if (!(tau > 0)) return tau === 0 ? K.vr : 0;
    if (tau < K.T) return K.vr * (1 - tau / K.T);
    const q = K.w * (tau - K.T);
    return q > 40 ? 0 : -K.s * K.w * q * DM.exp(-q);
  }
  /* THE BLAST (the kick 7.37.4). The powder's gas leaves the muzzle behind the round as a blast, and what it carries and
     what it lifts are put into the battle's air (smoke.ts, the field every eye looks through), so a gun that fires is
     hidden a moment by its own smoke and dust, and a gunner over dry ground loses his target in it, as crews do:
       ITS SMOKE    what the charge leaves (smoke.ts gunSmoke, by the charge's kilogrammes), laid out along the jet ahead
                    of the muzzle: three tenths 1.5 m out, four tenths 3.5 m, three tenths 6 m, each over a disc 1.2 to 2.4
                    m across.
       ITS DUST     the blast lifts loose ground wherever it still beats the lift threshold. Blasts of different energies
                    reach the same pressure at distances in proportion to the cube root of their energy (Hopkinson and
                    Cranz), so the reach r_L = 11 m x (charge / 8.1 kg)^(1/3) (EST: a 120 mm's dust fan ten metres out
                    in films of tanks firing; a 30 mm's, 3 m). The ground it lifts from is what lies within r_L of the
                    muzzle: a disc of radius R = sqrt(r_L^2 - H^2) under a muzzle H over the ground, so a gun fired from
                    high, or laid up, lifts less, and a low one more. Ahead of the bore lifts most: each place is weighed
                    by the blast's reach to it, 1 - r^2 / r_L^2, and by its direction off the bore, 0.25 + 0.75 ((1 +
                    cos theta) / 2)^2 (EST: a gun without a muzzle brake throws its blast forward). How much each place
                    gives is its ground's (P.groundKindAt): dry bare earth, a dirt track or plough 1, sand 1.1, loam under
                    its sward 0.8 and a third of that where grass binds it, rubble 0.8, forest floor 0.35, gravel 0.3, a
                    made road 0.12, setts 0.1, mud and marsh 0.05, water none; times (1 - wet)^2 for the day's wetness
                    (P.groundState); frozen bare ground 0.4 of it; lying snow gives blown snow instead, 0.7 (EST, all).
     The muzzle and what the blast found are kept with the kick (K.m), for the drawing of the first half second, while
     the blast is still forming and the field has not yet got it. */
  const BLAST      = GL.blast = {
    on: true, reach: 11, ref: 8.1, fwd: 0.75, smokeAt: [[1.5, 0.3, 1.2], [3.5, 0.4, 1.8], [6, 0.3, 2.4]],
    ground: { road: 0.12, setts: 0.1, gravel: 0.3, track: 1, rubble: 0.8, mud: 0.05, sand: 1.1, beach: 0.4, loam: 0.8, plough: 1, forest: 0.35, marsh: 0.05, bed: 0, seabed: 0, 'gravel bed': 0.3,
      floor: 0.12 /* (The mayfly 7.348) a floor under a roof: as a made road (EST) */ },
    grass: 0.33, frozen: 0.4, snow: 0.7,
    /* the places on the ground it is read at: along the bore and across it, as shares of R */
    at: [[0.12, 0], [0.4, 0], [0.72, 0], [0.32, 0.42], [0.32, -0.42], [0.06, 0.32], [0.06, -0.32]], few: [[0.15, 0], [0.5, 0]],
  };
  function groundGives(sim     , x        , y        , st     )         {
    /* (The mayfly 7.348) under a roof no snow lies, the day's rain has not wet the floor and the frost has not bound it:
       a building's floor gives what a made floor does, whatever the weather outside. (A rocket lit in a hall in winter
       blew snow off its concrete; so did a rifle fired in a kitchen.) */
    const b = sim.buildingAt ? sim.buildingAt(x, y) : null;
    if (b && !b.roofless && !b.ruined) {
      /* a floor laid there that says what it gives (sim.floors, dust: a test bay's, sealed and swept) */
      const FL = sim.floors;
      if (FL) for (let i = 0; i < FL.length; i++) { const f = FL[i]; if (f.dust != null && x >= f.x0 && x <= f.x1 && y >= f.y0 && y <= f.y1) return f.dust; }
      return BLAST.ground.floor;
    }
    if (st && st.snow > 0.02) return BLAST.snow;
    const kind = sim.groundKindAt ? sim.groundKindAt(x, y) : 'loam';
    let f = BLAST.ground[kind] != null ? BLAST.ground[kind] : 0.8;
    if (kind === 'loam' && sim.swardAt) { const s = sim.swardAt(x, y); if (s && (s.kind === 7 || s.kind === 8 || s.kind === 17)) f *= BLAST.grass; }
    if (st) { const d = 1 - clampN(st.wet || 0, 0, 1); f *= d * d; if (st.frozen) f *= BLAST.frozen; }
    return f;
  }
  function clampN(v        , a        , b        )         { return v < a ? a : v > b ? b : v; }
  function blastOf(sim     , G     , gun     , K     )       {
    const W = gun.charge;
    const g0 = sim.heightAt ? sim.heightAt(G.mx, G.my) : 0, H = Math.max(0.3, G.mz - g0);
    const rL = BLAST.reach * DM.exp(DM.ln(W / BLAST.ref) / 3), foot = rL * rL - H * H;
    K.m = { x: G.mx, y: G.my, z: G.mz, ax: G.ax, ay: G.ay, az: G.az, H, R: foot > 0 ? sqrt(foot) : 0, dust: 0, snow: false, W };
    const SF = S.smokeFieldModel;
    if (!BLAST.on || !SF || SF.on !== true || !sim.smokeAdd) return;
    for (const [d, share, r] of BLAST.smokeAt) sim.smokeAdd('gunSmoke', G.mx + G.ax * d, G.my + G.ay * d, { scale: W * share, radius: r });
    if (!(foot > 0)) return;
    const R = K.m.R, hl = sqrt(G.ax * G.ax + G.ay * G.ay) || 1, hx = G.ax / hl, hy = G.ay / hl;
    const st = sim.groundState ? sim.groundState() : null, snow = !!(st && st.snow > 0.02);
    const pts = R > 4 ? BLAST.at : BLAST.few, out             = [];
    let wAll = 0, wSum = 0, gSum = 0;
    for (const [a, s] of pts) {
      const x = G.mx + (hx * a - hy * s) * R, y = G.my + (hy * a + hx * s) * R, z = sim.heightAt ? sim.heightAt(x, y) : 0;
      const dx = x - G.mx, dy = y - G.my, dz = z - G.mz, r = sqrt(dx * dx + dy * dy + dz * dz);
      if (!(r < rL)) continue;
      const reach = 1 - r * r / (rL * rL), c = (dx * G.ax + dy * G.ay + dz * G.az) / Math.max(1e-6, r), q = (1 + c) / 2;
      const w = reach * ((1 - BLAST.fwd) + BLAST.fwd * q * q), f = groundGives(sim, x, y, st);
      wAll += reach; wSum += w; gSum += w * f;
      out.push([x, y, w * f]);
    }
    if (!(wAll > 0)) return;
    /* the whole is the ground's area times its weighed mean: each place's share of it */
    K.m.dust = wSum > 0 ? gSum / wSum * (wSum / wAll) : 0; K.m.snow = snow;
    const rad = Math.max(0.6, 0.3 * R);
    for (const [x, y, wf] of out) if (wf > 0) sim.smokeAdd(snow ? 'blastSnow' : 'blastDust', x, y, { scale: foot * wf / wAll, radius: rad });
  }
  /* For the drawing: the stroke of v's gun at battle time t. */
  GL.stroke = function (v     , t        )         {
    const K = v && v.gunKick;
    return K ? strokeAt(K, t - K.t) : 0;
  };
  GL.strokeAt = strokeAt; GL.speedAt = speedAt;
  /* (Downwash) what loose ground gives to a wind strong enough to lift it is one rule, the blast's: a rotor's wash reads it
     here (downwash.ts) */
  GL.groundGives = groundGives;
  /* (Broadside) a ship's guns recoil by the same model (gunnery.ts), so it is the battle's one */
  GL.kickOf = kickOf;

  /* (Muzzles 7.30) A machine gun's shot: laid from its muzzle (gunPoint above), and the round and the flash put exactly
     there, where sim.js shoot would have started them 0.45 m on. */
  function shootMount(sim     , u     , target     )      {
    const v = sim.mountHost(u);
    if (!v) return shoot0.call(sim, u, target);
    u._mzAt = target;
    const n = sim.projectiles.length, ne = sim.effects ? sim.effects.length : 0;
    let r;
    try { r = shoot0.call(sim, u, target); } finally { u._mzAt = null; }
    if (sim.projectiles.length <= n) return r;
    const O = sim.mountMuzzle(v, u, target);
    for (let i = n; i < sim.projectiles.length; i++) {
      const p = sim.projectiles[i];
      if (p.owner === u.id) { p.x = p.px = O.x; p.y = p.py = O.y; p.z = p.pz = O.z; }
    }
    if (sim.effects) for (let i = ne; i < sim.effects.length; i++) {
      const e = sim.effects[i];
      if (e.type === 'muzzle' && e.owner === u.id) { e.x = O.x; e.y = O.y; e.z = O.z; e.ax = O.ax; e.ay = O.ay; e.az = O.az; }
    }
    /* (Aboard 7.37.16) the gun on the move: the round leaves off by how far the gun has swung in its gunner's reaction
       (aboard.ts THE GUN ON THE MOVE), turned about the bore's right and up */
    const AB = S.aboardModel;
    if (AB && AB.swayOf && u.kind !== 'coax') {
      const sw = AB.swayOf(sim, v, u);
      u.lastSway = sw.az || sw.el ? { t: sim.time, az: sw.az, el: sw.el, tau: sw.tau } : null;
      if (sw.az || sw.el) for (let i = n; i < sim.projectiles.length; i++) {
        const p = sim.projectiles[i];
        if (p.owner !== u.id) continue;
        const s = sqrt(p.vx * p.vx + p.vy * p.vy + p.vz * p.vz), h = sqrt(p.vx * p.vx + p.vy * p.vy);
        if (!(s > 0)) continue;
        const a = DM.atan2(p.vy, p.vx) + sw.az, e = DM.atan2(p.vz, h) + sw.el, ce = DM.cos(e);
        p.vx = s * ce * DM.cos(a); p.vy = s * ce * DM.sin(a); p.vz = s * DM.sin(e);
      }
    }
    /* (Aboard 7.37.13) the round's kick on the gun's cradle: THE GUNNER AT HIS GUN */
    const W = S.weaponProfiles && S.weaponProfiles[u.mountGun];
    if (W && u.kind !== 'coax') {
      const K = mgOf(u.mountGun), J = ((W.mass || 0) + GL.beta * (W.charge || 0)) * (W.speed || 800);
      u.gunKick = { t: sim.time, J, v0: J / mgKg(u.mountGun), w: 2 * Math.PI * K.hz, z: K.zeta, n: ((u.gunKick && u.gunKick.n) || 0) + 1 };
    }
    return r;
  }
  /* The gun's travel back on its cradle tau s after its last round (m): its buffer's answer to the round's impulse, a
     damped spring struck once, x = (v0 / w_d) e^(-z w tau) sin(w_d tau). A round's kick is gone (e^-9) by the next round
     of all but the fastest guns, so only the last is kept. */
  function cradleAt(K     , tau        )         {
    if (!K || !(tau > 0) || tau > 1) return 0;
    const wd = K.w * sqrt(1 - K.z * K.z);
    return K.v0 / wd * DM.exp(-K.z * K.w * tau) * DM.sin(wd * tau);
  }
  GL.cradleAt = cradleAt;
  /* A mount's gun as it is at battle time t (the moment drawn; now if not given), in the hull's own axes from its datum
     (x forward, y right, z up: as every part of a hull is drawn and carried through its attitude), into o: its pivot on
     its ring or post (px, py, pz, which the kick does not move), its bore (ax, ay, az), the bore's right (rx, ry, 0) and up
     (ux, uy, uz), its muzzle (mx, my, mz), how far the kick has the gun back (k, m), the gun's own numbers (G: MG's), and
     the two spade grips where its gunner's hands go: the left (lx, ly, lz) and the right (hx, hy, hz). */
  P.mountGrips = function (           v     , m     , t         , o      )      {
    o = o || {};
    this.mountMuzzle(v, m);
    const K = mgOf(m.mountGun), L = m._lay, ce = DM.cos(L.el), se = DM.sin(L.el), cb = DM.cos(L.rb), sb = DM.sin(L.rb);
    const ax = ce * cb, ay = ce * sb, az = se, rx = -sb, ry = cb, ux = -cb * se, uy = -sb * se, uz = ce;
    const kick = m.gunKick, k = cradleAt(kick, (t ?? this.time) - (kick ? kick.t : 0));
    o.px = L.x; o.py = L.y; o.pz = L.z;
    o.ax = ax; o.ay = ay; o.az = az; o.rx = rx; o.ry = ry; o.ux = ux; o.uy = uy; o.uz = uz; o.k = k; o.G = K;
    o.mx = L.x + K.reach * ax; o.my = L.y + K.reach * ay; o.mz = L.z + K.reach * az; o.rb = L.rb; o.el = L.el;
    const bk = K.back + k, cx = L.x - bk * ax - K.drop * ux, cy = L.y - bk * ay - K.drop * uy, cz = L.z - bk * az - K.drop * uz;
    o.lx = cx - K.half * rx; o.ly = cy - K.half * ry; o.lz = cz;
    o.hx = cx + K.half * rx; o.hy = cy + K.half * ry; o.hz = cz;
    return o;
  };

  /* The recoil on the hull: a force at the trunnion along the bore, whatever the cradle does to the recoiling parts, the
     other way: back while the brake stops them (the constant pull), back and then forward while the recuperator runs
     them out and the buffer catches them (the kick 7.37.4: some 30 kN at most on a Basilisk, a tenth of the pull, and
     nothing over the whole run-out). Over each substep the mean force is the momentum the parts lost to the cradle in it,
     m_r (v(c) - v(c + h)) / h, so what the hull is given in all is J, exactly, at any substep. */
  const CH = S.chassisModel;
  if (CH && CH.force) CH.force('gun.recoil', function (sim     , b     , v     , h        )       {
    const R = v._recoil;
    if (!R || !GL.on) return;
    const K = R.k;
    if (R.c > K.T + 12 / K.w) { v._recoil = null; return; }
    const G = v._gun || sim.gunMount(v);
    const f = K.mr * (speedAt(K, R.c) - speedAt(K, R.c + h)) / h;
    CH.api.addAt(b, G.x, G.y, G.z, -f * R.ax, -f * R.ay, -f * R.az);
    R.c += h;
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);

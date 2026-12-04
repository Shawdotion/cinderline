/* GENERATED from src/aboard.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Aboard 7.37.13 — the men in a hull that moves ride it with their bodies.

   A hull with a body (chassis.ts) pitches, rolls, brakes, corners and lands hard, and what that does at any point of it
   is the battle's own answer (sim.chassisFelt: the specific force there, in the hull's axes, what a man's seat and his
   inner ear feel). Till now a man aboard felt it only as a threshold: past 2.5 g or a 35 degree lean, the one standing in
   a hatch went down inside (boarding.js HOLD), and otherwise he was drawn bolted to his seat. Here each man aboard, every
   crewman and every passenger, inside the armour or out of it, has a body that the ride moves:

     HIS TRUNK   his upper body (head, arms and trunk) on his hips, pitching forward and back and leaning to either side,
                 an inverted pendulum held up by his muscles:
                   I th'' = m h (f_up sin th - f_fwd cos th) - K (th - th_r) - C th'
                 m the upper body's mass and h its centre over the hip, I its inertia about the hip (Winter 2009, as
                 recalled: head, arms and trunk 0.678 of his mass, the centre 0.626 of the hip-to-shoulder length up it, its
                 radius of gyration about the hip 0.798 of it), from his own body (physique.js: a passenger's is his
                 soldier's, a crewman's his person's); f_fwd and f_up what he feels at his hips along his own facing; th_r
                 the lean he means to hold. K and C are his muscles: the able man's tuned so that sitting he sways at
                 1.4 Hz forward and back and 1.2 Hz to the side, damped at 0.45 of critical (EST: seated people's fore-aft
                 and lateral apparent-mass resonances lie between 1 and 3 Hz, Fairley and Griffin 1990, Mansfield and
                 Lundstrom 1999).
     HIS HEAD    a smaller pendulum on his neck, carried on the trunk: the head and neck 0.081 of his mass, its centre
                 0.55 of the head's length over the neck's base, its own muscles tuned to 2.5 Hz (EST), and what moves the
                 neck's base (the trunk's own swing) is in what the head feels.
     HIS SEAT    the trunk bouncing on the seat or, standing, on his knees: 5 Hz sitting (the seated body's principal
                 vertical resonance, 4 to 6 Hz: Griffin 1990), 3 Hz standing with his knees bent (EST), damped at 0.4.

   His muscles (the tone, a multiple of the able man's stiffness) are his state: an able man sits at 1 and braces when the
   ride turns rough (the felt force's spread about 1 g, its root mean square over the last second, past 0.8 m/s^2, ISO
   2631's "fairly uncomfortable"), to 2 over his reaction (0.3 s, EST): co-contraction roughly doubles a joint's
   stiffness (EST). A wounded man has 0.6 of it; a man knocked out or dead none, only his tissues' 0.25 of what would hold
   him up (EST), so he falls as the ride and gravity take him, till the seat, the wall, the rim or the man beside him
   stops him (the stops below).

   SOLVED EXACTLY. Each step the trunk's equation is made straight about where he is now (the pendulum's torque by its
   value and slope there), which leaves a damped spring, x'' + c1 x' + c0 x = F; that has an exact answer over any step
   (a decaying sine, or two decaying exponentials when it is overdamped, or growing ones for a man with nothing holding
   him up), so a 5 Hz bounce on a battle stepping at 30 a second is as right as at 60 and can never run away. The felt
   force is the hull's mean over the step (chassisFelt), so the forcing is constant over it, which is what the exact
   answer assumes.

   What is not here: the man's body does not push back on the hull (his 54 kg of trunk on a 25 t hull), and inside the
   armour his body is not drawn (the hull hides him); the first person's eye in his seat rides it. Nothing of this runs
   with the chassis off: a hull with no body stands level and still, and so does he. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const sqrt = Math.sqrt, abs = Math.abs, PI = Math.PI;
  const G = 9.81, TAU = 2 * PI;

  const AB      = S.aboardModel = {
    on: true,
    /* the upper body (head, arms and trunk) of the hip-to-shoulder length (Winter 2009, as recalled) */
    hat: { mass: 0.678, com: 0.626, gyr: 0.798 },
    /* the head and neck: its share of his mass (Winter), its centre over the neck's base and its radius of gyration about
       it as shares of the head's length (EST) */
    head: { mass: 0.081, com: 0.55, gyr: 0.65 },
    /* the able man's sway (Hz) and damping (of critical), sitting; standing in a hatch the same (EST) */
    sag: { hz: 1.4, zeta: 0.45 },
    lat: { hz: 1.2, zeta: 0.45 },
    neck: { hz: 2.5, zeta: 0.4 },
    bounce: { sit: 5, stand: 3, zeta: 0.4, out: 0.7, lo: -0.07, hi: 0.04 },
    /* the tone by state (multiples of the able man's active stiffness), the tissues' own share of m g h, the damping a
       man with no tone keeps, and how fast the tone follows (s) */
    tone: { able: 1, braced: 2, wounded: 0.6, out: 0, passive: 0.25, passiveC: 0.3, tau: 0.3 },
    /* a rough ride: the felt force's spread about 1 g, root mean square (m/s^2), over tau s */
    rough: { rms: 0.8, tau: 1.0, push: 0.3 * 9.81 },
    /* how far he can go before something stops him (rad): back, forward, to either side; and his head's */
    stops: { sit: [-0.35, 1.05, 0.5], stand: [-0.3, 0.45, 0.3], head: [-0.6, 0.75, 0.55] },
    /* the lean he holds (rad, forward): sitting, standing, at the wheel */
    lean: { sit: 0.05, stand: 0.08, drive: 0.12 },
    /* HIS HANDS ON SOMETHING FIXED (a gun's grips, a hatch's rim, the wheel): his braced arms a spring between his
       shoulders and what he holds, k N/m (EST: a held arm's endpoint stiffness, some hundreds of N/m relaxed and a few
       thousand braced, Mussa-Ivaldi et al. 1985), at his shoulders' height over his hips, so a stiffness k L^2 against his
       trunk's lean either way; and the same arms the way a gun's kick reaches him (gunlay.ts THE KICK): of each round's
       impulse J, the share k / (k + m_g w^2) his arms take against the cradle's buffer, at his shoulders. */
    hold: { k: 1500 },
    /* ON A BENCH (On the benches): his hip joints over its top, m (the joint's centre over the seat bones under it: EST,
       about a tenth of a metre in a seated man) */
    /* (Alive aboard) HIS RIFLE IN HIS HANDS: the rifle and his forearms and hands (kg: a 3.6 kg rifle, the two forearms and
       hands 1.5 kg each: Winter's shares of an 80 kg man) on the spring his arms make to his shoulders, relaxed and braced
       (N/m, EST, as AB.hold: a relaxed arm's endpoint some hundreds, a braced one's a few thousand), damped (of critical,
       EST), and as far as it can go off his hold (m) */
    held: { kg: 6.6, kRest: 700, kBraced: 1500, zeta: 0.35, max: 0.08 },
    bench: { hip: 0.09,
      /* (Alive aboard) the canvas's thickness under its ridge and the shoulder it comes down to its sides in (gl-lorries.js:
         0.045 and 0.2 m at 45 degrees); the room he keeps under it. (A seated man's helmet's top over his hips was 0.9 m
         here, from the drawn pose; To scale 7.153 has it from his body, crownOf.) */
      canvas: 0.045, shoulder: 0.2, clear: 0.02 },
    /* (To scale 7.153) A MAN UNDER A ROOF. Sat up, his helmet's top is over his hip joints by his own body: his stature less
       his hips' height standing (physique.ts: 0.47 of a man), and the helmet's crown over his head (m, EST: a shell and its
       pads); the room he keeps under a roof; as far as he will bow to keep it (rad) */
    cab: { helmet: 0.035, clear: 0.02, most: 50 * Math.PI / 180,
      /* (Room aboard) in a seat whose back reclines (its class's cab recline: a car's 0.36 rad, a utility's 0.26) he sits back
         against it; a man too tall for the roof sat so slides his hips forward and lies further back, to this (rad, EST:
         a slouch), rather than bowing forward over his knees; he bows only in a seat with no recline (a bench, a
         helicopter's) */
      slouch: 0.6 },
    /* (Room aboard) HOW MUCH OF A BENCH A MAN TAKES, sat: across his shoulders, his arms at his sides (his own body,
       physique.ts shoulderW, the bones' breadth, and `deltoid` of it to the outside of his shoulders: EST, a man's bideltoid
       breadth about 1.12 of his biacromial), and what he wears over them (m, EST): a soldier's plate carrier with its
       cummerbund and side plates, a policeman's vest, a crewman's coveralls, clothes. Two men without armour beside each
       other give `give` between them (soft shoulders pass a little, one a little forward of the other); armour does not. */
    room: { deltoid: 1.12, kit: { plate: 0.07, soft: 0.04, rig: 0.04, police: 0.04, crew: 0.03, civ: 0.02 }, give: 0.08 },
    stats: { men: 0, steps: 0, stops: 0, kicks: 0, slumps: 0 },
  };

  /* ---- the exact step of a damped spring ---------------------------------------------------------------------------
     x'' + c1 x' + c0 x = F, from x and v over dt. With y = x - F/c0 and s = c1/2: s^2 < c0 rings, y = e^(-s t)(y0 cos wt +
     B sin wt), w = sqrt(c0 - s^2), B = (v0 + s y0)/w; s^2 > c0 is two exponentials e^(r t), r = -s +- sqrt(s^2 - c0) (one
     of them growing when c0 < 0: a man falling with nothing to hold him); s^2 = c0 the critical case, y = (y0 + B t)
     e^(-s t), B = v0 + s y0. Into OS. */
  const OS = { x: 0, v: 0 };
  function osc(x        , v        , c1        , c0        , F        , dt        )       {
    if (abs(c0) < 1e-9) c0 = c0 < 0 ? -1e-9 : 1e-9;
    const xs = F / c0, y = x - xs, s = c1 / 2, disc = s * s - c0;
    if (disc < -1e-9) {
      const w = sqrt(-disc), e = DM.exp(-s * dt), cw = DM.cos(w * dt), sw = DM.sin(w * dt), B = (v + s * y) / w;
      const q = y * cw + B * sw;
      OS.x = xs + e * q; OS.v = e * (-s * q + w * (B * cw - y * sw));
    } else if (disc > 1e-9) {
      const r = sqrt(disc), r1 = -s + r, r2 = -s - r, A = (v - r2 * y) / (r1 - r2), Bc = y - A;
      const e1 = DM.exp(r1 * dt), e2 = DM.exp(r2 * dt);
      OS.x = xs + A * e1 + Bc * e2; OS.v = A * r1 * e1 + Bc * r2 * e2;
    } else {
      const e = DM.exp(-s * dt), B = v + s * y, q = y + B * dt;
      OS.x = xs + q * e; OS.v = (B - s * q) * e;
    }
  }
  AB.osc = (x        , v        , c1        , c0        , F        , dt        ) => { osc(x, v, c1, c0, F, dt); return { x: OS.x, v: OS.v }; };

  /* ---- his body, from the battle's record of him --------------------------------------------------------------------- */
  const STD = { stature: 1.75, mass: 80, seg: { hipH: 0.53 * 1.75, shoulderH: 0.818 * 1.75, head: 0.13 * 1.75 } };
  function physiqueOf(sim     , v     , c     )      {
    if (c.unitId != null && sim.unitById && sim.bodyOf) {
      const u = sim.unitById(c.unitId);
      if (u) { const b = sim.bodyOf(u); if (b && b.seg) return b; }
    }
    if (S.bodyOfPerson) {
      const pop = sim.bodyPopOf ? sim.bodyPopOf({ team: v.team }) : null;
      const b = S.bodyOfPerson(c, pop);
      if (b && b.seg) return b;
    }
    return STD;
  }
  /* The numbers of his body for the ride, made once and kept with him (his body is the same all battle). */
  function bodyOf(sim     , v     , c     )      {
    if (c._rideB) return c._rideB;
    const b = physiqueOf(sim, v, c), M = b.mass || 80, sg = b.seg || STD.seg;
    const L = Math.max(0.3, (sg.shoulderH || 1.43) - (sg.hipH || 0.93)), hd = sg.head || 0.23;
    const m = AB.hat.mass * M, h = AB.hat.com * L, I = m * (AB.hat.gyr * L) * (AB.hat.gyr * L), mh = m * h;
    const mH = AB.head.mass * M, lH = AB.head.com * hd, IH = mH * (AB.head.gyr * hd) * (AB.head.gyr * hd);
    const ws = TAU * AB.sag.hz, wl = TAU * AB.lat.hz, wn = TAU * AB.neck.hz;
    const Kp = AB.tone.passive * mh * G, KpH = AB.tone.passive * mH * lH * G;
    const B = c._rideB = {
      M, L, hip: sg.hipH || 0.93, stature: b.stature || 1.75, m, h, I, mh, mH, lH, IH,
      /* the active stiffness of tone 1, so that the able man sways at the frequency (gravity's toppling taken off it) */
      Ks: I * ws * ws + mh * G - Kp, Kl: I * wl * wl + mh * G - Kp, Kn: IH * wn * wn + mH * lH * G - KpH, Kp, KpH,
      Cs: 2 * AB.sag.zeta * ws * I, Cl: 2 * AB.lat.zeta * wl * I, Cn: 2 * AB.neck.zeta * wn * IH,
    };
    return B;
  }

  /* ---- where he is in the hull ---------------------------------------------------------------------------------------
     His hips, in the hull's axes from its datum (x forward, y right, z up: chassisPoint's), the way he faces in them (rad
     from the hull's forward toward its right) and whether he sits or stands. A man out of the armour is where the battle
     has him (boarding.js crewOutside, the place he is drawn and feels the hull at); one inside is at his station: the
     driver at his hatch's place in the deck, the turret's men under their hatches, a wheeled vehicle's two in front,
     the passengers on their benches. Sitting, his hips are 0.24 m over the floor (the seat the drawing has always put
     him on); standing, his legs' length over his feet. The passengers of an open vehicle face out over their side, as
     men ride to see and shoot; inside a closed one they face in across the compartment (EST). */
  const HP      = {};
  /* (On the benches) A PASSENGER ON A LORRY'S TROOP SEATS. A load carrier built with them (lorry.ts: its parts bench.L and
     bench.R down the sides of its body, their tops 0.44 m over the bed) sits its passengers along them: seat i on the
     side embark.js gives it (odd seats the right), its row from the front, each man a share of the bench's length, the
     first aboard at the headboard as men fill a lorry from the cab back (the 3-tonner's 4.12 m among its twelve, six a
     side: 0.69 m a man); his hips over the bench's middle and AB.bench.hip over its top, his feet on the bed, facing in
     across it. Before, a lorry's passengers were put by the carriers' rule (x from the box's length, y a fifth of its
     breadth, the hips 0.24 m over a floor of 0.8 m): under the 3-tonner's bed, which is 1.28 m up, and its back two rows
     behind its tailgate. In o, in the hull's axes from its datum (the sheet's frame is the same: lorry.ts THE FRAME):
     x, y (his hips), f (the bed's top, his feet), seat (his hips over f), face (rad from the nose toward the right).
     Null when the vehicle has no benches or he is not a passenger. */
  const BENCHES = new WeakMap          (), BS      = {};
  /* (Alive aboard) UNDER A LOW ROOF HE BOWS. The tilt over the bed (lorry.ts's part 'tilt', its ridge at the part's top) is
     flat inside AB.bench.canvas under its ridge and comes down to its sides in shoulders at 45 degrees over the outer
     AB.bench.shoulder of its breadth (as gl-lorries.js draws it). A man on a side bench has his head in that shoulder.
     Sat up, his helmet's top is his crown over his hips (To scale 7.153: crownOf, a man's own body's; here a man of
     1.78 m, as the benches are the lorry's); leaning forward by th about his hips it comes down to crown cos th and in
     toward the middle by crown sin th, where the roof is higher: the least th that clears the roof by AB.bench.clear is
     his stoop, which the ride takes as part of his lean (rideStep) and the drawing shows. The 3-tonner's tilt clears its
     men sat up; a lower one bows them (the field transport's, 1.32 m over its bed). */
  function stoopUnder(B     , half        , hipZ        , yAbs        )         {
    if (!B.roof) return 0;
    const K = AB.bench, R = B.roof, inner = R - K.canvas, cr = crownOf(null);
    for (let a = 0; a <= 50; a++) {
      const th = a * PI / 180, y = yAbs - cr * Math.sin(th);
      const roof = Math.min(inner, R - K.shoulder + Math.max(0, half - y) - K.canvas);
      if (hipZ + cr * Math.cos(th) <= roof - K.clear) return th;
    }
    return 50 * PI / 180;
  }
  AB.stoopUnder = (roof        , half        , hipZ        , yAbs        ) => stoopUnder({ roof }, half, hipZ, yAbs);
  function benchesOf(sh     )      {
    let b = BENCHES.get(sh);
    if (b !== undefined) return b;
    let L      = null, R      = null, bed      = null, tilt      = null;
    for (const p of sh.parts || []) { if (p.k === 'bench.L') L = p; else if (p.k === 'bench.R') R = p; else if (p.k === 'bed') bed = p; else if (p.k === 'tilt') tilt = p; }
    b = L && R && bed ? { L, R, floor: bed.z + bed.h / 2, roof: tilt ? tilt.z + tilt.h / 2 : 0 } : null;
    if (b) {
      /* his head's place across the bed, sat up: the pose has it 0.06 m back of his hips (gl-world.js aboardMan) */
      const half = (sh.Bw || 2.4) / 2, hipZ = R.z + R.h / 2 + AB.bench.hip;
      b.stoop = stoopUnder(b, half, hipZ, Math.abs(R.y) + 0.06);
    }
    BENCHES.set(sh, b);
    return b;
  }
  P.benchSeat = function (           v     , c     , o     )      {
    if (!c || !c.passenger) return null;
    const LM = S.lorryModel, sh = LM && LM.sheetOf ? LM.sheetOf(this, v) : null, B = sh ? benchesOf(sh) : null;
    if (!B) return null;
    const cls = this.vehicleClass ? this.vehicleClass(v) : {}, side = c.side || ((c.seat || 0) % 2 ? 1 : -1);
    const p = side > 0 ? B.R : B.L, n = Math.max(1, Math.ceil((cls.seats || 2) / 2)), pitch = p.l / n;
    o = o || {};
    o.x = p.x + p.l / 2 - pitch * (Math.min(c.row || 0, n - 1) + 0.5); o.y = p.y;
    o.f = B.floor; o.seat = p.z + p.h / 2 - B.floor + AB.bench.hip; o.face = -side * PI / 2; o.stoop = B.stoop || 0;
    return o;
  };
  /* (To scale 7.153) HIS CROWN, AND HOW FAR HE BOWS. His helmet's top over his hips, sat up, by his own body (bodyOf; a man
     of 1.78 m before the ride has his). Under a flat roof whose underside is at `roof`, his hips at `hipZ`, he keeps
     AB.cab.clear under it by leaning forward about his hips, his crown coming down to crown cos th: the least lean that
     clears it is cos th = (roof - clear - hipZ) / crown, and none when he fits sat up. */
  /* (Helmets 7.265) and the crown of his own helmet over his head (helmets.ts S.helmetCrown), where the caller has him */
  function crownOf(B     , u      )         { return (B ? B.stature - B.hip : 1.78 * (1 - 0.53)) + (u && S.helmetCrown ? S.helmetCrown(u, null, AB.cab.helmet) : AB.cab.helmet); }
  function bowUnder(roof        , hipZ        , crown        )         {
    const room = roof - AB.cab.clear - hipZ;
    if (crown <= room) return 0;
    return room <= 0 ? AB.cab.most : Math.min(AB.cab.most, Math.acos(room / crown));
  }
  AB.crownOf = crownOf; AB.bowUnder = bowUnder;

  /* ---- (Room aboard) ROOM ON A BENCH ----------------------------------------------------------------------------------
     Men sat side by side on one bench (a car's back seat, the patrol car's cage, a van's cab bench) each take the breadth
     of their shoulders in what they wear (AB.room); a bench takes a man only where that leaves room between him and the men
     beside him, |y1 - y2| >= (w1 + w2) / 2 - give (give only between two men without plates), and between him and its
     ends. Three civilians fill a saloon's back seat, squeezed; three soldiers in plates do not fit it, and the third goes
     to the next vehicle or on foot. Before, every seat took any man, and three soldiers sat in a seat two of them fill,
     the one in the middle pushed forward between the others. */
  function roomOf(sim     , u     )      {
    const b = u && sim.bodyOf ? sim.bodyOf(u) : null, st = b && b.stature ? b.stature : 1.75;
    const sw = b && b.seg && b.seg.shoulderW ? b.seg.shoulderW : 0.259 * st, R = AB.room, K = R.kit;
    const civ = !u || u.civilian || u.civ || u.pw || u.vip, crew = !civ && (u.crewDress || u.kitRole === 'crew');
    const A = !civ && u.armour, plate = !!(A && A.plate);
    const kit = civ ? K.civ : u.police ? K.police : crew ? K.crew : plate ? K.plate : A && A.soft ? K.soft : K.rig;
    return { w: sw * R.deltoid + kit, hard: plate };
  }
  P.seatRoomOf = function (           u     )      { return roomOf(this, u); };
  /* (Room aboard) A SEAT'S OWN RECLINE (its back's lean, rad): a cab's back seats at its recline, its front seats (forward of
     its middle, x > 0.1 m behind it) at their own, more upright (a car's front seat sits up more, and the knees of the men
     behind are under its back), a driver's at 0.12 to his wheel */
  AB.seatRecline = function (CB     , o     )         {
    if (!CB || !CB.recline) return 0;
    if (o.drive) return Math.min(CB.recline, 0.12);
    return o.x > -0.1 && CB.reclineFront != null ? CB.reclineFront : CB.recline;
  };
  /* A class's benches: [{seats, half}] (the seats on each, and half its breadth between what bounds it) or [{seats, y:
     [y0, y1]}] (a bench off the middle: a van's beside its driver); a car's back seat and the patrol car's cage by their
     seats, else what the class says (cls.benches) */
  const BENCH_CACHE = new Map          ();
  function benchesOfClass(cls     )        {
    let L = BENCH_CACHE.get(cls);
    if (L) return L;
    const half = (cls.d || 1.8) * 0.49 - 0.1;
    if (cls.benches) L = cls.benches;
    else if (cls.police && cls.crewAt && cls.crewAt.Driver) L = [{ seats: [0, 1, 2], half }];
    else if (cls.civilCar && !cls.van) L = [{ seats: [1, 2, 3], half }];
    else L = [];
    BENCH_CACHE.set(cls, L);
    return L;
  }
  AB.benchesOf = benchesOfClass;
  const FIT_C      = { passenger: true, seat: 0, side: 1, row: 0 }, FIT_O      = {};
  function seatY(sim     , v     , seat        )         {
    FIT_C.seat = seat; FIT_C.side = seat % 2 ? 1 : -1; FIT_C.row = Math.floor(seat / 2);
    return siteIn.call(sim, v, FIT_C, null, FIT_O).y;
  }
  /* who has seat s of v, or is on his way to it (a reservation, doorway.ts), as a unit; null if nobody */
  function whoAt(sim     , v     , s        , but     )      {
    for (const o of v.occupants || []) if (!o.dismounted && o.seat === s) return o.unitId != null && sim.unitById ? sim.unitById(o.unitId) || {} : {};
    const R = v._seatRes, id = R ? R[s] : null;
    if (id != null && (!but || id !== but.id)) { const w = sim.unitById ? sim.unitById(id) : null; if (w && w.alive && !w.dead && (w.mountTarget === v.id || w.board && w.board.vid === v.id)) return w; }
    return null;
  }
  /* Does seat `seat` of v take u, with the men already on its bench (and those taking places on it: `with`, a map of seat to
     unit, for working out how many of a group fit)? */
  P.seatFits = function (           v     , seat        , u     , withMen      )          {
    const cls = this.vehicleClass ? this.vehicleClass(v) : {}, Bs = benchesOfClass(cls);
    let B      = null;
    for (const b of Bs) if (b.seats.indexOf(seat) >= 0) { B = b; break; }
    if (!B) return true;
    const me = roomOf(this, u), y = seatY(this, v, seat), give = me.hard ? 0 : AB.room.give;
    const y0 = B.y ? B.y[0] : -B.half, y1 = B.y ? B.y[1] : B.half;
    if (y - me.w / 2 < y0 - give / 2 - 1e-6 || y + me.w / 2 > y1 + give / 2 + 1e-6) return false;
    for (const s of B.seats) {
      if (s === seat) continue;
      const w = withMen && withMen.has(s) ? withMen.get(s) : whoAt(this, v, s, u);
      if (!w) continue;
      const o = roomOf(this, w.id != null ? w : null), g = me.hard || o.hard ? 0 : AB.room.give;
      if (Math.abs(y - seatY(this, v, s)) < (me.w + o.w) / 2 - g - 1e-6) return false;
    }
    return true;
  };
  /* How many of `men` (in their order, at most `most`) the free seats of v take, each in the first seat that fits him,
     the ends of a bench before its middle (as men take the window seats first) */
  P.seatsFor = function (           v     , men       , most         )         {
    const cls = this.vehicleClass ? this.vehicleClass(v) : {}, n = cls.seats || 0, Bs = benchesOfClass(cls);
    const taken = new Set        (), withMen = new Map             ();
    for (const o of v.occupants || []) if (!o.dismounted) taken.add(o.seat);
    for (let s = 0; s < n; s++) if (!taken.has(s) && whoAt(this, v, s, null)) taken.add(s);
    /* the seats in the order men take them: on a bench its ends first */
    const order           = [];
    for (let s = 0; s < n; s++) { let mid = false; for (const b of Bs) { const i = b.seats.indexOf(s); if (i > 0 && i < b.seats.length - 1) mid = true; } if (!mid) order.push(s); }
    for (let s = 0; s < n; s++) if (order.indexOf(s) < 0) order.push(s);
    let k = 0;
    for (const u of men) {
      if (most != null && k >= most) break;
      let got = -1;
      for (const s of order) if (!taken.has(s) && this.seatFits(v, s, u, withMen)) { got = s; break; }
      if (got < 0) continue;
      taken.add(got); withMen.set(got, u); k++;
    }
    return k;
  };
  /* Where he is, and (To scale 7.153) under a roof his class measures (vehicles.ts cab: its underside, over the length x of
     the hull it covers), whether he fits or bows (bowUnder): a man sat in a cab, its passengers always, its crew where they
     sit in it (not a carrier's: their bay is the passengers') */
  P.aboardSite = function (           v     , c     , m     , o     )      {
    o = siteIn.call(this, v, c, m, o);
    if (o.how !== 'sit' || o.turret) return o;
    const CB = this.vehicleClass ? this.vehicleClass(v).cab : null;
    if (!CB || !(c.passenger || CB.crew !== false) || (CB.x && (o.x < CB.x[0] || o.x > CB.x[1]))) return o;
    /* (No clipping 7.155) a seat in a cab: his feet on its floor, and a man in his pack sat forward of its back by as much
       as the pack stands out behind him (kit.ts S.packOf), as a man sits in a seat with his pack on */
    if (o.feet == null) o.feet = CB.floor;
    /* (Room aboard) where a seat with a back has him put his pack (its stow: on his lap, or under his bench), with it off he
       sits back against the seat: S.packOn, the pack on his back now, or a way's plan asking for the seat with it off
       (c.packOff). A seat with no stow (a deck's edge) keeps it on him. */
    const u = c.unitId != null && this.unitById ? this.unitById(c.unitId) : null;
    if (o.stow === undefined) o.stow = CB.stow || null;
    const PK = !u || !S.packOf ? null : c.packOff && o.stow ? null : c.packOnSite ? S.packOf(u) : S.packOn ? S.packOn(u) : S.packOf(u);
    if (PK) { const f = o.face || 0; o.x += Math.cos(f) * PK.out; o.y += Math.sin(f) * PK.out; o.pack = PK.out; } else o.pack = 0;
    /* (Side on 7.176) and forward of it by as much more as his own back is behind his trunk's line than the old figure's,
       whom the seats were laid out round (kit.ts S.backOf, KM.backFit): a man in plates sits farther forward on a seat,
       his back plate against its back (5.4 cm on the standard man, 2 in his coat alone) */
    if (u && S.backOf) { const KMb = S.kitModel, bk = S.backOf(u, this.bodyOf ? this.bodyOf(u) : null) - (KMb && KMb.backFit != null ? KMb.backFit : .111);
      if (bk > 0) { const f = o.face || 0; o.x += Math.cos(f) * bk; o.y += Math.sin(f) * bk; } o.back = bk; } else o.back = 0;
    /* (Room aboard) sat back against a reclined seat (not at a wheel: a driver sits up to it); his pack on, he sits
       forward of the seat's back, upright */
    if (o.recline === undefined) o.recline = AB.seatRecline(CB, o);
    if (o.drive || PK) o.recline = 0;
    /* (Room aboard) his rifle where he keeps it sat: under a roof, its muzzle down between his knees (a crewman in front
       racks his where his class has a rack: aboard.ts doesn't place it, the look does); on an open seat, between his
       knees muzzle up */
    o.gun = CB.roof != null ? 'down' : 'knees';
    if (CB.roof != null) {
      const crown = crownOf(c._rideB, c.unitId != null && this.unitById ? this.unitById(c.unitId) : null), room = CB.roof - AB.cab.clear - o.z;
      if (o.recline > 0) {
        /* reclined, his crown is crown cos r over his hips; a man taller than that leaves room for lies further back, his
           hips forward (a slouch), as far as AB.cab.slouch, and only past that bows */
        if (crown * DM.cos(o.recline) > room) {
          const need = room <= 0 ? AB.cab.slouch : Math.acos(Math.min(1, room / crown));
          o.recline = Math.min(AB.cab.slouch, Math.max(o.recline, need));
        }
      } else o.stoop = Math.max(o.stoop || 0, bowUnder(CB.roof, o.z, crown));
    }
    return o;
  };
  const siteIn = function (           v     , c     , m     , o     )      {
    o = o || {};
    const cls = this.vehicleClass ? this.vehicleClass(v) : {}, w = v.w || cls.w || 4.6, d = v.d || cls.d || 2.6;
    const floor = cls.wheeled ? 0.8 : 0.6, rel = (v.turretAngle ?? v.angle ?? 0) - (v.angle || 0), B = c._rideB;
    const legs = B ? B.hip : 0.93;
    o.turret = false; o.kind = m ? m.kind : 'inside'; o.mount = null; o.stoop = 0; o.feet = null; o.recline = undefined; o.stow = undefined; o.gun = null;
    /* a man standing up in his hatch or ring holds its rim or his gun's grips; a driver his wheel */
    if (m && m.how === 'stand') {
      o.x = m.x; o.y = m.y; o.z = m.f + legs; o.how = 'stand'; o.turret = true; o.hold = true;
      o.mount = m.mount && m.mount.kind !== 'coax' && this.time >= (m.mount.downUntil || 0) ? m.mount : null;
      o.face = o.mount && o.mount.bearing != null ? o.mount.bearing - (v.angle || 0) : rel;
      return o;
    }
    if (m && m.how === 'head') { o.x = m.x; o.y = m.y; o.z = m.hz - 0.7; o.how = 'sit'; o.face = 0; o.drive = true; o.hold = true; return o; }
    /* (Aboard 7.37.16) a man inside a cab with a floor of its own sits on it (the Mule's: vehicles.js cabFloor) */
    /* (Vision points 7.99) and every cab has its own: a car's seats are low, a lorry's cab high over its wheels, where the
       0.8 m of any wheeled vehicle had put a saloon's driver's eye over its roof (vision.ts VM.cabFloor) */
    const VM = S.visionModel, cf = cls.cabFloor != null ? cls.cabFloor : VM && VM.on === true && VM.cabFloor ? VM.cabFloor[v.vehicleClass] : undefined;
    o.how = 'sit'; o.z = (!m && cf != null ? cf : floor) + 0.24; o.drive = false; o.hold = false;
    /* (To scale 7.153) in a cab its class measures, on its seats (vehicles.ts cab: hip): its passengers, and its crew where
       they sit in it */
    const CB = cls.cab;
    if (!m && CB && CB.hip != null && (c.passenger || CB.crew !== false)) o.z = CB.hip;
    /* a man sat at a gun on a post before his seat, up on it (the Jackal's commander) */
    if (m && m.mount && m.mount.kind !== 'coax' && this.time >= (m.mount.downUntil || 0)) { o.mount = m.mount; o.hold = true; }
    if (c.passenger) {
      /* (Mount up 7.150) a seat its class places (vehicles.ts seatAt: the Mule's back seat and its deck), his feet on the
         floor it gives */
      const SA = cls.seatAt && cls.seatAt[c.seat || 0];
      /* (Room aboard) and its back's recline and where his pack goes, where the class gives them ([5], [6]: a deck's edge has
         neither, so he keeps his pack on) */
      if (SA) { o.x = SA[0]; o.y = SA[1]; o.z = SA[2]; o.face = SA[3]; o.feet = SA[4]; o.recline = SA[5] != null ? SA[5] : 0; o.stow = SA[6] !== undefined ? SA[6] : null; o.legroom = SA[7] != null ? SA[7] : null; return o; }
      /* (On the benches) on a lorry's troop seats, where the lorry has them */
      const bs = this.benchSeat ? this.benchSeat(v, c, BS) : null;
      if (bs) { o.x = bs.x; o.y = bs.y; o.z = bs.f + bs.seat; o.face = bs.face; o.stoop = bs.stoop; return o; }
      /* (The evacuation 7.87) a motorcycle's pillion: astride behind its rider and a little above him, facing its way, holding
         on to him; a car's passengers face its way, the first beside its driver and the rest across the back seat */
      if (cls.bike) {
        const BD = S.boardingModel, rx = BD && BD.seatAt ? BD.seatAt(cls, 'Driver', w, d)[0] : -0.3, PB = S.bikeModel && S.bikeModel.off && S.bikeModel.off.pillion;
        o.x = rx - (PB ? PB.back : 0.45); o.y = 0; o.z += PB ? PB.up : 0.06; o.face = 0; o.hold = true;
        return o;
      }
      /* (Mount up 7.150) the patrol car's cage: three across its back seat behind the two in front */
      if (cls.police && cls.crewAt && cls.crewAt.Driver) {
        const s = c.seat || 0;
        /* (No clipping 7.155) three across, 0.48 m apart: a man is 0.53 m across his shoulders, and the middle one sits 0.15 m
           forward of the two beside him, his shoulders between theirs, as three men squeeze onto one back seat (side by side
           in a line, each man's shoulder was in the next man's) */
        o.x = cls.crewAt.Driver[0] - 0.95 + (s % 3 === 1 ? 0.15 : 0); o.y = ((s % 3) - 1) * 0.48; o.face = 0;
        return o;
      }
      if (cls.civilCar && !cls.van) {
        const s = c.seat || 0, fx = cls.crewAt && cls.crewAt.Driver ? cls.crewAt.Driver[0] : w * 0.5 - 1.15;
        /* (No clipping 7.155: the middle of the three on its back seat 0.15 m forward of the two beside him, as the patrol car's) */
        /* (Real sides 7.239) its first passenger beside the driver, on the side away from him (boarding.ts driveSide) */
        const D = S.boardingModel && S.boardingModel.driveSide ? S.boardingModel.driveSide(cls) : -1;
        o.x = s === 0 ? fx : fx - 0.95 + (s === 2 ? 0.15 : 0); o.y = s === 0 ? -D * d * 0.22 : (s - 2) * d * 0.26; o.face = 0;
        return o;
      }
      const side = c.side || ((c.seat || 0) % 2 ? 1 : -1), row = c.row || 0, open = !!(cls.armor && cls.armor.top === 0);
      o.x = -w * 0.18 - row * 0.75; o.y = side * d * 0.2; o.face = (open ? side : -side) * PI / 2;
      return o;
    }
    const st = c.station;
    if (cls.wheeled || st === 'Driver' || !(cls.guns || []).length) {
      if (cls.wheeled && st === 'Gunner' && this.hatchPoint) {
        this.hatchPoint(v, st, HP); o.x = HP.x; o.y = HP.y; o.face = rel; o.turret = true; return o;
      }
      if (st === 'Driver') o.hold = true;
      if (!cls.wheeled && st === 'Driver' && this.hatchPoint) { this.hatchPoint(v, st, HP); o.x = HP.x; o.y = HP.y; }
      else {
        const BD = S.boardingModel, sa = BD && BD.seatAt ? BD.seatAt(cls, st, w, d) : [w * 0.5 - 1.15, (st === 'Driver' ? -1 : 1) * d * 0.22];
        o.x = sa[0]; o.y = sa[1];
      }
      o.face = 0; o.drive = st === 'Driver';
      return o;
    }
    /* in the turret, under his hatch, sat with his head under its roof */
    if (this.hatchPoint) { this.hatchPoint(v, st, HP); o.x = HP.x; o.y = HP.y; o.z = HP.z - 0.95; }
    else { o.x = 0; o.y = 0; o.z = floor + 0.24; }
    o.face = rel; o.turret = true;
    return o;
  };

  /* ---- the ride, a step ---------------------------------------------------------------------------------------------- */
  function newRide()      {
    return { th: 0, thv: 0, ph: 0, phv: 0, al: 0, alv: 0, be: 0, bev: 0, s: 0, sv: 0, tone: 1, r2: 0, rough: false,
      mf: 0, mr: 0, mu: G, p: [0, 0, 0, 0, 0], t: -1, how: 'sit', ff: 0, fr: 0, fu: G,
      wf: 0, wfv: 0, wr: 0, wrv: 0, wu: 0, wuv: 0, pw: [0, 0, 0] };
  }
  /* the tone his state gives him, and whether the ride has him braced */
  function toneFor(c     , R     )         {
    const T = AB.tone;
    if (c.condition === 'Dead' || c.condition === 'Unconscious') return T.out;
    const base = R.rough ? T.braced : T.able;
    return c.condition === 'Wounded' ? base * T.wounded : base;
  }
  AB.toneFor = toneFor;
  const FELT      = {}, SITE      = {}, OUT        = [], BY = new Map();
  /* one plane of the trunk: its angle x, its rate v, its stiffness K and damping C, the felt force across (fa, positive
     tipping him back) and along (fu) it, the lean he holds r, his stops lo and hi */
  function trunk(B     , x        , v        , K        , C        , fa        , fu        , r        , lo        , hi        , dt        )       {
    const sn = DM.sin(x), cs = DM.cos(x), T0 = B.mh * (fu * sn - fa * cs), T1 = B.mh * (fu * cs + fa * sn);
    osc(x, v, C / B.I, (K - T1) / B.I, (T0 - T1 * x + K * r) / B.I, dt);
    if (OS.x < lo) { OS.x = lo; if (OS.v < 0) OS.v = 0; AB.stats.stops++; }
    else if (OS.x > hi) { OS.x = hi; if (OS.v > 0) OS.v = 0; AB.stats.stops++; }
  }
  /* one plane of the head on the neck: the head's angle to the trunk x and its rate v; what the neck's base feels across
     (fa) and along (fu) the trunk; the trunk's own angular acceleration acc (the head's inertia is carried with it) */
  function head(B     , x        , v        , K        , C        , fa        , fu        , acc        , lo        , hi        , dt        )       {
    const k = B.mH * B.lH, sn = DM.sin(x), cs = DM.cos(x), T0 = k * (fu * sn - fa * cs), T1 = k * (fu * cs + fa * sn);
    osc(x, v, C / B.IH, (K - T1) / B.IH, (T0 - T1 * x - B.IH * acc) / B.IH, dt);
    if (OS.x < lo) { OS.x = lo; if (OS.v < 0) OS.v = 0; } else if (OS.x > hi) { OS.x = hi; if (OS.v > 0) OS.v = 0; }
  }

  function heldStep(R     , tone        , ff        , fr        , fu        , dt        )       {
    const W = AB.held, pw = R.pw || (R.pw = [0, 0, 0]);
    if (R.wf == null) { R.wf = R.wfv = R.wr = R.wrv = R.wu = R.wuv = 0; }
    pw[0] = R.wf; pw[1] = R.wr; pw[2] = R.wu;
    const k = (R.rough ? W.kBraced : W.kRest) * Math.max(0.2, tone), w2 = k / W.kg, c1 = 2 * W.zeta * sqrt(w2);
    osc(R.wf, R.wfv, c1, w2, -ff, dt); R.wf = OS.x; R.wfv = OS.v;
    osc(R.wr, R.wrv, c1, w2, -fr, dt); R.wr = OS.x; R.wrv = OS.v;
    osc(R.wu, R.wuv, c1, w2, -fu, dt); R.wu = OS.x; R.wuv = OS.v;
    const m = W.max;
    if (abs(R.wf) > m) { R.wf = Math.sign(R.wf) * m; R.wfv = 0; } if (abs(R.wr) > m) { R.wr = Math.sign(R.wr) * m; R.wrv = 0; } if (abs(R.wu) > m) { R.wu = Math.sign(R.wu) * m; R.wuv = 0; }
  }
  /* (At the consoles 7.106) What a man at a point of what carries him feels, whatever carries him: a hull with a body
     (chassis.ts chassisFelt: its point from its datum, forward, right, up), or an aircraft the Wings model flies (wings.ts
     feltAt: its point from the centre of gravity, forward, right, up; the airframe's own z is down). Null where nothing is
     known of it: he sits as he is. */
  /* (Riders 7.113) or a helicopter of parts (rotors.ts rotorFelt: its point in the frame its parts are laid in, forward,
     to starboard and up from the bottom of the fuselage) */
  P.feltAt = function (           v     , x        , y        , z        , out      )      {
    if (v && v._ch) return this.chassisFelt ? this.chassisFelt(v, x, y, z, out) : null;
    const W = root.CinderWings;
    if (v && v.b && v.b.af && W && W.feltAt) return W.feltAt(v.b, x, y, -z, out);
    if (v && v.type && v.type.rotorZ && this.rotorFelt) return this.rotorFelt(v, x, y, z, out);
    return null;
  };
  P.rideStep = function (           v     , c     , site     , dt        )       {
    const B = bodyOf(this, v, c);
    let R = c.ride;
    /* new aboard: sat or stood as he means to be */
    if (!R) { R = c.ride = newRide(); R.th = (site.how === 'stand' ? AB.lean.stand : site.drive ? AB.lean.drive : AB.lean.sit - (site.recline || 0)) + (site.stoop || 0); }
    const p = R.p; p[0] = R.th; p[1] = R.ph; p[2] = R.al; p[3] = R.be; p[4] = R.s;
    R.how = site.how;
    const f = this.feltAt(v, site.x, site.y, site.z, FELT);
    if (!f) {
      R.th = R.ph = R.al = R.be = R.s = R.thv = R.phv = R.alv = R.bev = R.sv = 0;
      for (let i = 0; i < 5; i++) p[i] = 0;
      R.t = this.time; return;
    }
    /* what he feels along his own facing: forward, to his right, up */
    const cf = DM.cos(site.face), sf = DM.sin(site.face);
    const ff = f.fx * cf + f.fy * sf, fr = -f.fx * sf + f.fy * cf, fu = f.fz;
    R.ff = ff; R.fr = fr; R.fu = fu;
    /* a rough ride: the felt force's shaking about its own mean over the last second, or a steady push past 0.3 g
       along the floor (he leans into it and takes hold: EST) */
    const dz = fu - G, kr = 1 - DM.exp(-dt / AB.rough.tau);
    R.mf += (ff - R.mf) * kr; R.mr += (fr - R.mr) * kr; R.mu += (fu - R.mu) * kr;
    const ef = ff - R.mf, er = fr - R.mr, eu = fu - R.mu;
    R.r2 += (ef * ef + er * er + eu * eu - R.r2) * kr;
    R.rough = sqrt(R.r2) > AB.rough.rms || R.mf * R.mf + R.mr * R.mr > AB.rough.push * AB.rough.push;
    R.tone += (toneFor(c, R) - R.tone) * (1 - DM.exp(-dt / AB.tone.tau));
    const t = Math.max(0, R.tone), cK = AB.tone.passiveC + (1 - AB.tone.passiveC) * sqrt(t);
    const stand = site.how === 'stand', st = stand ? AB.stops.stand : AB.stops.sit, hs = AB.stops.head;
    /* (Room aboard) sat back in a reclined seat the lean he holds is back by its recline, and the seat's back is his stop
       behind (lo): he rests against it */
    const rec = !stand && !site.drive ? site.recline || 0 : 0, lo = rec ? -rec - 0.02 : st[0];
    const base = stand ? AB.lean.stand : site.drive ? AB.lean.drive : AB.lean.sit - rec, lean = base + (site.stoop || 0);
    /* a man with no tone means nothing: no lean held (ref, what the drawing's pose already shows) */
    const r = t > 0.05 ? lean : 0;
    /* (Alive aboard) the drawing's pose shows the base lean; a stoop under a low roof is drawn as his ride's own */
    R.ref = base;
    /* his arms on what he holds, while he has the tone to hold it */
    const Kh = site.hold && t > 0.05 ? AB.hold.k * B.L * B.L : 0;
    /* the kick of each round his gun has fired since the last step, through his arms at his shoulders, back along the
       bore he faces down (his share of it: AB.hold) */
    const thv0 = R.thv, phv0 = R.phv, mt = site.mount, kk = mt && mt.gunKick;
    if (kk && kk.n !== R.kn) {
      const n = R.kn == null ? 1 : Math.max(1, Math.min(4, kk.n - R.kn));
      R.kn = kk.n;
      const GLM = S.gunLayModel, kg = GLM && GLM.mgKg ? GLM.mgKg(mt.mountGun) : 20, kc = kg * kk.w * kk.w;
      if (Kh > 0 && this.time - kk.t < 2 * dt) { R.thv -= n * kk.J * AB.hold.k / (AB.hold.k + kc) * B.L / B.I; AB.stats.kicks += n; }
    }
    /* the trunk, forward and back, then to the side */
    trunk(B, R.th, R.thv, B.Kp + t * B.Ks + Kh, cK * B.Cs, ff, fu, r, lo, st[1], dt); R.th = OS.x; R.thv = OS.v;
    trunk(B, R.ph, R.phv, B.Kp + t * B.Kl + Kh, cK * B.Cl, fr, fu, 0, -st[2], st[2], dt); R.ph = OS.x; R.phv = OS.v;
    /* the head: what the neck's base feels in the trunk's own axes, its swing in it */
    const as = (R.thv - thv0) / dt, al = (R.phv - phv0) / dt, L = B.L;
    const cs = DM.cos(R.th), ss = DM.sin(R.th), cl = DM.cos(R.ph), sl = DM.sin(R.ph);
    const nfs = ff * cs - fu * ss + L * as, nus = fu * cs + ff * ss - L * R.thv * R.thv;
    const nfl = fr * cl - fu * sl + L * al, nul = fu * cl + fr * sl - L * R.phv * R.phv;
    const Kn = B.KpH + t * B.Kn, Cn = cK * B.Cn;
    head(B, R.al, R.alv, Kn, Cn, nfs, nus, as, hs[0], hs[1], dt); R.al = OS.x; R.alv = OS.v;
    head(B, R.be, R.bev, Kn, Cn, nfl, nul, al, -hs[2], hs[2], dt); R.be = OS.x; R.bev = OS.v;
    /* the bounce on his seat or his knees */
    const wv = TAU * (stand ? AB.bounce.stand : AB.bounce.sit) * (t > 0.05 ? 1 : AB.bounce.out);
    osc(R.s, R.sv, 2 * AB.bounce.zeta * wv, wv * wv, -dz, dt);
    R.s = OS.x; R.sv = OS.v;
    if (R.s < AB.bounce.lo) { R.s = AB.bounce.lo; if (R.sv < 0) R.sv = 0; } else if (R.s > AB.bounce.hi) { R.s = AB.bounce.hi; if (R.sv > 0) R.sv = 0; }
    /* (Alive aboard) his rifle in his hands, a passenger's: what he feels off its rest (gravity alone) moves it on his arms,
       x'' + 2 zeta w x' + w^2 x = -(f - f0) along his forward, right and up, w = sqrt(k / m) by how he holds it */
    if (c.passenger) heldStep(R, t, ff, fr, fu - G, dt);
    R.t = this.time;
    AB.stats.steps++;
  };

  /* Every man aboard every hull with a body, a step. A hull asleep (standing still a while) leaves its men as they are
     once they have come to rest. */
  P.stepAboard = function (           dt        )       {
    if (!AB.on) return;
    let men = 0;
    const HOLD = S.boardingModel && S.boardingModel.hold;
    for (const v of this.vehicles || []) {
      if (!v._ch || !v.crew || !v.crew.length || v.editorRemoved) continue;
      /* A man standing up in his hatch or ring who is knocked out or killed there: his legs give and he goes down into
         it under his own weight (boarding.js's drop, with no moment to react in), and lies inside. */
      if (HOLD) for (const c of v.crew) {
        if (c._out && !c.dismounted && !c.drop && (c.condition === 'Dead' || c.condition === 'Unconscious')) {
          c.drop = { from: this.time, at: this.time, done: this.time + HOLD.drop, why: 'his legs gave', limp: true };
          AB.stats.slumps++;
        }
      }
      const L = this.crewOutside ? this.crewOutside(v, OUT) : OUT;
      BY.clear(); for (const m of L) BY.set(m.c, m);
      const asleep = v._ch.asleep, ready = AB.ready(this, v);
      for (const c of v.crew) {
        const me = BY.get(c);
        c._out = me && me.how === 'stand' && !me.limp ? me.kind : null;
        if (c.dismounted || c.climb) continue;
        const R = c.ride;
        /* (at rest on a sleeping hull, and his tone already what his state gives him: a man killed or knocked out on a
           parked hull still goes limp) */
        if (asleep && R && abs(R.thv) + abs(R.phv) + abs(R.alv) + abs(R.bev) + abs(R.sv) < 1e-3 && abs(toneFor(c, R) - R.tone) < 0.01) {
          const p = R.p; p[0] = R.th; p[1] = R.ph; p[2] = R.al; p[3] = R.be; p[4] = R.s; if (R.pw) { R.pw[0] = R.wf; R.pw[1] = R.wr; R.pw[2] = R.wu; } continue;
        }
        bodyOf(this, v, c);
        this.aboardSite(v, c, me || null, SITE);
        /* a passenger riding rough takes hold of the side or the cage with his free hand, unless the vehicle is in a
           fight and his rifle has both (AB.ready) */
        /* (On the benches: under a lorry's tilt, its canvas down to the sides, nobody fires out, so nobody holds ready) */
        if (c.passenger) { const rd = ready && SITE.kind !== 'bench'; SITE.hold = !!(R && R.rough) && !rd; SITE.ready = rd; }
        this.rideStep(v, c, SITE, dt);
        men++;
      }
    }
    AB.stats.men = men;
  };
  /* THE GUN ON THE MOVE (Aboard 7.37.16). A gun on a ring, a roof or a post is held by its gunner, and whatever moves him
     moves it: the hull turning under them both, and his own body moving the grips (his sway, L phi', across the bore, and
     his bounce, s', up and down it; the grips a lever `back` behind the pivot, so the muzzle swings the other way). He
     keeps it on what he is firing at by correcting what he sees, a reaction late, so as a round leaves the bore is off by
     how far it has swung in that time:   e = omega tau,   omega = (omega_hull x bore) - (L phi', s') / back
     each part taken across the bore (to its right, the azimuth) and up it (the elevation). tau is his reaction in a
     tracking task, 0.25 s for a man with no training to 0.15 s for a trained one (EST: human visual-manual tracking lags
     0.15 to 0.25 s). A gun on a standing hull has no error from it; one bucking over open ground has degrees. Before this
     a mount fired on the move as true as standing (fall-of-shot.js counts a shooter's own path, and a mount has none).
     Returns {az, el} (rad, + right and + up) and tau, for gunlay.ts's shot. */
  AB.lag = { untrained: 0.25, trained: 0.15 };
  const SW      = { az: 0, el: 0, tau: 0, w: 0 };
  AB.swayOf = function (sim     , v     , m     )      {
    SW.az = 0; SW.el = 0; SW.w = 0; SW.tau = 0;
    const b = v && v._ch, L = m && m._lay;
    if (!AB.on || !b || !L || m.kind === 'coax') return SW;
    const GLM = S.gunLayModel, back = GLM && GLM.mgOf ? GLM.mgOf(m.mountGun).back : 0.45;
    /* the bore and its right and up, in the hull's axes */
    const ce = DM.cos(L.el), se = DM.sin(L.el), cb = DM.cos(L.rb), sb = DM.sin(L.rb);
    const bx = ce * cb, by = ce * sb, bz = se, rx = -sb, ry = cb, ux = -cb * se, uy = -sb * se, uz = ce;
    /* the hull's turning carries it (the body's rates, in its own axes, as chassisFelt reads them) */
    const wx = b.asleep ? 0 : b.wx || 0, wy = b.asleep ? 0 : b.wy || 0, wz = b.asleep ? 0 : b.wz || 0;
    const dx = wy * bz - wz * by, dy = wz * bx - wx * bz, dz = wx * by - wy * bx;
    let az = dx * rx + dy * ry, el = dx * ux + dy * uy + dz * uz;
    /* his body moves the grips, and the muzzle the other way about the pivot */
    const c = sim.stationCrew ? sim.stationCrew(v, m.station) : null, R = c && c.ride, B = c && c._rideB;
    if (R && B) { az -= B.L * R.phv / back; el -= R.sv / back; }
    const tr = c && c.training != null ? Math.max(0, Math.min(1, c.training)) : 0.5;
    SW.tau = AB.lag.untrained + (AB.lag.trained - AB.lag.untrained) * tr;
    SW.az = az * SW.tau; SW.el = el * SW.tau; SW.w = sqrt(az * az + el * el);
    return SW;
  };

  /* A vehicle in a fight, for the men riding in it: it sees the enemy, or its guns have fired in the last five seconds
     (EST). Its passengers hold their rifles ready over the side; out of it they ride with them between their knees. */
  AB.ready = function (sim     , v     )          {
    return !!((v.seen && v.seen.length) || sim.time - (v.mountFiredAt ?? -99) < 5 || sim.time - (v.shotAt ?? -99) < 5);
  };

  /* For the drawing and the first person: the ride as it is at the moment drawn, between the step before and this one
     (k, the tween's share of the way: draw-tween.js alpha), into out: [th, ph, al, be, s] (rad, rad, rad, rad, m). */
  /* (Alive aboard) his rifle's place off his hold at the moment drawn (between the battle's steps, k of the way): [forward,
     right, up] m along his facing; null for a man with none */
  AB.heldAt = function (c     , k        , out           )                  {
    const R = c && c.ride;
    if (!R || !R.pw) return null;
    const o = out || [0, 0, 0], q = k >= 1 ? 1 : k <= 0 ? 0 : k, p = R.pw;
    o[0] = p[0] + (R.wf - p[0]) * q; o[1] = p[1] + (R.wr - p[1]) * q; o[2] = p[2] + (R.wu - p[2]) * q;
    return o;
  };
  AB.drawn = function (c     , k        , out           )                  {
    const R = c && c.ride;
    if (!R) return null;
    const o = out || [0, 0, 0, 0, 0], p = R.p, q = k >= 1 ? 1 : k <= 0 ? 0 : k;
    o[0] = p[0] + (R.th - p[0]) * q - (R.ref || 0); o[1] = p[1] + (R.ph - p[1]) * q; o[2] = p[2] + (R.al - p[2]) * q;
    o[3] = p[3] + (R.be - p[3]) * q; o[4] = p[4] + (R.s - p[4]) * q;
    return o;
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'aboard',
    reads: ['vehicles.pose', 'vehicles.crew'], writes: ['vehicles.crew.ride'],
    phase: 'end', after: ['chassis'],
    when: (sim     ) => AB.on && !!(S.chassisModel && S.chassisModel.on) && !!(sim.vehicles && sim.vehicles.length),
    run(sim     , dt        ) { sim.stepAboard(dt); },
  });
})(typeof window !== 'undefined' ? window : globalThis);

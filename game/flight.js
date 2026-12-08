/* GENERATED from src/flight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* flight.ts (In hot 7.12): the attack aircraft flown by the forces on them, and their rounds flown by theirs.

   Until now an aircraft over the battle was a point that turned at its type's set rate, climbed at a set rate, and was
   drawn nose down whenever it gathered speed. Here the armed helicopters and the ground-attack jets are masses that
   forces act on, and everything they do comes out of those forces:

     A HELICOPTER   its rotor's thrust, along the rotor's axis, which is the airframe's up: to go forward the pilot
                    tilts it forward, to turn he banks it, to climb he pulls more thrust; the drag of the airframe
                    through the air; its weight. The thrust a rotor gives is what its engines can turn it with: the
                    power to push the air down (momentum theory's induced power, which falls as the aircraft gathers
                    speed and the rotor meets fresh air), to drag the blades round (the profile power), and to push
                    the airframe through the air and up (the thrust's own work). So its top speed, its climb and its
                    hover come out of its power; a heavier aircraft has less in hand; one with an engine gone flies on
                    but cannot hover; a hard turn costs height or speed.
     A JET          its wing's lift, square to its path, in the plane of its bank; its drag, the share of it that is
                    lift's price (induced) and the rest; its engines' thrust; its weight. The pilot rolls the lift where
                    he wants to go and pulls; the turn is the lift's share across the path, limited by the airframe's
                    g and by the wing stalling, and a hard pull costs speed. A dive gains it.
     THE PILOT      flies them with his hands, never by moving the aircraft: what he wants (a way to go, a height to
                    hold, a sight to put on a target) becomes an attitude and a collective or a pull, and the airframe
                    answers in its own time, at its own rates. A better pilot asks for less, sooner, and is steadier.
     THE ROUNDS     a gun's round, a rocket and a bomb fly by the battle's own rule (ballistics.js: gravity, and drag
                    as dv/dt = -k v^2), a rocket's motor by ordnance.js's, from where the weapon is and as it points,
                    with the aircraft's own velocity in them. `flight` here flies one forward to where it would land,
                    which is all a fire-control computer does; the sights (runs.ts) ask it.

   Every figure is an estimate (EST) unless a source is named; types' masses, powers, discs, wings and speeds are
   published figures, rounded. The power is the classical momentum-theory estimate (Glauert's induced velocity,
   Bailey's profile term with the 4.65 mu^2 advance-ratio correction), as helicopter performance is first worked out
   in every textbook; it puts the Ka-52's hover at 2.4 MW and its least power at 1.3 MW near 45 m/s.

   Read and written only through the aircraft it is given (h.fm, p.fm); nothing here runs unless runs.ts (In hot) asks,
   so with S.airAttackModel off every battle is fought as before. Deterministic: the battle's own maths kit for every
   transcendental (CinderDMath), sqrt and hypot from Math, and each aircraft's tremor from its own small hash, never the
   battle's dice. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const DM = root.CinderDMath;
  const clamp                                              = CS.clamp;
  const TAU = Math.PI * 2, G = 9.81, DEG = Math.PI / 180;
  const wrap = (a        ) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
                                     

  /* ---- the air ---------------------------------------------------------------------------------------------------- */

  /* The air a body flies through is the battle's one air (air.ts airOf, The air aloft 7.38): the standard day at the
     battle's datum and offset, or in a battle placed on the atlas the sky's own column over it at its hour. `sim` null
     (a sight's table, a launcher's graduation: what a man or a maker believes) is the standard day with the datum at sea
     level. Until 7.38 this file kept an air of its own: 1.225 kg/m^3 at the datum, falling with a scale height of
     8,500 m, and a speed of sound of 340 m/s. Against the standard that air was 2 % thin at 1 km, 8 % at 5 km and 9 % at
     10 km, and it knew nothing of a place's height or its day. It is kept only for S.oneAirModel off (OLD). The figures
     quoted at sea level below (a rotor's hover, a jet's thrust and its stall) are at the standard's 1.225. */
  const OLD = (z        )         => 1.225 * DM.exp(-clamp(z, -500, 12000) / 8500);
  const AS      = { h: 0, H: 0, T: 0, p: 0, rho: 0, a: 0, sigma: 0 };
  /* the battle's air at z over the datum at battle time t (CinderAir's state, a shared scratch), or null with the one air off */
  function airState(sim     , z        , t         )      {
    const A = root.CinderAir;
    if (!A || !A.airOf || !A.ONE || A.ONE.on === false) return null;
    return sim ? A.airOf(sim, z, AS, t) : A.at(z, 0, AS);
  }
  /* Density at height z over the datum (kg/m^3), of a battle's air when `sim` is given. */
  function rho(z        , sim      )         { const a = airState(sim || null, z); return a ? a.rho : OLD(z); }
  /* The ground under a point, kept on the map: an aircraft outside it flies over the ground at the map's edge. */
  function ground(sim     , x        , y        )         {
    /* (the bed under water: a helicopter's height is kept over it, and the rotor model meets the water itself, as a
       ditching: rotors.ts rotorGround. On deck 7.48 tried the water's surface here and the river drop met the water
       twice; a carrier's jets meet the sea in deck.ts) */
    return sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0;
  }

  /* ---- the airframe's axes ----------------------------------------------------------------------------------------- */

  /* Forward, right and up from a heading, a pitch (nose up positive) and a bank (right wing down positive), in the
     battle's frame (x east, y south, z up): the eye's own (gl-world.js povMatrix), so that a camera put on the aircraft
     looks where it points and a round leaves where the drawing shows the gun. */
  function axes(yaw        , pitch        , roll        )                          {
    const cp = DM.cos(pitch), sp = DM.sin(pitch), cy = DM.cos(yaw), sy = DM.sin(yaw), cr = DM.cos(roll), sr = DM.sin(roll);
    const F     = [cy * cp, sy * cp, sp], R0     = [-sy, cy, 0], U0     = [-sp * cy, -sp * sy, cp];
    const R     = [R0[0] * cr - U0[0] * sr, R0[1] * cr - U0[1] * sr, R0[2] * cr - U0[2] * sr];
    const U     = [U0[0] * cr + R0[0] * sr, U0[1] * cr + R0[1] * sr, U0[2] * cr + R0[2] * sr];
    return { F, R, U };
  }
  /* A point in the airframe's own frame (x forward, y right, z up from its datum) into the battle's. */
  function toWorld(o                                     , A                         , l    )     {
    return [o.x + A.F[0] * l[0] + A.R[0] * l[1] + A.U[0] * l[2], o.y + A.F[1] * l[0] + A.R[1] * l[1] + A.U[1] * l[2], o.z + A.F[2] * l[0] + A.R[2] * l[1] + A.U[2] * l[2]];
  }

  /* ---- a tremor of its own ------------------------------------------------------------------------------------------ */

  /* Each aircraft's hands and air shake by a small generator of its own (xorshift32, seeded from the battle's seed and the
     aircraft's id): deterministic, the same in the page and the proofs, and drawing none of the battle's dice, so the
     flying of one aircraft never moves what the rest of the battle rolls. */
  function seedOf(sim     , id        )         {
    let h = (0x811c9dc5 ^ ((sim.operationSeed | 0) * 2654435761)) >>> 0;
    for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619) >>> 0;
    return h || 1;
  }
  function rand(F                 )         {
    let x = F.rng;
    x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
    F.rng = x || 1;
    return (x >>> 0) / 4294967296;
  }
  /* A slow random wander, as a hand's or a gust's: first-order filtered noise of about unit size, time constant tau (s). */
  function wander(F                 , prev        , dt        , tau        )         {
    const k = Math.min(1, dt / tau);
    return prev + (((rand(F) + rand(F) + rand(F)) - 1.5) * 2 * Math.sqrt(2 / k) - prev) * k;
  }

  /* ==== THE HELICOPTER ============================================================================================== */

                       
                                                                                                                   
                                                                                                      
                                                                           
                                                                                                                       
                                                                                      
                               
                                                                                                                    
                                                   
                                                                                                                  
                                                                                                                         
                  
                   
                                                                                              
                                     
   
  /* (The conversion 7.196) A wing flown through the air it meets: its chord and its span between the nacelles (m: the
     wing's own box in its type, rotors.ts v22 parts), Oswald's factor for its span (EST), the most it lifts before it
     stalls (EST), the angle of its zero lift above the fuselage's datum (rad, negative: it lifts with the fuselage level;
     its incidence and its camber together, EST), its section's drag at no lift (EST), its drag broadside to the air (a
     flat plate's, 2.0 for one whose ends are closed: Hoerner), and the drag area its two nacelles add standing up in the
     air over what they add lying along it (m^2, below). */
                                                                                                                            
  /* How fast its nacelles turn (rad/s, EST), and the fastest it flies with them up (m/s): where, carrying its weight on
     its discs, its retreating blades come to their stall (TiltSpec below, corridorOf) */
                                                  
  /* Each type's figures: mass (kg, at its usual weight for the work), rotor radius (m), blades (both rotors of a coaxial),
     chord (m), rotor rpm; the induced power's factor over the ideal (1.15 for a single rotor, EST 1.25 for a coaxial
     pair working in each other's wash); the tail rotor's share on top (EST 9 %); the engines' power (W, take-off rating);
     the airframe's drag as an area of flat plate (m^2, EST); the attitudes the crew flies to (bank, nose down and up,
     rad) and the load it pulls to (g, EST); how the airframe answers the controls (the attitude's time constant and the
     rate's lag, s, EST) and its rates (pitch, roll, yaw, rad/s, EST); its never-exceed speed (m/s); and the most it is
     flown out of balance, the slip at 30 m/s (rad, EST: the fin turns the nose back into the air).
     (Touchdown 7.120) Its legs, taken together as one under it, on the battle's own law for a wheel on its leg (wings.ts
     oleo): each type's sized as the battle's other legs are, the Spitfire's and the Stork's, their dampers four tenths of
     critical, with the spring that takes the sink its gear is rated to (rotor-pilot.ts gear, the design limit) within
     their travel while two thirds of its weight is on its rotor (the allowance FAR 27.473 makes for a rotorcraft's
     landing, as applied here: EST). At its usual weight it stands mg/k into their stroke: the H-60's 6 cm, the Mi-8's 9,
     the Ka-52's 7. Their travel EST: the H-60's 0.30 m, the Mi-8's and the Ka-52's 0.25. The H-60's legs are the DAP's
     and the rescue H-60's too, sized at the DAP's 9,980 kg, the heaviest that stands on them. */
  const H60_LEGS = { travel: .3, k: 1.57e6, c: 1.0e5 };
  const ROTOR                            = {
    /* Ka-52: 10,400 kg normal take-off, two coaxial three-bladed rotors of 14.5 m at 255 rpm, two VK-2500s of 1,790 kW at
       take-off; never exceed 300 km/h (Kamov) */
    ka52: { mass: 10400, R: 7.25, blades: 6, chord: .55, rpm: 255, kInd: 1.25, tail: 1, power: 3580e3, f: 3.0,
      bank: 60 * DEG, pitchDn: 30 * DEG, pitchUp: 25 * DEG, nMax: 3, tau: .3, lag: .12, rateP: .7, rateR: 1.4, rateY: 1.1, vne: 83, slip: .35,
      legs: { travel: .25, k: 1.37e6, c: 9.55e4 } },
    /* MH-60M DAP: about 10,000 kg armed (EST), a four-bladed rotor of 16.4 m at 258 rpm, two T700-GE-701Ds of 1,490 kW;
       the stub wings and their stores make it draggier than a transport (EST 3.4 m^2); never exceed 180 kn */
    dap: { mass: 9980, R: 8.18, blades: 4, chord: .53, rpm: 258, kInd: 1.15, tail: 1.09, power: 2980e3, f: 3.4,
      bank: 60 * DEG, pitchDn: 30 * DEG, pitchUp: 25 * DEG, nMax: 3, tau: .32, lag: .12, rateP: .65, rateR: 1.3, rateY: 1, vne: 80, slip: .3,
      legs: H60_LEGS },
    /* the transports, for when they too are flown by their forces: the H-60 with a chalk aboard, the Mi-8MT with its.
       (Tankers aloft) The H-60's T700s burn some 0.31 kg for each kWh at their shaft at cruise power (some 0.5 lb an
       hour for each shaft horsepower, the band commonly quoted for them: EST) and hold 0.88 of their take-off rating
       without limit of time (EST, the band of the T700's maximum continuous against its ten-minute rating); the planner
       reads them for the probed rescue H-60, which flies on these forces */
    h60: { mass: 9400, R: 8.18, blades: 4, chord: .53, rpm: 258, kInd: 1.15, tail: 1.09, power: 2820e3, f: 2.6,
      bank: 45 * DEG, pitchDn: 20 * DEG, pitchUp: 20 * DEG, nMax: 2.5, tau: .38, lag: .14, rateP: .5, rateR: 1, rateY: .9, vne: 82, slip: .3,
      sfc: 0.31 / 3.6e6, mcp: 0.88, legs: H60_LEGS },
    mi8: { mass: 11100, R: 10.65, blades: 5, chord: .52, rpm: 192, kInd: 1.15, tail: 1.1, power: 2794e3, f: 4.2,
      bank: 40 * DEG, pitchDn: 18 * DEG, pitchUp: 18 * DEG, nMax: 2.3, tau: .45, lag: .16, rateP: .4, rateR: .8, rateY: .7, vne: 70, slip: .3,
      legs: { travel: .25, k: 1.19e6, c: 9.18e4 } },
  };
  /* (Tankers aloft) the probed rescue H-60 (rotors.ts hh60): the H-60's rotor, engines and hands, with the drag of the
     stub wings that carry its two external tanks and of its probe on top of the transport's (EST 3.3 m^2 against 2.6:
     the DAP's stub wings and stores take it to 3.4); no battle flies one */
  ROTOR.hh60 = { ...ROTOR.h60, f: 3.3 };
  /* (One fleet 7.194) The tilt-rotor (rotors.ts v22), flown with its nacelles up: two discs of 5.8 m side by side, each
     three blades of 0.64 m at 412 rpm, so its disc area is the two discs' together (211 m^2: at 21,500 kg some 1,000 N
     on each square metre, 2.3 times the H-60's 440, and a wash of 20 m/s to the H-60's 13); taken as one disc of 5.8 m
     it would need two fifths more induced power to hover (sqrt 2); two AE 1107Cs of 4,590 kW at take-off; no tail
     rotor (the two proprotors turn against each other, and it yaws by tilting them each way). Its drag with its nacelles
     standing up in the air EST 5 m^2; its attitudes, rates and load EST, gentler than the H-60's (a 21 t aircraft flown
     inside a corridor), its never-exceed with the nacelles up EST 110 kt. Its legs sized as the H-60's for its weight
     (the same 6 cm at rest, four tenths of critical).
     (The conversion 7.196) Its nacelles tilt, from up (the hover) to forward (an aeroplane), and its wing lifts. The
     wing is its type's box, 2.45 m by 13.2 m between the nacelles (32.3 m^2, aspect ratio 5.4: the MV-22B's published
     wing is 35.5 m^2); its lift slope by lifting-line theory, 2 pi A / (A + 2), 4.6 a radian; Oswald's 0.8, its most lift
     1.3 (a thick wing, flaperons up), its zero lift 5 degrees below the fuselage's datum, its section's drag 0.010, all
     EST. Its two nacelles, each 1.8 m along its flight and 1.1 m across, 2.35 m long (river-fx.ts draws them so):
     standing up in the air each shows 2.6 m^2 to it at a drag of 0.6 (an oval's across its flow, EST), lying along it
     1.6 m^2 at 0.15 (a blunt nose with its intake, EST), so up they cost 2.64 m^2 of drag area more than forward. The
     rest of it (the hull, the tail, the hubs) is the 5 m^2 of 7.194 less its wing's own 0.32, now flown as a wing:
     4.68 up, 2.04 forward. Its nacelles turn at 8 degrees a second (EST). With them up it flies no faster than 57 m/s
     (7.194's never-exceed, EST: about 110 kt): there its discs carry its weight with their blades as heavily loaded as
     a rotor's are (C_T / sigma 0.12, against the H-60's 0.08), and moving edgewise the retreating blade meets the air
     slower and slower and comes to its stall. That is the edge of its corridor: the blades' loading each tilt and
     speed asks, against what they take at the share of its speed across its discs (corridorOf). Its never-exceed
     with them forward EST 150 m/s (290 kt). */
  ROTOR.v22 = { mass: 21500, R: 5.8, blades: 3, chord: .64, rpm: 412, discs: 2, kInd: 1.15, tail: 1, power: 9180e3, f: 4.68,
    bank: 30 * DEG, pitchDn: 15 * DEG, pitchUp: 15 * DEG, nMax: 2, tau: .5, lag: .18, rateP: .35, rateR: .6, rateY: .5, vne: 150, slip: .25,
    legs: { travel: .3, k: 3.59e6, c: 2.22e5 },
    wing: { c: 2.45, b: 13.2, e: .8, clMax: 1.3, a0: -5 * DEG, cd0: .01, cd90: 2, fNac: 2.64 },
    tilt: { rate: 8 * DEG, vUp: 57 } };
  const CD0_BLADE = .011, ETA = .95;
  /* The blades: their section's lift slope (per rad, EST: a helicopter aerofoil), the flattest pitch the collective gives
     (rad, EST), and the most the blades lift before they stall, as the thrust coefficient over the solidity (EST).
     (The rotor's own speed 7.204) Their mass for each square metre of blade (kg, EST: an H-60's blade, 0.53 m by 8.18 m,
     is about 113 kg), the radius it turns at as a share of the blade's (its radius of gyration, EST: a blade's tip weights
     and root fittings put its mass outboard of a plain rod's 0.577), and what turns with the blades over and above them,
     the hub and the gears (EST): an H-60's rotor turns with 13,400 kg m^2, 4.9 MJ at its rated speed. */
  const BLADE = { a: 5.7, flat: 1 * DEG, stall: .14, kg: 26, gyr: .62, turning: 1.15 };
  /* derived once a type: disc area, solidity, tip speed, the hover profile power, and the blade pitch at three quarters
     of the radius that holds the type's own weight in a hover in the standard sea-level air (the collective's middle).
     (The rotor's own speed 7.204) Its rated turn (rad/s) and its rotor's turning inertia (kg m^2): each blade of the
     battle's blade area at BLADE.kg a square metre turning at BLADE.gyr of its radius, every blade the type turns (both
     rotors of a coaxial pair, both of a tilt-rotor's proprotors), and the hub and gears with them (BLADE.turning). */
  const DERIVED = new Map                                                                                                          ();
  function derived(S           ) {
    let d = DERIVED.get(S);
    if (!d) {
      /* (One fleet 7.194: the discs together; each disc's solidity its own blades over its own circle) */
      const A = (S.discs || 1) * Math.PI * S.R * S.R, sigma = S.blades * S.chord / (Math.PI * S.R), OR = S.rpm / 60 * TAU * S.R;
      const CT = S.mass * G / (1.225 * A * OR * OR), lam = Math.sqrt(S.kInd * CT / 2);
      const mb = BLADE.kg * S.chord * S.R, IR = S.blades * (S.discs || 1) * mb * (BLADE.gyr * S.R) ** 2 * BLADE.turning;
      d = { A, sigma, OR, P0: sigma * CD0_BLADE / 8 * 1.225 * A * OR * OR * OR, thetaH: 6 * CT / (sigma * BLADE.a) + 1.5 * lam, Om0: S.rpm / 60 * TAU, IR };
      DERIVED.set(S, d);
    }
    return d;
  }
  /* The collective (0 to 1) as the blades' pitch: the flat pitch at the bottom, the hover pitch at the middle. */
  function pitchOf(S           , col        )         { const D = derived(S); return BLADE.flat + col * 2 * (D.thetaH - BLADE.flat); }
  /* The thrust (N) a rotor gives at blade pitch theta (rad) with its axis U, moving at v (m/s) in air of density r: the
     blade-element thrust, C_T = (sigma a / 2) (theta (1/3 + mu^2/2) - lambda / 2), with the inflow through the disc,
     lambda, from the momentum theory (Glauert: the induced part kInd C_T / (2 sqrt(mu^2 + lambda^2))), solved together by
     Newton's method. The inflow is the air coming down through the disc: the rotor's own wash, and the aircraft's own
     climb along its axis. So climbing, the blades meet the air at a smaller angle and lift less, and sinking, more: a
     collective held still settles to a steady climb or sink, as a helicopter does under a man's hand (the heave damping;
     with the thrust set straight from the collective it would go up or down faster and faster). Never more than the
     blades lift before they stall. */
  /* (Flown in) Near the ground the wash cannot get away downward as freely as in open air, and the rotor needs less
     induced velocity, so less power, for the same thrust. Cheeseman and Bennett (1955), by the method of images: at the
     same thrust the induced velocity is k_G = 1 - (R / 4z)^2 of what it is clear of the ground, z the hub's height over
     the ground or the water; with speed the wake is swept back off the ground and the effect fades as 1 / (1 + (V/v_i)^2).
     Below z = 0.4 R (a helicopter's hub on its wheels is at 0.4-0.45 R) the image method overstates it, and it is held
     there. An H-60's in the hover, on its wheels: k_G 0.63; a metre up, 0.78; at 10 m 0.98; at 30 m 0.996. `z`
     undefined: clear of the ground, as every caller before Flown in. */
  const GE = { zMin: .4 };
  function groundFactor(R        , z        , V        , vi        )         {
    if (!(z === z) || !(R > 0)) return 1;
    const q = R / (4 * Math.max(z, GE.zMin * R));
    return 1 - q * q / (1 + (vi > .1 ? V * V / (vi * vi) : 100));
  }
  /* (The rotor's own speed 7.204) `om`, the share of its rated speed the rotor turns at (1 unless given): the blades meet
     the air at Omega R om, so at one pitch the thrust goes nearly as om^2, and the most they lift before they stall
     with it */
  function bladeThrust(S           , theta        , U    , v    , r        , zr         , om         )         {
    const D = derived(S), sa = D.sigma * BLADE.a, OR = D.OR * (om != null ? Math.max(.05, om) : 1);
    const vax = U[0] * v[0] + U[1] * v[1] + U[2] * v[2];
    const ix = v[0] - vax * U[0], iy = v[1] - vax * U[1], iz = v[2] - vax * U[2];
    const mu = Math.hypot(ix, iy, iz) / OR, lc = vax / OR, mu2 = mu * mu;
    const cT = (lam        ) => sa / 2 * (theta * (1 / 3 + mu2 / 2) - lam / 2);
    const lam0 = Math.sqrt(Math.max(1e-6, S.kInd * Math.max(1e-4, cT(0)) / 2));
    /* (Flown in: the ground's share of the induced inflow, by the hover's inflow at this pitch and the speed along the
       ground; 1 with no height given) */
    const kG = zr == null ? 1 : groundFactor(S.R, zr, Math.hypot(v[0], v[1]), lam0 * OR);
    /* Newton on f(lambda) = lambda - lc - kG kInd C_T(lambda) / (2 sqrt(mu^2 + lambda^2)), from the hover's inflow */
    let lam = lc + lam0;
    for (let i = 0; i < 8; i++) {
      const s = Math.sqrt(mu2 + lam * lam) || 1e-6, c = cT(lam);
      const f = lam - lc - kG * S.kInd * c / (2 * s);
      const df = 1 - kG * S.kInd * ((-sa / 4) / (2 * s) - c * lam / (2 * s * s * s));
      const step = f / df;
      lam -= clamp(step, -.05, .05);
      if (Math.abs(step) < 1e-7) break;
    }
    const CT = clamp(cT(lam), -BLADE.stall * D.sigma, BLADE.stall * D.sigma);
    return CT * r * D.A * OR * OR;
  }

  /* The shaft power (W) a rotor of this type needs to give thrust T (N) along its axis U at velocity v (m/s), in air of
     density r. Induced: the thrust is the air's mass flow through the disc times the speed it is given, which makes the
     hover's wash v_h = sqrt(T / 2 rho A), and in forward flight (Glauert) v_i^4 + V^2 v_i^2 = v_h^4; the power is k T v_i.
     Profile: the blades' own drag, P0 (1 + 4.65 mu^2), mu = V / Omega R. And the thrust's own work on the airframe,
     T U . v: in steady flight that is the drag's power and the climb's, the parasite and climb terms of the textbook
     sum; in a descent it is negative, the air helping to turn the rotor (never more than the induced power: the
     estimate stops short of autorotation, which rotors.ts flies on its own). */
  /* (The conversion 7.196) The induced velocity at the disc for thrust T (m/s): Glauert's, v_i^4 + V^2 v_i^2 = v_h^4,
     as the power below has always taken it. Read by the power and by the wash the wing meets. */
  function inducedOf(S           , T        , v    , r        )         {
    const D = derived(S), V2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
    const vh2 = Math.max(0, T) / (2 * r * D.A);
    return Math.sqrt(Math.max(0, (-V2 + Math.sqrt(V2 * V2 + 4 * vh2 * vh2)) / 2));
  }
  /* (The conversion 7.196) The profile power's rise with speed is the edgewise flow's: 4.65 mu^2 for the share of the air
     across the disc (the advancing blade meets more of it than the retreating loses), and only lambda^2 for the share
     along its axis, which every blade meets alike (a blade section at r meets sqrt((Omega r)^2 + V^2), and its drag's
     torque summed over the blade is P0 (1 + lambda^2)). Until now every m/s counted as edgewise: true enough for a
     helicopter, whose disc meets its own speed nearly edge on (at 50 m/s nose down 7 degrees, 0.3 % of its profile
     power), but a proprotor flying as a propeller meets all of it along its axis, and at 120 m/s 4.65 mu^2 made its
     profile power 2.1 times its hover's instead of 1.2. */
  /* (The rotor's own speed 7.204) At `om` of its rated speed the blades' own drag takes P0 om^3 (their drag goes as the
     square of the speed they meet the air at, their power as its cube), and the edgewise share goes by the slower tip.
     `free`: the rotor's whole account, the air's help in a descent counted in full: what turns the rotor or slows it
     (spinStep). Without, the engines' estimate as before. */
  function powerFor(S           , T        , U    , v    , r        , zr         , om         , free          )         {
    const D = derived(S), V2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], o = om != null ? Math.max(.05, om) : 1;
    const vi = inducedOf(S, T, v, r);
    /* (Flown in: in ground effect the same thrust for less induced velocity) */
    const Pi = S.kInd * T * vi * (zr == null ? 1 : groundFactor(S.R, zr, Math.hypot(v[0], v[1]), vi));
    const va = U[0] * v[0] + U[1] * v[1] + U[2] * v[2], OR2 = D.OR * D.OR * o * o;
    const Pp = D.P0 * o * o * o * (r / 1.225) * (1 + 4.65 * Math.max(0, V2 - va * va) / OR2 + va * va / OR2);
    const work = T * va;
    return ((Pi + Pp) * S.tail + (free ? work : Math.max(-Pi * .8, work))) / ETA;
  }
  /* The most thrust (N, no more than `want`) the engines' power turns the rotor to give: the power rises with the thrust,
     so halve the step until it is found (twelve halvings: a few newtons). */
  function thrustFor(S           , want        , U    , v    , r        , avail        , zr         , om         )         {
    if (want <= 0) return 0;
    if (powerFor(S, want, U, v, r, zr, om) <= avail) return want;
    let lo = 0, hi = want;
    for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (powerFor(S, mid, U, v, r, zr, om) <= avail) lo = mid; else hi = mid; }
    return lo;
  }

  /* ---- (The rotor's own speed 7.204) ------------------------------------------------------------------------------------

     Until now the rotor turned at its rated speed whatever happened: losing power took thrust away at once, as though
     the pilot always lowered his collective in the same instant, and an aircraft with both engines gone fell by a rule
     (rotors.ts rotorFall). Here the rotor is a flywheel with its own speed:

       I Omega dOmega/dt = eta (P_engines - P_rotor)

     I its blades' turning inertia (derived: an H-60's 10,100 kg m^2), Omega its turn (rad/s), eta the gearbox's
     efficiency, P_rotor the power the rotor takes at this thrust, speed and turn (powerFor, `free`: in a descent the air
     coming up through the disc gives some of it back, and fast enough it gives all of it: autorotation). The engines
     give what holds the rotor at its rated speed (their governor brings it back in RS.gov s), never more than they have
     and never less than nothing. So with the engines gone and the collective where it was, the rotor slows in a second
     or two and with it the thrust (nearly as om^2); lowered, the air turns it again.

     Who is let spend it: a hand on a collective that may ask more than the engines give (cmd.spend: the drills for a
     lost engine, rotor-pilot.ts, and a man's own hands, rotorDirect). A crew flying its route never asks more than its
     engines give (thrustFor, as before): its rotor stays at its speed, and everything it did before it does the same.
     S.rotorSpeedModel.on false: every rotor at its rated speed, as before. Every figure EST unless it names its source. */
  const RS      = CS.Simulation.rotorSpeedModel || (CS.Simulation.rotorSpeedModel = {});
  if (RS.on === undefined) RS.on = true;
  {
    const L = CS.Simulation.livingSwitches || (CS.Simulation.livingSwitches = []);
    if (!L.includes('rotorSpeedModel')) L.push('rotorSpeedModel');
  }
  /* the governor's time back to speed (s), and the slowest and the fastest the rotor is let turn (share of its rated:
     below, the flywheel's sum stops meaning anything; above, EST the transient overspeed a rotor is rated to, past
     which its blades and hub are damaged: the strength of a rotor is a later piece) */
  Object.assign(RS, { gov: .5, least: .05, most: 1.2 });
  /* One step of the rotor's speed, with thrust T along U at v through the air: sets F.om, the engines' power F.P and the
     rotor's own need F.Pr (W). `free` false: the crew's rotor held at its speed, F.P the engines' estimate as before. */
  function spinStep(S           , F            , T        , U    , v    , r        , zr                    , dt        , free         )       {
    const om = F.om > 0 ? F.om : 1;
    if (!free || RS.on !== true) {
      F.om = om + (1 - om) * Math.min(1, dt / RS.gov);
      F.P = powerFor(S, T, U, v, r, zr, F.om); F.Pr = F.P;
      return;
    }
    const D = derived(S), E = D.IR * D.Om0 * D.Om0, need = powerFor(S, T, U, v, r, zr, om, true);
    const Pe = clamp(need + E * om * (1 - om) / (RS.gov * ETA), 0, F.Pav);
    F.om = clamp(om + ETA * (Pe - need) / (E * om) * dt, RS.least, RS.most);
    F.P = Pe; F.Pr = need;
  }
  /* (One air, 7.38) The power its engines have to give in air of density r (W): the type's take-off rating times the
     share of its engines still turning (h.power), while the air lets them make it. A gas turbine at its temperature limit
     gives about as much shaft power as the mass of air it swallows, so its power goes as the air's density (EST: the
     first estimate for a turboshaft); a helicopter's engines are flat rated, built to make more than their gearbox may
     take and held to the rating, so they keep it until the air is thin or hot enough that their own limit falls below
     it. FLAT: their thermodynamic power at sea level on a standard day over the rating (EST 1.25), so the rating holds to
     a density of 0.8 of sea level's (2.3 km on a standard day, 1.6 km on a day 20 K hot) and falls with the air above.
     Until 7.38 the rating held at every height, and a loaded H-60 hovered clear of the ground at 8.5 km; with
     S.oneAirModel off, as before. */
  const FLAT = 1.25;
  function powerAvail(S           , h     , r        )         {
    const A = root.CinderAir, k = A && A.ONE && A.ONE.on !== false ? Math.min(1, FLAT * r / 1.225) : 1;
    /* (The torque 7.207: a drill may close the throttles, h.throttle) */
    return S.power * (h.power ?? 1) * (h.throttle ?? 1) * k;
  }

  /* ==== THE TILT-ROTOR (The conversion 7.196) ======================================================================== */

  /* A tilt-rotor is a helicopter whose rotors' axis can be turned forward, and an aeroplane whose wing lifts it once it
     is fast enough. Nothing new is needed to fly it but the direction its thrust points and the wing:

       THE THRUST    along its discs' axis, n = sin(b) U + cos(b) F, b the nacelles' angle from forward (90 degrees up,
                     the hover; 0, an aeroplane), U and F the airframe's up and forward. Its size and its power are the
                     rotor's own, as every helicopter's (bladeThrust, powerFor), with n where U was.
       THE WING      lifts and drags by the air it meets, at its own angle to that air: L = q S C_L, D = q S C_D,
                     q = rho u^2 / 2; C_L = a alpha (lifting-line, a = 2 pi A / (A + 2)) up to its stall, then a flat
                     plate's, C_N = C_D90 sin(alpha); C_D = C_D0 + C_L^2 / (pi A e) attached, C_D0 + C_N sin(alpha)
                     beyond.
       ITS WASH      Under each disc the wing sits in the proprotor's own wash. By momentum theory the wash leaving a
                     disc at v_i is kappa v_i a distance z behind it, kappa = 1 + z / sqrt(z^2 + R^2) (the ideal
                     wake's, 2 far behind), its tube narrowed to R / sqrt(kappa). So where the wing is in it, the air
                     it meets is the air going by plus that wash, -v - kappa v_i n. In the hover that air comes straight
                     down onto the wing's flat top: the wing's drag there IS the download, the wing pushing back on
                     the wash, out of the same sum as its lift and nothing added for it. Flying, the air across the
                     disc sweeps its wash back off the wing, by z V_edge / (V_axial + kappa v_i) at the wing; as far as
                     the wash's own radius and it misses the wing altogether. With the nacelles forward the wash runs
                     along the wing's chord and blows it.
       THE CORRIDOR  The speeds it can be flown at, nacelle by nacelle, worked out from all that (corridorOf): too slow,
                     and with its nacelles forward the thrust that holds it up pushes it faster than its drag allows
                     unless its nose comes up further than it flies, or its wing stalls; too fast with them up, its
                     its retreating blades stall edgewise (TiltSpec.vUp, corridorOf), or it has not the power.

     Every figure EST unless a source is named. */
                                                             
  const GEO = new WeakMap                     ();
  /* From its type (rotors.ts): how far each hub stands from its nacelle's pivot (the wing is at the pivot, so this is
     how far behind its disc the wing is, at any tilt), how far out from the middle, and the pivot's height. */
  function tiltGeo(T     )                 {
    if (!T) return null;
    let g = GEO.get(T);
    if (g === undefined) {
      const N = T.nacelle;
      g = N && T.hubs ? { arm: T.rotorZ[0] - N.pivot[1], hubY: Math.abs(T.hubs[0][1]), pz: N.pivot[1] } : null;
      GEO.set(T, g);
    }
    return g;
  }
  const isTilt = (S           )          => !!(S.tilt && S.wing);
  /* its discs' axis in the battle's frame, at nacelle angle b (rad from forward) */
  function discAxis(A                  , b        )     {
    const s = DM.sin(b), c = DM.cos(b);
    return [s * A.U[0] + c * A.F[0], s * A.U[1] + c * A.F[1], s * A.U[2] + c * A.F[2]];
  }
  /* its drag area at nacelle angle b (m^2): the nacelles' cross-flow, cos^2 b of their difference, comes off as they go
     forward (a slender body across a flow at angle b meets the share sin^2 b of its dynamic pressure square to it) */
  const fOf = (S           , b        )         => S.f - (S.wing ? S.wing.fNac * DM.cos(b) * DM.cos(b) : 0);
  /* the wing's section, at angle a from its zero lift (rad): [C_L, C_D] */
  const CO = [0, 0];
  function wingCoef(W          , a        )           {
    const AR = W.b / W.c, CLa = TAU * AR / (AR + 2), kI = 1 / (Math.PI * AR * W.e), as = W.clMax / CLa, BL = 8 * DEG;
    const aa = Math.abs(a), sg = a < 0 ? -1 : 1;
    if (aa <= as) { const cl = CLa * a; CO[0] = cl; CO[1] = W.cd0 + kI * cl * cl; return CO; }
    const sn = DM.sin(a), cn = W.cd90 * sn, pl = cn * DM.cos(a), pd = W.cd0 + cn * sn;
    /* (past its stall the attached flow gives way to the plate's over 8 degrees, EST) */
    if (aa < as + BL) {
      const t = (aa - as) / BL, l0 = sg * W.clMax, d0 = W.cd0 + kI * W.clMax * W.clMax;
      CO[0] = l0 + t * (pl - l0); CO[1] = d0 + t * (pd - d0); return CO;
    }
    CO[0] = pl; CO[1] = pd; return CO;
  }
  /* the stall's angle from zero lift (rad) */
  const stallOf = (W          )         => { const AR = W.b / W.c; return W.clMax / (TAU * AR / (AR + 2)); };
  /* What the last wing worked out found, for whoever measures it: the share of the wing in the wash, the wash's speed
     there (m/s), the angle of the wing's free air from its zero lift (rad), and its force along the airframe's up and
     forward (N), the part of it in the wash on its own. */
  const WK = { cover: 0, Swk: 0, wash: 0, alpha: 0, up: 0, fwd: 0, washUp: 0 };
  /* One part of the wing, of area `area`, meeting the air u (m/s, the air's velocity past it), added to out (N). Only
     the air in its own plane (a slip across it does not lift it). */
  function section(W          , A                  , u    , area        , r        , out    )         {
    const uf = u[0] * A.F[0] + u[1] * A.F[1] + u[2] * A.F[2], uu = u[0] * A.U[0] + u[1] * A.U[1] + u[2] * A.U[2], us = Math.hypot(uf, uu);
    const a = wrap(DM.atan2(uu, -uf) - W.a0);
    if (!(us > .05) || !(area > 0)) return a;
    const q = .5 * r * us * us * area, C = wingCoef(W, a), L = q * C[0] / us, D = q * C[1] / us;
    /* lift square to the air in its plane, (uu F - uf U) / |u|; drag along it, (uf F + uu U) / |u| */
    for (let i = 0; i < 3; i++) out[i] += L * (uu * A.F[i] - uf * A.U[i]) + D * (uf * A.F[i] + uu * A.U[i]);
    return a;
  }
  /* The wing's whole force (N, the battle's frame) on an airframe with axes A moving at v through the air (m/s), its
     discs' axis n, the wash leaving them at vi (m/s), in air of density r. */
  const WW     = [0, 0, 0];
  function wingForce(S           , g         , A                         , v    , n    , vi        , r        , out    )     {
    const W = S.wing            ;
    out[0] = 0; out[1] = 0; out[2] = 0;
    const kap = 1 + g.arm / Math.hypot(g.arm, S.R), rw = S.R / Math.sqrt(kap);
    /* the air along the axis through the disc (going the wash's way) and across it */
    const va = v[0] * n[0] + v[1] * n[1] + v[2] * n[2], ve = Math.hypot(v[0] - va * n[0], v[1] - va * n[1], v[2] - va * n[2]);
    const through = va + kap * vi;
    const cover = through > .1 ? clamp(1 - g.arm * ve / through / rw, 0, 1) : 0;
    /* each disc's wash tube covers the wing from its hub in to rw, as far as the wing goes out (to the nacelle) */
    const Swk = 2 * W.c * clamp(rw - (g.hubY - W.b / 2), 0, W.b / 2) * cover, Sw = W.c * W.b;
    WK.alpha = section(W, A, [-v[0], -v[1], -v[2]], Sw - Swk, r, out);
    const f0 = out[0], f1 = out[1], f2 = out[2];
    if (Swk > 0) section(W, A, [-v[0] - kap * vi * n[0], -v[1] - kap * vi * n[1], -v[2] - kap * vi * n[2]], Swk, r, out);
    WK.cover = cover; WK.Swk = Swk; WK.wash = kap * vi;
    WK.up = out[0] * A.U[0] + out[1] * A.U[1] + out[2] * A.U[2]; WK.fwd = out[0] * A.F[0] + out[1] * A.F[1] + out[2] * A.F[2];
    WK.washUp = (out[0] - f0) * A.U[0] + (out[1] - f1) * A.U[1] + (out[2] - f2) * A.U[2];
    return out;
  }
  /* The attitude that points its thrust and its wing together where the force it needs is (N, the battle's frame: its
     mass times what its pilot wants, its weight and its body's drag taken back): the bank that leans that force's
     share across its heading, then the pitch at which what the wing does not give lies along the discs' axis, found by
     halving between the most nose down and the most nose up it is flown at (twelve halvings: a twentieth of a degree).
     Nose up, its wing meets the air at more of an angle and lifts more, and its discs' axis turns back: so the share
     left for the thrust turns forward in the airframe's frame as its axis turns back, and they meet once. Kept in TR:
     the pitch, the bank, the thrust along the axis (N, negative when its discs would have to pull it back), and whether
     they met inside its limits. */
  const TR = { th: 0, ph: 0, T: 0, ok: false };
  const RQ     = [0, 0, 0];
  function tiltTrim(S           , g         , Fq    , yaw        , b        , v    , vi        , r        )            {
    const cy = DM.cos(yaw), sy = DM.sin(yaw);
    const Ff = Fq[0] * cy + Fq[1] * sy, Fr = -Fq[0] * sy + Fq[1] * cy;
    /* (the share of its force along its nose leans with it only as far as its thrust is up: none of it as an aeroplane) */
    const ph = clamp(DM.atan2(Fr, Math.hypot(Fq[2], Ff * DM.sin(b))), -S.bank, S.bank);
    const res = (th        )         => {
      const A = axes(yaw, th, ph), n = discAxis(A, b);
      wingForce(S, g, A, v, n, vi, r, WW);
      RQ[0] = Fq[0] - WW[0]; RQ[1] = Fq[1] - WW[1]; RQ[2] = Fq[2] - WW[2];
      TR.T = RQ[0] * n[0] + RQ[1] * n[1] + RQ[2] * n[2];
      return wrap(DM.atan2(RQ[0] * A.U[0] + RQ[1] * A.U[1] + RQ[2] * A.U[2], RQ[0] * A.F[0] + RQ[1] * A.F[1] + RQ[2] * A.F[2]) - b);
    };
    let lo = -S.pitchDn, hi = S.pitchUp, th        , ok = true;
    if (res(lo) <= 0) { th = lo; ok = false; }
    else if (res(hi) >= 0) { th = hi; ok = false; }
    else {
      for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (res(mid) > 0) lo = mid; else hi = mid; }
      th = (lo + hi) / 2;
    }
    res(th);
    TR.th = th; TR.ph = ph; TR.ok = ok && TR.T >= 0;
    return TR;
  }
  /* The thrust (N) its crew ask of its discs along their axis n as the airframe stands now (axes A): what the force
     wanted (Fq) leaves once its wing, as it flies now, has given its share; negative where the wing gives more than
     wanted along n. */
  function demand(S           , g         , Fq    , A                         , n    , v    , vi        , r        )         {
    wingForce(S, g, A, v, n, vi, r, WW);
    return (Fq[0] - WW[0]) * n[0] + (Fq[1] - WW[1]) * n[1] + (Fq[2] - WW[2]) * n[2];
  }
  /* the nacelles up, to within half a degree: its thrust lever a collective */
  const NAC_UP = 89.5 * DEG;
  /* Level flight at airspeed V with the nacelles at b, at its working mass in sea-level air, wanting an acceleration ax
     along its way (m/s^2, negative to slow): what tiltTrim finds, with the power it takes (W), the angle its wing's free
     air meets it at (rad from zero lift) and the download's share of its thrust. The wash it leaves its own (two passes:
     the wash from the thrust found the first time). */
  const LV = { th: 0, T: 0, P: 0, ok: false, alpha: 0, down: 0, cover: 0, wing: 0 };
  function trimLevel(S           , g         , b        , V        , ax        )            {
    const r = 1.225, m = S.mass, v     = [V, 0, 0], dq = .5 * r * fOf(S, b) * V;
    const Fq     = [m * ax + dq * V, 0, m * G];
    let vi = inducedOf(S, m * G, v, r);
    for (let k = 0; k < 2; k++) { tiltTrim(S, g, Fq, 0, b, v, vi, r); vi = inducedOf(S, Math.max(0, TR.T), v, r); }
    const A = axes(0, TR.th, 0), n = discAxis(A, b);
    LV.th = TR.th; LV.T = TR.T; LV.ok = TR.ok; LV.P = powerFor(S, Math.max(0, TR.T), n, v, r);
    wingForce(S, g, A, v, n, vi, r, WW);
    LV.alpha = WK.alpha; LV.cover = WK.cover; LV.down = TR.T > 0 ? -WK.washUp / TR.T : 0; LV.wing = WK.up;
    return LV;
  }
  /* The blades' loading, C_T / sigma, its discs give a thrust T (N) at (both discs, in air of density r) */
  const loadOf = (S           , T        , r        )         => { const D = derived(S); return T / (r * D.A * D.OR * D.OR * D.sigma); };
  /* The edge of what the blades take moving edgewise. Hovering, a blade comes to its stall at the mean lift its section
     gives, C_T / sigma = BLADE.stall. Edgewise at mu = V_edge / Omega R the retreating blade meets the air at Omega r -
     V_edge, the advancing at Omega r + V_edge, and the rotor kept level in roll asks the retreating side for the same
     lift on less air: so the loading at which it stalls falls with mu. How fast is the type's (its blades' twist, its
     hub): taken here as a straight fall (the shape of McHugh's measured boundary over the speeds a rotor flies at),
     C_T / sigma <= BLADE.stall - k mu, its k from the one speed its crew fly it to with its nacelles up (TiltSpec.vUp:
     its loading there, level at its weight, is the edge). Tilted, only the air across its discs counts, and its wing
     takes weight off them: both widen it. */
                                                                                                                                 
  const CORR = new Map                     ();
  /* the air across a disc of axis n at level flight V along the airframe's nose, pitched th (m/s) */
  const edgeOf = (V        , b        , th        )         => Math.abs(V * DM.sin(b + th));
  /* The conversion corridor: for each nacelle angle, every 5 degrees from forward to up, the least and the most airspeed
     it holds level flight at (m/s), at its working mass in sea-level air: inside its pitch, its power at its rating,
     its blades' loading short of their stall edgewise, and its never-exceed. And for each m/s along the crew's own way
     through it (convertAt), the most it slows at there (m/s^2: its thrust down to nothing along its way, its drag and
     its wing doing the rest). Worked out once a type, from the airframe as flight.ts flies it. */
  function corridorOf(S           , T     )                  {
    let c = CORR.get(S);
    if (c) return c;
    const g = tiltGeo(T);
    if (!isTilt(S) || !g) return null;
    const D = derived(S), step = 5 * DEG, n = 19, lo           = [], hi           = [];
    /* the edge's fall, from its loading level at vUp with its nacelles up */
    const up = (S.tilt            ).vUp, Lu = trimLevel(S, g, Math.PI / 2, up, 0);
    const k = (BLADE.stall - loadOf(S, Lu.T, 1.225)) / (edgeOf(up, Math.PI / 2, Lu.th) / D.OR);
    const top = Math.ceil(S.vne);
    for (let i = 0; i < n; i++) {
      const b = i * step;
      let l = NaN, h = NaN;
      for (let V = 0; V <= top; V++) {
        const L = trimLevel(S, g, b, V, 0);
        const ok = L.ok && L.P <= S.power && loadOf(S, L.T, 1.225) <= BLADE.stall - k * edgeOf(V, b, L.th) / D.OR + 1e-9;
        if (ok) { if (!(l === l)) l = V; h = V; } else if (l === l) break;
      }
      lo.push(l); hi.push(h);
    }
    /* the lift its crew ask of the wing: its stall's, less the margin they keep over its stall's speed (EST 1.2, as an
       aeroplane is flown a margin over its stall: 1.2 on the speed is 1.44 on the lift) */
    c = { step, lo, hi, dec: [], vmax: 0, k, up, cl: (S.wing            ).clMax / (MARGIN * MARGIN) };
    CORR.set(S, c);
    let vmax = 0;
    for (let i = 0; i < n; i++) if (hi[i] === hi[i]) vmax = Math.max(vmax, hi[i]);
    c.vmax = vmax;
    /* the most it slows at along the crew's way (halving on the slowing that still leaves its thrust forward and its
       nose inside its pitch) */
    for (let V = 0; V <= Math.ceil(vmax); V++) {
      const b = convertAt(S, c, V);
      let a0 = 0, a1 = 4;
      for (let j = 0; j < 14; j++) { const am = (a0 + a1) / 2; if (trimLevel(S, g, b, V, -am).ok) a0 = am; else a1 = am; }
      c.dec.push(a0);
    }
    return c;
  }
  /* The crew's way through the corridor (rad from forward), at airspeed V (m/s): they put on the wing as much of the
     weight as it carries with their margin over its stall (w, the share: q S C_L,crew / W), pitch the fuselage up to the
     wing's working angle for the share it carries, and point the thrust to carry the rest and to meet the drag:
     tan(b + th) = W (1 - w) / D. Hovering, w = 0 and D = 0: up. Fast enough that the wing takes it all: forward. Kept
     inside the corridor's edges. */
  const MARGIN = 1.2;
  function convertAt(S           , c          , V        )         {
    const W = S.wing            , m = S.mass, q = .5 * 1.225 * V * V, AR = W.b / W.c, CLa = TAU * AR / (AR + 2), kI = 1 / (Math.PI * AR * W.e);
    const w = Math.min(1, q * W.c * W.b * c.cl / (m * G)), th = w * (c.cl / CLa + W.a0);
    let b = Math.PI / 2;
    for (let j = 0; j < 3; j++) {
      const Dr = q * (fOf(S, b) + W.c * W.b * (W.cd0 + kI * c.cl * c.cl * w * w));
      b = clamp(DM.atan2(m * G * (1 - w), Dr) - th, 0, Math.PI / 2);
    }
    /* inside the corridor: no further forward than its least speed allows, nor further up than its most */
    const n = c.lo.length, at = (A          , x        ) => { const i = clamp(Math.floor(x / c.step), 0, n - 2), t = clamp(x / c.step - i, 0, 1); return A[i] + (A[i + 1] - A[i]) * t; };
    for (let j = 0; j < 24 && b < Math.PI / 2; j++) { const L = at(c.lo, b); if (L === L && L <= V) break; b = Math.min(Math.PI / 2, b + DEG); }
    for (let j = 0; j < 24 && b > 0; j++) { const H = at(c.hi, b); if (H === H && H >= V) break; b = Math.max(0, b - DEG); }
    return b;
  }
  /* The speed (m/s) from which it stops in the distance d (m), slowing at each speed by what it can there along the
     crew's way (Corridor.dec) but never harder than `cap` (m/s^2, the slowing its crew plans: rotor-pilot.ts decelOf).
     A helicopter's is sqrt(2 a d); here the slowing changes with the speed, so the distance is summed, d(V) = sum of
     v dv / a(v), and read back. `share`: the part of what it can that its crew count on (EST 0.8: the airframe only
     slows as fast as its nacelles turn). */
  function stopSpeed(c          , d        , cap        , share = .8)         {
    let s = 0;
    for (let V = 1; V < c.dec.length; V++) {
      const a = Math.max(.05, Math.min(cap, share * (c.dec[V] + c.dec[V - 1]) / 2));
      const ds = (V - .5) / a;
      if (s + ds >= d) return V - 1 + (d - s) / ds;
      s += ds;
    }
    return c.dec.length - 1;
  }
  /* The least nacelle angle whose discs clear the ground by a metre (rad), standing hh (m) over it: the lowest blade is
     the hub's height less R cos(b), and the hub swings up about the pivot as the nacelle comes up. Up when it cannot. */
  function groundClear(S           , T     , hh        )         {
    const g = tiltGeo(T);
    if (!g) return Math.PI / 2;
    const floor = -(T.gearH || 0) - Math.max(0, hh) + 1;
    for (let d = 0; d <= 90; d++) { const b = d * DEG; if (g.pz + g.arm * DM.sin(b) - S.R * DM.cos(b) >= floor) return b; }
    return Math.PI / 2;
  }

                        
                                                                                    
                                                                         
                                                                                                  
                                                                                 
                                                                                                                                                  
                                                                                                                             
                    
                                                                                                                  
                               
                                                                                                                         
                                                                                                                        
                                                      
                                                                               
                                                                                                                          
                                                                                                                   
                                                                                              
                                                                                                                          
                                                                                                          
                                                   
                                                                                                                               
               
   
  /* Its state, made from the aircraft as the battle had it (where, how high, its heading and speed): the first time it
     is flown by its forces, and again whenever anything else has moved it (a landing, a lift, a fall: rotors.ts's own
     flying, which writes the aircraft straight). */
  function rotorState(sim     , h     )             {
    let F             = h.fm;
    if (!F || F.owner !== h) {
      const c = DM.cos(h.angle || 0), s = DM.sin(h.angle || 0), sp = h.speed || 0;
      F = h.fm = { owner: h, x: h.x, y: h.y, z: ground(sim, h.x, h.y) + (h.h || 0), vx: c * sp, vy: s * sp, vz: h.vz || 0,
        yaw: h.angle || 0, th: h.pitch || 0, ph: h.roll || 0, p: 0, q: 0, r: 0, T: 0, P: 0, Pav: 0, n: 1, rng: seedOf(sim, h.id),
        wq: 0, wp: 0, wr: 0, xW: NaN, yW: NaN, hW: NaN, aW: NaN, sW: NaN, stroke: 0, gN: 0, rolled: 0,
        nac: NaN, wing: 0, down: 0, cover: 0, alpha: 0, a1: 0, b1: 0, ca: 0, cb: 0, Mx: 0, My: 0, Mz: 0, om: 1, Pr: 0, ti: 0, tr: 0, pe: NaN };
      return F;
    }
    if (h.x !== F.xW || h.y !== F.yW) { F.x = h.x; F.y = h.y; }
    if (h.h !== F.hW) F.z = ground(sim, F.x, F.y) + h.h;
    if (h.angle !== F.aW || h.speed !== F.sW) {
      const c = DM.cos(h.angle), s = DM.sin(h.angle);
      F.vx = c * h.speed; F.vy = s * h.speed; F.yaw = h.angle;
    }
    return F;
  }

  /* ---- (Rigid rotors) the airframe turned by moments ------------------------------------------------------------------

     Until now a helicopter's attitude followed what its pilot wished it at a set rate: nothing pushed it there, so a
     gust on one side or a push on its tail could move it but never turn it. Here the airframe is a rigid body turned by
     the moments on it (Euler's equations, with the product of inertia Ixz as wings.ts turns its bodies), and the pilot's
     hands are on the cyclic and the pedals, not on the attitude.

       THE DISC     The cyclic tilts the rotor's disc from the shaft. The tilt follows it late by the flapping's own time,
                    tau_f = 16 / (gamma Omega) (gamma the blades' Lock number, about 7; Omega the rotor's turn, rad/s:
                    0.085 s for an H-60), and it lags the airframe's own turning, which is the rotor's damping. A tilted
                    disc turns the airframe by M = (K_beta + T h) beta: its hinges' offset stiffness and its thrust over
                    the centre of gravity (h the hub's height over it), beta the tilt. An H-60: some 7 kN m a degree of
                    tilt, against 52,200 kg m^2 in pitch and 8,560 in roll (GenHel's UH-60A, Howlett 1981).
       THE HANDS    The pilot flies the attitude he wants (as before: the one that points the thrust where his velocity
                    needs it) through a loop on his cyclic, the tilt asked for Kp (wanted - attitude) - Kd rate, its gains
                    the ones that close it at his own pace (the type's tau: omega = 1 / tau, damped 0.8), behind his hand's
                    lag; and his pedals on the yaw the same way, within what the tail rotor can push (EST half the
                    engines' torque).
       THE TAIL     The stabiliser and the fin are each flown through the air where they are (their angle of attack
                    from the airframe's own velocity, its turning and the air there): a lift curve's slope to a stall
                    (C_L 1.1), at their arms behind the centre of gravity.
       A GUST       The air through the disc is read at four points at 0.7 R. A difference from side to side or fore and
                    aft changes the blades' angle of attack on that side, d alpha = dw / (0.75 Omega R), and the blades
                    flap to it as to a cyclic the swashplate has not turned in phase: the flap is greatest a quarter
                    turn later round the rotor's way (a spinning blade's precession). So on an H-60, its rotor turning
                    anticlockwise seen from above, rising air under its right side tips the disc back and lifts the
                    nose; on a Mi-8, turning the other way, it drops it; a coaxial pair's two turns cancel.
       A PUSH       A force at a point of it (h.loads: the sandbox's hand, a rope) moves it and turns it by r x F.
     A TILT-ROTOR pitches by its discs' cyclic and rolls by their difference in thrust with its nacelles up, and by its
     elevator and flaperons as they come down, each by the air's dynamic pressure on it; its discs' thrust tips fore and aft
     only as far as its nacelles are up. S.rigidRotorModel.on false: the attitude follows the wish as before. Every figure
     EST unless it names its source. */
  const Sim = CS.Simulation, RIGID      = Sim.rigidRotorModel || (Sim.rigidRotorModel = {});
  if (RIGID.on === undefined) RIGID.on = true;
  /* (a tilt-rotor is turned by moments with its nacelles up, from 60 degrees: in aeroplane mode it wants its tailplane's
     incidence and its pilot's trim, the next piece; until then its attitude there follows its crew's wish as before) */
  if (RIGID.nacUp === undefined) RIGID.nacUp = 60 * DEG;
  /* (RIGID.tilt: the tilt-rotor turned by moments too. Off: its first tries never brought the V-22 down on the beach,
     flown in nacelles-forward at 118 m/s its tailplane at no incidence pitched it into the sea; it wants its tailplane's
     incidence, its pilot's trim and its own landing checked first) */
  if (RIGID.tilt === undefined) RIGID.tilt = false;
  /* (The torque 7.207) the engines' torque on the rotor felt by the body the other way round, and the tail rotor that
     holds it, by its own blades (off: the pedals' net moment within half the engines' torque, as 7.200-7.205) */
  if (RIGID.torque === undefined) RIGID.torque = true;
  /* (The rotor's own speed 7.204) his trim's pace, as a share of his attitude loop's (EST) */
  if (RIGID.trim === undefined) RIGID.trim = .25;
  /* (and the rate past which he is manoeuvring, not trimming: rad/s, EST) */
  if (RIGID.trimRate === undefined) RIGID.trimRate = 10 * DEG;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('rigidRotorModel')) L.push('rigidRotorModel');
  }
                                                                                                                       
  /* each type's own: inertia [Ixx, Iyy, Izz, Ixz] (kg m^2), the hub's height over the centre of gravity (m), the hinges'
     stiffness K_beta (N m/rad), the Lock number; the stabiliser [x (m, forward of the centre), area (m^2), lift slope
     (/rad)], the fin [x, height over the centre (m), area, slope]; the disc's most tilt from the cyclic (rad). The H-60's
     inertia is GenHel's; its stabilator 4.2 m^2 and fin 3 m^2 (EST from its three-view); the others scaled from it by
     their mass and rotor (EST) where not given. */
  const RIGIDFIG                                    = RIGID.types = {
    h60: { I: [8560, 52200, 45670, 2260], hH: 1.8, Kb: 2.5e5, gamma: 7, stab: [-8.8, 4.2, 3.5], fin: [-9.2, 1.2, 3.0, 3.0] },
    /* (The remodel 7.237) the stabiliser and the pylon where the hull now has them (rotors.ts mi8): 10.2 m and 11.9 m behind
       the centre, where they were 9.5 and 11.0 */
    mi8: { hH: 2.0, stab: [-10.2, 2.0, 3.5], fin: [-11.9, 1.5, 3.5, 3.0] },
    /* (The Ka-52, rebuilt 7.257) the stabiliser and the fin where its hull now has them (rotors.ts ka52): 5.5 m and 8.1 m behind
       the centre, the fin's middle 1.35 m over it, where they were 6.5 and 7.0 and 1.0 (their areas as they were, EST) */
    ka52: { hH: 2.2, Kb: 4e5, stab: [-5.5, 3.0, 3.5], fin: [-8.1, 1.35, 4.0, 3.0] },
    /* (The V-22, rebuilt 7.261) the stabiliser and the fins where its hull now has them (rotors.ts v22, river-fx.ts): their middles
       9.35 m and 9.45 m behind the centre, where they were 8.0 and 8.5 (their areas as they were, EST) */
    v22: { I: [75000, 105000, 165000, 0], hH: 2.0, stab: [-9.35, 8.0, 3.5], fin: [-9.45, 1.5, 8.0, 3.0] },
  };
  const RIG = new Map                  ();
  function rigidOf(S           , kind        )           {
    let R = RIG.get(kind);
    if (R) return R;
    const b = RIGIDFIG[kind] || {}, k = (S.mass / 9400) * (S.R / 8.18) * (S.R / 8.18), l = S.R / 8.18;
    const H = RIGIDFIG.h60            ;
    R = {
      I: b.I || H.I.map((v) => v * k), hH: b.hH != null ? b.hH : 0.22 * S.R, Kb: b.Kb != null ? b.Kb : (H.Kb          ) * (S.mass / 9400) * l,
      gamma: b.gamma || 7, stab: b.stab || [H.stab[0] * l, H.stab[1] * l * l, H.stab[2]], fin: b.fin || [H.fin[0] * l, H.fin[1] * l, H.fin[2] * l * l, H.fin[3]],
      cyc: b.cyc || 0.2,
    };
    RIG.set(kind, R);
    return R;
  }
  /* the battle's air at a point, without the aircraft's own wash (its rotor's own forces are that) */
  const RWV = { x: 0, y: 0, z: 0 };
  function airNear(sim     , h     , x        , y        , z        )                                      {
    const A = root.CinderAir, RW = sim.constructor.rotorWashModel;
    RWV.x = 0; RWV.y = 0; RWV.z = 0;
    if (!A || !A.wind) return RWV;
    const was = RW ? RW.except : null;
    if (RW) RW.except = h.id;
    try { A.wind(sim, x, y, z, sim.time || 0, RWV); } finally { if (RW) RW.except = was; }
    return RWV;
  }
  /* (The torque 7.207) A tail rotor's own authority (N m at the rotor's rated speed): the most its blades lift before they
     stall, (C_T / sigma)_max sigma rho A (Omega R)^2 at its arm (rotors.ts T.tail: its radius, blades, chord, rpm and where
     it is). An H-60's 12.6 kN at 9.9 m, 125 kN m, against the 91 kN m its engines turn the main rotor with at take-off
     power; a Mi-8's 158 against 120. Pushing the other way it has TAILR.back of it (EST: a tail rotor's pitch range is
     mostly the way that holds the torque). The boom swung round meets the air broadside: its drag's moment,
     1/2 rho C_D d r|r| L^4 / 4, L its length to the tail rotor, d its depth (EST). */
  const TAILR = { back: .4, cd: 1.1, depth: 1 };
  const TAILM = new WeakMap             ();
  function tailAuthority(T     )         {
    if (!T || !T.tail) return 0;
    let M = TAILM.get(T);
    if (M == null) {
      const t = T.tail, c = t.chord || .25, sig = t.blades * c / (Math.PI * t.r), A = Math.PI * t.r * t.r, OR = t.rpm / 60 * TAU * t.r;
      M = BLADE.stall * sig * 1.225 * A * OR * OR * Math.abs(t.x);
      TAILM.set(T, M);
    }
    return M;
  }
  /* the rotor's net turn: the sum of its rotors' hands (rotors.ts handOf: +1 clockwise seen from above, as a Mi-8's; -1
     the other way, as an H-60's), 0 for a pair turning against each other */
  function handNet(h     )         {
    const T = h.type, H = T && T.hand;
    if (!H || !H.length) return 1;
    let n = 0; for (const x of H) n += x;
    return n > 0 ? 1 : n < 0 ? -1 : 0;
  }
  /* A surface flown through its own air: [force along body x, y, z (N, z down), its point (body axes)] added to Fo and its
     moment to Mo. kind 'h' a stabiliser (lift up from its angle of attack), 'v' a fin (side force from its slip). */
  function tailForce(sim     , h     , F            , Ax                         , r0        , kind           , x        , zu        , S        , a        , Fo          , Mo          )       {
    const px = F.x + Ax.F[0] * x + Ax.U[0] * zu, py = F.y + Ax.F[1] * x + Ax.U[1] * zu, pz = F.z + Ax.F[2] * x + Ax.U[2] * zu;
    const w = airNear(sim, h, px, py, pz);
    const vx = F.vx - w.x, vy = F.vy - w.y, vz = F.vz - w.z;
    /* the air's velocity past it in the body's axes (forward, right, down), with the airframe's turning at it */
    const zd = -zu;
    let u = vx * Ax.F[0] + vy * Ax.F[1] + vz * Ax.F[2], v = vx * Ax.R[0] + vy * Ax.R[1] + vz * Ax.R[2], ww = -(vx * Ax.U[0] + vy * Ax.U[1] + vz * Ax.U[2]);
    u += F.q * zd; v += F.r * x - F.p * zd; ww += -F.q * x;
    const V2 = u * u + v * v + ww * ww;
    if (!(V2 > 0.25)) return;
    const q = 0.5 * r0 * V2 * S;
    if (kind === 'h') {
      const al = DM.atan2(ww, Math.abs(u) > 0.1 ? Math.abs(u) : 0.1), CL = clamp(a * al, -1.1, 1.1), fz = -q * CL;
      Fo[2] += fz; Mo[0] += 0 * fz; Mo[1] += zd * 0 - x * fz; Mo[2] += 0;
    } else {
      const be = DM.atan2(v, Math.abs(u) > 0.1 ? Math.abs(u) : 0.1), CY = clamp(-a * be, -1.1, 1.1), fy = q * CY;
      Fo[1] += fy; Mo[0] += -zd * fy; Mo[2] += x * fy;
    }
  }
  /* The rigid step: the airframe's attitude and rates over dt from the moments on it; thW, phW, yawW what the pilot
     wants. Fx is a force from its tail surfaces and pushes, in the battle's axes, for Newton's step after (N). */
  function rigidTurn(sim     , h     , S           , F            , thW        , phW        , yawW        , m        , r0        , dt        , Fx          )       {
    const R = rigidOf(S, h.kind), Ixx = R.I[0], Iyy = R.I[1], Izz = R.I[2], Ixz = R.I[3];
    /* (The rotor's own speed 7.204: the flapping's time and the gust's blade speed by the speed it turns at) */
    const spin = sim.rotorSpin ? sim.rotorSpin(h) : 1, Om = S.rpm * Math.PI / 30 * Math.max(.2, spin), tf = 16 / (R.gamma * Om);
    const Tn = F.T > 0 ? F.T : m * G * spin * spin;
    /* (a tilt-rotor: with its nacelles up it pitches by its discs' cyclic and rolls by their difference in thrust at
       their hubs' span; as they come down its elevator and flaperons take over, by the air's dynamic pressure on them:
       the elevator's q S a tau l (tau 0.5, EST), the flaperons' q S (span / 2) (EST)) */
    const hub = h.type && h.type.hubs && h.type.hubs.length > 1 ? Math.abs(h.type.hubs[1][1]) : 0;
    const tilt = isTilt(S), sn = tilt ? DM.sin((F.nac          ) >= 0 ? F.nac           : Math.PI / 2) : 1;
    let qd = 0;
    if (tilt) { const wa = airNear(sim, h, F.x, F.y, F.z); qd = 0.5 * r0 * ((F.vx - wa.x) ** 2 + (F.vy - wa.y) ** 2 + (F.vz - wa.z) ** 2); }
    const Kh = Math.max(1, R.Kb * spin * spin + Tn * R.hH), Sw = S.wing ? S.wing.c * S.wing.b : 0;
    const K = tilt ? Math.max(1, Kh * sn + qd * R.stab[1] * R.stab[2] * 0.5 * Math.abs(R.stab[0])) : Kh;
    const Kr = tilt ? Math.max(1, 0.25 * Tn * hub * sn + qd * Sw * 0.5 * (S.wing ? S.wing.b / 2 : 0)) : hub > 0 ? Math.max(K, 0.25 * Tn * hub) : K;
    const z = 0.8, wP = 1 / S.tau, wR = 1.5 / S.tau, wY = 1 / (1.3 * S.tau);
    /* his cyclic: the tilt that closes his attitude at his pace, behind his hand's lag.
       (The rotor's own speed 7.204) And his trim: where a steady moment holds the nose off what he wants (the tail in a
       steep descent's air, a flare's, a load), the cyclic's mean eased toward what holds it, at RIGID.trim of his loop's
       pace (EST); a loop of his gain alone stood off by gain over moment. */
    const kP = wP * wP * Iyy / K, kR = wR * wR * Ixx / Kr, eP = wrap(thW - F.th), eR = wrap(phW - F.ph);
    /* (a trim for a steady offset, not a manoeuvre: eased off while the nose is moving fast) */
    F.ti = clamp((F.ti || 0) + RIGID.trim * wP * kP * eP * Math.max(0, 1 - Math.abs(F.q) / RIGID.trimRate) * dt, -0.75 * R.cyc, 0.75 * R.cyc);
    F.tr = clamp((F.tr || 0) + RIGID.trim * wR * kR * eR * Math.max(0, 1 - Math.abs(F.p) / RIGID.trimRate) * dt, -0.5 * R.cyc, 0.5 * R.cyc);
    /* (The rotor's own speed 7.204) the loop as the rate he wants toward that attitude, never more than his crew's own
       (the type's rateP, rateR: what the airframe answered at before it was turned by moments), and the cyclic on the
       rate: kP e - c q = c (kP e / c - q). A gust or a push may still turn it faster; his hands do not. */
    const cP = Math.max(.05, 2 * z * wP * Iyy / K - tf), cR = Math.max(.05, 2 * z * wR * Ixx / Kr - tf);
    const qW = clamp(kP * eP / cP, -S.rateP, S.rateP), pW = clamp(kR * eR / cR, -S.rateR, S.rateR);
    const a1c = clamp(F.ti + cP * (qW - F.q), -R.cyc, R.cyc);
    const b1c = clamp(F.tr + cR * (pW - F.p), -0.75 * R.cyc, 0.75 * R.cyc);
    const kl = Math.min(1, dt / S.lag);
    F.ca = (F.ca || 0) + (a1c - (F.ca || 0)) * kl; F.cb = (F.cb || 0) + (b1c - (F.cb || 0)) * kl;
    /* the air through its disc, side to side and fore and aft, at 0.7 R round the hub: the flap it makes, a quarter turn
       round the rotor's way */
    const Ax0 = axes(F.yaw, F.th, F.ph), hn = handNet(h);
    let a1g = 0, b1g = 0;
    if (hn !== 0 && spin > 0.2) {
      const hx = F.x + Ax0.U[0] * R.hH, hy = F.y + Ax0.U[1] * R.hH, hz = F.z + Ax0.U[2] * R.hH, d = 0.7 * S.R;
      const up = (ex        , ey        , ez        ) => { const w = airNear(sim, h, hx + ex * d, hy + ey * d, hz + ez * d); return w.x * Ax0.U[0] + w.y * Ax0.U[1] + w.z * Ax0.U[2]; };
      const wf = up(Ax0.F[0], Ax0.F[1], Ax0.F[2]), wa = up(-Ax0.F[0], -Ax0.F[1], -Ax0.F[2]), wr = up(Ax0.R[0], Ax0.R[1], Ax0.R[2]), wl = up(-Ax0.R[0], -Ax0.R[1], -Ax0.R[2]);
      const Ut = 0.75 * Om * S.R;
      /* (anticlockwise, hn -1: more lift on the right peaks over the nose a quarter turn on, the disc tipped back;
         clockwise, over the tail, tipped forward) */
      a1g = -hn * ((wr - wl) / 2) / Ut; b1g = -hn * ((wf - wa) / 2) / Ut;
    }
    /* the tail's surfaces in their own air, and what is pressed on it */
    const Fo = [0, 0, 0], Mo = [0, 0, 0];
    tailForce(sim, h, F, Ax0, r0, 'h', R.stab[0], 0, R.stab[1], R.stab[2], Fo, Mo);
    if (!h.finLost) tailForce(sim, h, F, Ax0, r0, 'v', R.fin[0], R.fin[1], R.fin[2], R.fin[3], Fo, Mo);
    const L = h.loads, t = sim.time || 0;
    if (L && L.length) for (const ld of L) {
      if (!(t >= ld.t0 && t < ld.t1)) continue;
      const fx = ld.f[0], fy = ld.f[1], fz = ld.f[2];
      /* its point in the battle's axes (ld.at: forward, right, up of the centre), r x f, into the body's axes (the battle's
         axes, x east, y south, z up, are a left-handed set: a cross product in them points the other way, so each
         component is taken with its sign turned) */
      const rx = Ax0.F[0] * ld.at[0] + Ax0.R[0] * ld.at[1] + Ax0.U[0] * ld.at[2], ry = Ax0.F[1] * ld.at[0] + Ax0.R[1] * ld.at[1] + Ax0.U[1] * ld.at[2], rz = Ax0.F[2] * ld.at[0] + Ax0.R[2] * ld.at[1] + Ax0.U[2] * ld.at[2];
      const mx = ry * fz - rz * fy, my = rz * fx - rx * fz, mz = rx * fy - ry * fx;
      Mo[0] -= mx * Ax0.F[0] + my * Ax0.F[1] + mz * Ax0.F[2];
      Mo[1] -= mx * Ax0.R[0] + my * Ax0.R[1] + mz * Ax0.R[2];
      Mo[2] += mx * Ax0.U[0] + my * Ax0.U[1] + mz * Ax0.U[2];
      Fx[0] += fx; Fx[1] += fy; Fx[2] += fz;
    }
    /* the surfaces' force into the battle's axes (body x forward, y right, z down) */
    Fx[0] += Ax0.F[0] * Fo[0] + Ax0.R[0] * Fo[1] - Ax0.U[0] * Fo[2];
    Fx[1] += Ax0.F[1] * Fo[0] + Ax0.R[1] * Fo[1] - Ax0.U[1] * Fo[2];
    Fx[2] += Ax0.F[2] * Fo[0] + Ax0.R[2] * Fo[1] - Ax0.U[2] * Fo[2];
    /* his pedals: the yaw that closes on what he wants, within the tail rotor's push.
       (The torque 7.207) With a tail rotor: the engines' torque on the main rotor, eta P / (S.tail Omega), turns the body
       the other way (the rotor anticlockwise seen from above, the nose to the right); the tail rotor gives what his pedals
       ask over it, behind his foot's lag, within its own authority at the rotor's speed squared; gone (h.tailLost), it
       gives nothing, and the torque turns it. The boom swung round meets the air broadside. */
    const Nmax = 0.5 * (F.Pav > 0 ? F.Pav : S.power) / Om;
    const TT = h.type, tq = RIGID.torque === true && !!TT && !!TT.tail && hn !== 0;
    const Nq = tq ? -hn * ETA * Math.max(0, F.P || 0) / (S.tail * Om) : 0, Mtr = tq && !h.tailLost ? tailAuthority(TT) * spin * spin : 0;
    const tLo = Math.min(hn * Mtr, -hn * TAILR.back * Mtr), tHi = Math.max(hn * Mtr, -hn * TAILR.back * Mtr);
    const Lb = tq ? Math.abs(TT.tail.x) : 0, kBoom = .5 * r0 * TAILR.cd * TAILR.depth * Lb * Lb * Lb * Lb / 4;
    const n = Math.max(1, Math.ceil(dt / (0.5 * tf))), hh = dt / n, Gm = Ixx * Izz - Ixz * Ixz;
    for (let k = 0; k < n; k++) {
      F.a1 = (F.a1 || 0) + (((F.ca          ) + a1g - (F.a1 || 0)) / tf - F.q) * hh;
      F.b1 = (F.b1 || 0) + (((F.cb          ) + b1g - (F.b1 || 0)) / tf - F.p) * hh;
      const Nw = Izz * 2 * z * wY * (clamp(wY * wrap(yawW - F.yaw) / (2 * z), -S.rateY, S.rateY) - F.r);
      let Np        ;
      if (tq) {
        if (!(F.pe === F.pe)) F.pe = clamp(-Nq, tLo, tHi);
        F.pe = (F.pe          ) + (clamp(Nw - Nq, tLo, tHi) - (F.pe          )) * Math.min(1, hh / S.lag);
        if (h.tailLost) F.pe = 0;
        Np = Nq + clamp(F.pe          , tLo, tHi) - kBoom * F.r * Math.abs(F.r);
      } else Np = clamp(Nw, -Nmax, Nmax);
      let Lx = Kr * (F.b1          ) + Mo[0], My = K * (F.a1          ) + Mo[1], Nz = Np + Mo[2];
      /* Euler's equations: the moments less the body's own turning's, through the inertia (Ixz ties roll to yaw) */
      Lx -= (Izz - Iyy) * F.q * F.r - Ixz * F.p * F.q;
      My -= (Ixx - Izz) * F.p * F.r + Ixz * (F.p * F.p - F.r * F.r);
      Nz -= (Iyy - Ixx) * F.p * F.q + Ixz * F.q * F.r;
      F.p += hh * (Izz * Lx + Ixz * Nz) / Gm; F.q += hh * My / Iyy; F.r += hh * (Ixz * Lx + Ixx * Nz) / Gm;
      /* the attitude from the body's rates (its Euler angles' own rates) */
      const sp = DM.sin(F.ph), cp = DM.cos(F.ph), ct = Math.max(0.05, Math.abs(DM.cos(F.th))) * (DM.cos(F.th) < 0 ? -1 : 1), tt = DM.sin(F.th) / ct;
      F.ph += hh * (F.p + (F.q * sp + F.r * cp) * tt);
      F.th += hh * (F.q * cp - F.r * sp);
      F.yaw = wrap(F.yaw + hh * (F.q * sp + F.r * cp) / ct);
      F.Mx = Lx; F.My = My; F.Mz = Nz;
    }
  }
  /* the thrust's way: the shaft's up tipped by the disc's tilt (back, to the right) */
  function discTilt(U    , Ax                         , F            , S            )     {
    /* (a tilt-rotor's discs tip fore and aft by their cyclic only as far as its nacelles are up, and never to the side: it
       rolls by their difference in thrust) */
    const tl = !!S && isTilt(S), a = (F.a1 || 0) * (tl ? DM.sin((F.nac          ) >= 0 ? F.nac           : Math.PI / 2) : 1), b = tl ? 0 : F.b1 || 0;
    if (!a && !b) return U;
    const x = U[0] - a * Ax.F[0] + b * Ax.R[0], y = U[1] - a * Ax.F[1] + b * Ax.R[1], zz = U[2] - a * Ax.F[2] + b * Ax.R[2], l = Math.hypot(x, y, zz);
    return [x / l, y / l, zz / l];
  }

  /* What the pilot asks for: a velocity over the ground (m/s, z up), and, when he is laying a gun with the airframe, the
     heading and the pitch of its nose. Or, a man's own hands on the controls (the player's: cockpit.js), `direct`: the
     cyclic forward and back (pitch, -1 to 1, forward noses it down) and side to side (roll, -1 to 1), the pedals (-1 to 1,
     a rate of turn) and the collective (0 to 1, the rotor's pull: about a half holds a hover). The airframe answers him
     as it answers its own crew: the same attitudes and rates, the same lags, the same power. (As modern attack
     helicopters fly, the stick asks for an attitude, held by the stability augmentation, rather than moving the blades
     themselves.) */
                                                                                          
  /* (Tankers aloft) `air`, the air's own velocity where the aircraft is (m/s, the battle's frame): its drag and its rotor
     work on its velocity through the air, not over the ground (a hose's basket and the aircraft that plugs into it ride
     in the same wind and gusts); `ext`, a force on it from outside (N: the basket's push on its probe, the hose's pull).
     Neither is given in a battle, so every battle flies as before. */
  /* (Flown in) `col`, the collective where a crew's hand has put it (0 to 1): the thrust is then what that blade pitch lifts
     in the air the rotor meets, the ground under it included (bladeThrust), not what the pilot wants; his cyclic still
     points it. Given only by the pilot of rotor-pilot.ts. */
                                                                                                                                                      
                                                          
                                                                                                                            
                                              
                        
                                                                                                                         
                                                                                                                     
                                        
                                     
  /* (Flown in) What the flown model (rotor-pilot.ts, S.rotorFlownModel) adds to the one airframe: the ground under the
     disc, the wheels on the ground and a crew's hand on the collective. Read at each call, so that with the model off
     (SWITCHES_OFF=rotorFlownModel) every aircraft flies, sits and is judged as it did in 7.101. */
  const flown = ()      => { const M = CS.Simulation.rotorFlownModel; return M && M.on === true ? M : null; };
  /* the hub's height over the ground or the water under it (m): the lowest rotor's (a type that gives none, 3.4 m EST) */
  function hubOver(sim     , h     , F            )         {
    /* (The conversion 7.196: a tilt-rotor's hub swings down about its nacelle's pivot as it tilts forward) */
    const T = h.type, tg = tiltGeo(T), rz = tg && (F.nac          ) >= 0 ? tg.pz + tg.arm * DM.sin(F.nac          )
      : T && T.rotorZ ? (Array.isArray(T.rotorZ) ? T.rotorZ[0] : T.rotorZ) : 3.4;
    const x = clamp(F.x, 0, sim.map.w), y = clamp(F.y, 0, sim.map.h), wet = sim.waterDepth ? Math.max(0, sim.waterDepth(x, y) || 0) : 0;
    return F.z - ground(sim, F.x, F.y) - wet + rz;
  }
  /* The ground's own slope under it, as the airframe would sit on it: its pitch (nose up where the ground rises ahead)
     and its roll (right side down where it falls to the right), from the heights 2 m ahead, behind and to each side. */
  function slopeOf(sim     , x        , y        , yaw        )                                  {
    const c = DM.cos(yaw), s = DM.sin(yaw);
    const f = (ground(sim, x + 2 * c, y + 2 * s) - ground(sim, x - 2 * c, y - 2 * s)) / 4;
    const rr = (ground(sim, x - 2 * s, y + 2 * c) - ground(sim, x + 2 * s, y - 2 * c)) / 4;
    return { pitch: DM.atan(f), roll: DM.atan(-rr) };
  }
  /* (Flown in) On the ground it stands on its wheels, and they hold the airframe against sliding on what they carry:
     rolled along its heading with the brakes held, scrubbed across it (the jets' tyres, MU). Light on its wheels, with
     the rotor taking nearly all of it, it slides as easily as it hovers. `wow`, the share of its weight on them. The
     first step it touches, how it met the ground: the sink, the speed along the ground, the share of that across its
     nose, and how far it was tipped from the ground's own slope, kept for whoever judges the landing (rotor-pilot.ts
     touchdown, the one rule for the crews and the player's hands).
     (Touchdown 7.120) It comes down onto its legs and they take its sink over their stroke. Until now the wheels carried
     what the rotor did not, N = m g - T U_z, and the step they touched its sink went to nothing in that one step: at
     0.37 m/s, 22 m/s^2 at the battle's 1/60 s, so its riders felt 3.3 g; at the H-60's routine limit, 3 m/s, 18 g. Now a
     step it is on its legs, or comes down onto them, has its vertical stepped again from the step's start in parts of at
     most 1/240 s, as the battle's bodies on their springs are (chassis.ts): its weight, its rotor's lift and the air's
     drag held as rotorStep found them for the step (az, m/s^2), and the legs' push from their stroke each part (its type's
     legs on wings.ts oleo, the battle's law for a wheel on its leg). Its height 0 is where it stands on them at its usual
     weight, mg/k into their stroke, so its wheels meet the ground that far above it, and a sink takes more of the stroke
     and puts it below 0 until they push it back. A step in the air all the way is the flight it always was. The wheels'
     grip is on the legs' mean push over the step (their impulse over it), so a hard landing grips hard and a bounce lets
     go. z0, vz0: where it was and how it moved at the step's start. */
  /* (7.122) A body on its legs over one battle step, the helicopters' and the jets' alike: its vertical stepped again from
     the step's start in parts of at most 1/240 s, as the battle's bodies on their springs are (chassis.ts), with what
     else acts on it held for the step (az, m/s^2: its weight, and its rotor's or its wing's lift) and its legs' push from
     their stroke each part (wings.ts oleo, the battle's law for a wheel on its leg). `reach`: how far its datum stands
     above what it stands on when its wheels just touch (m). What it stands on rises from s0 to s1 over the step (m): the
     ground under it, still or sloping as it rolls, or a ship's deck as she heaves; its rate is the stroke's, less the
     body's own sink. `on`: on its legs at the step's start. Kept in LEG: where it ends and how it moves (m, m/s), the
     legs' impulse over the step (N s), and how it met what it stands on the part it first touched (its own vertical
     speed against that of the surface, m/s; NaN where it did not come down onto them this step). */
  const LEG = { z: 0, vz: 0, J: 0, vt: NaN };
  function legsStep(m        , z0        , vz0        , az        , reach        , L                                          , s0        , s1        , on         , dt        )             {
    const W = root.CinderWings;
    if (!W || !W.oleo) throw new Error('flight: legs stand on the battle\'s law for a wheel on its leg (wings.js oleo)');
    const n = Math.max(1, Math.ceil(dt * 240 - 1e-9)), hs = dt / n, sr = (s1 - s0) / dt;
    let z = z0, vz = vz0, J = 0, vt = NaN;
    for (let i = 0; i < n; i++) {
      const st = reach - (z - (s0 + sr * (i * hs)));
      let N = 0;
      if (st > 0) {
        if (!on) { on = true; vt = vz - sr; }
        N = W.oleo(st, sr - vz, L.k, L.c, L.travel);
      }
      vz += (az + N / m) * hs; z += vz * hs; J += N * hs;
    }
    LEG.z = z; LEG.vz = vz; LEG.J = J; LEG.vt = vt;
    return LEG;
  }
  function onWheels(sim     , F            , S           , m        , z0        , vz0        , az        , g1        , dt        )       {
    const L = S.legs, rest = S.mass * G / L.k;
    if (!F.landed && F.z - g1 >= rest) { F.landed = false; F.wow = 0; F.stroke = 0; F.gN = 0; return; }
    const c = DM.cos(F.yaw), s = DM.sin(F.yaw);
    /* (the ground under it is still: the stroke's rate is its sink) */
    const R = legsStep(m, z0, vz0, az, rest, L, g1, g1, !!F.landed, dt);
    if (R.vt === R.vt) {
      const sl = slopeOf(sim, F.x, F.y, F.yaw);
      /* (its roll from the ground's, which tips it over a wheel; its pitch from the ground's, nose up its tail first) */
      F.touch = { vz: Math.max(0, -R.vt), vh: Math.hypot(F.vx, F.vy), side: Math.abs(-F.vx * s + F.vy * c),
        tilt: Math.max(Math.abs(F.th - sl.pitch), Math.abs(F.ph - sl.roll)), roll: Math.abs(F.ph - sl.roll), pitch: F.th - sl.pitch, t: sim.time };
    }
    const z = R.z, J = R.J;
    F.z = z; F.vz = R.vz;
    const st = rest - (z - g1), N = J / dt, along = F.vx * c + F.vy * s, across = -F.vx * s + F.vy * c;
    const dA = MU.brake * N / m * dt, dC = MU.side * N / m * dt;
    const a2 = Math.abs(along) <= dA ? 0 : along - Math.sign(along) * dA, c2 = Math.abs(across) <= dC ? 0 : across - Math.sign(across) * dC;
    F.vx = a2 * c - c2 * s; F.vy = a2 * s + c2 * c;
    /* (Round 7.129) its wheels roll with the ground under them, along its heading, at the speed their brakes leave it */
    F.rolled = (F.rolled || 0) + a2 * dt;
    F.stroke = st > 0 ? st : 0; F.gN = N; F.wow = N / (m * G); F.landed = st > 0;
  }
  /* (Wheels 7.121) How far its legs reach below where its drawing stands them (m, along its own up): the drawing's wheels
     are where they are at its usual weight, mg/k into their stroke (its height 0), and the legs reach that less the
     stroke they have now. In the air, nothing on them, they hang the whole of it below (the H-60's 6 cm); a hard landing
     takes more stroke than that and the wheels ride up into the hull as it sinks over them. The battle's own stroke
     (onWheels), never a spring of the drawing's. An aircraft not flown on its legs (no h.fm of its own) is drawn as
     before, its wheels where they were. */
  function legReach(h     )         {
    const F = h && h.fm;
    if (!F || F.owner !== h || !(F.stroke >= 0)) return 0;
    const S = ROTOR[h.kind] || ROTOR.h60;
    return S.mass * G / S.legs.k - F.stroke;
  }
  /* (Round 7.129) How far it has rolled on its wheels (m, along its heading): each wheel has turned that over its radius.
     0 for an aircraft not flown on its legs. */
  function wheelRolled(h     )         {
    const F = h && h.fm;
    return F && F.owner === h && F.rolled === F.rolled ? F.rolled || 0 : 0;
  }
  /* (Touchdown 7.120) On its legs with nothing on them but its weight, its collective down (rotor-pilot.ts sit: landed,
     parked, its rotor run up or down): they take whatever its rotor no longer lifts and settle it over their own stroke,
     where it had been put down at rest in one step whatever was left of its sink. One set down by a mission above their
     reach is put on them at rest, as before. */
  function rotorSettle(sim     , h     , dt        )             {
    const S = ROTOR[h.kind] || ROTOR.h60, F = rotorState(sim, h), m = massOf(S, h), g1 = ground(sim, F.x, F.y);
    if (!(F.z - g1 <= S.mass * G / S.legs.k)) { F.z = g1; F.vz = 0; F.landed = true; }
    const z0 = F.z, vz0 = F.vz;
    F.vz -= G * dt; F.z += F.vz * dt;
    onWheels(sim, F, S, m, z0, vz0, -G, g1, dt);
    return F;
  }
  /* (Tankers aloft) the aircraft's own mass, where it keeps one (kg: a receiver's grows as it takes fuel); its type's
     working mass otherwise, as every battle's has */
  const massOf = (S           , h     )         => (h.mass > 0 ? h.mass : S.mass);
  /* how hard his hands answer an error in his velocity, by his skill (per s: the acceleration he asks for each m/s he
     is off); (Tankers aloft) read by a pilot who asks his hands for an acceleration, the hose's receiver closing on
     its basket */
  const handGain = (skill        )         => .45 + .3 * skill;

  /* One step of a helicopter flown by its forces. */
  function rotorStep(sim     , h     , cmd          , dt        )             {
    const S = ROTOR[h.kind] || ROTOR.h60, F = rotorState(sim, h);
    const m = massOf(S, h), r = rho(F.z, sim), skill = clamp(h.skill ?? .75, 0, 1);
    if (cmd.direct) return rotorDirect(sim, h, S, F, cmd.direct, dt, cmd);
    const wa = cmd.air, wx = wa ? wa[0] : 0, wy = wa ? wa[1] : 0, wz = wa ? wa[2] : 0, xe = cmd.ext;
    /* ---- the pilot's hands: the error in his velocity becomes an acceleration he asks of the aircraft. Fast, he turns
       before he slows: the speed along his track is held while the track swings toward where he wants to go (a pilot
       reverses with a bank, not by stopping); slow, he takes the velocity straight. */
    /* (In the seat) his right hand on the cyclic as his wounds leave it: it corrects less (h.hurtHands, inseat.ts) */
    const HH = h.hurtHands;
    const vh = Math.hypot(F.vx, F.vy), wantV = Math.hypot(cmd.vx, cmd.vy), Kv = handGain(skill) * (HH ? HH.gain : 1);
    const aLat = G * DM.tan(S.bank);
    let ax        , ay        ;
    if (vh < 8 || wantV < 8) { ax = (cmd.vx - F.vx) * Kv; ay = (cmd.vy - F.vy) * Kv; }
    else {
      const ux = F.vx / vh, uy = F.vy / vh, err = wrap(DM.atan2(cmd.vy, cmd.vx) - DM.atan2(F.vy, F.vx));
      /* the speed he holds round the turn: what he wants, a little less to tighten a reversal (past 115 degrees) */
      const along = clamp(Kv * (wantV * (Math.abs(err) > 2 ? .75 : 1) - vh), -G * .35, G * .3);
      const lat = clamp(.8 * vh * err, -aLat, aLat);
      ax = along * ux - lat * uy; ay = along * uy + lat * ux;
    }
    const ah = Math.hypot(ax, ay);
    if (ah > aLat) { ax *= aLat / ah; ay *= aLat / ah; }
    const az = clamp((cmd.vz - F.vz) * (.7 + .4 * skill), -.5 * G, .45 * G);
    /* ---- the thrust that would give it: mass times what he wants, plus the drag's push back, plus the weight */
    /* (its velocity through the air: over the ground in every battle, which gives no `air`) */
    const ux = F.vx - wx, uy = F.vy - wy, uz = F.vz - wz;
    /* (The conversion 7.196) a tilt-rotor: its nacelles where they were (or, new to its forces, where its crew fly them
       at its speed), its drag by them, and its wing */
    const g = isTilt(S) ? tiltGeo(h.type) : null, C = g ? corridorOf(S, h.type) : null;
    if (g && !((F.nac          ) >= 0)) F.nac = h.nacelle >= 0 ? h.nacelle : convertAt(S, C            , Math.hypot(ux, uy));
    const nac = g ? F.nac           : Math.PI / 2;
    const V = Math.hypot(ux, uy, uz), dq = .5 * r * (g ? fOf(S, nac) : S.f) * V;
    let Tx = m * ax + dq * ux, Ty = m * ay + dq * uy, Tz = Math.max(.2 * m * G, m * (az + G) + dq * uz);
    /* ---- what the engines give: his height first. Asked more than the engines can turn the rotor to give, he does not
       point the disc for all of it and let the height take what is left (an H-60 out of the airbase at 15 m, nose down for
       speed at full power, rolled into a 35 degree turn and a climb together and sank into the field at 6 m/s). He keeps
       the thrust that holds his height (or lets him down, if down is what he wants), and the rest he asks for, the climb
       and the speed and the turn alike, he takes a share k of: the largest the power has, found by halving (ten halvings,
       a thousandth of it). The power is reckoned along the disc as it will sit: at speed it rides some degrees ahead of the
       airframe (its flapping, a1 and b1, holding the nose against the tailplane), which he feels in the stick, and which
       puts more of the thrust into the speed and so more of the power into the thrust's own work; reckoned along the
       airframe instead, the H-60 above came out 270 kW inside her engines while they were at their limit. A drill
       spending the rotor's own speed, a gun's pitch, and a tilt-rotor's crew (its wing carries part of it, tiltTrim)
       take what they ask, as before. */
    if (!g && cmd.pitch == null && !cmd.spend) {
      const Pa = powerAvail(S, h, r), vA     = [ux, uy, uz], zp = F.zr, op = F.om > 0 ? F.om : 1;
      const A0 = axes(F.yaw, F.th, F.ph), D0 = discTilt(A0.U, A0, F, S);
      const lx = D0[0] - A0.U[0], ly = D0[1] - A0.U[1], lz = D0[2] - A0.U[2];
      const Tz0 = Math.min(Tz, m * G + dq * uz), Tz1 = Tz;
      const pw = (k        ) => {
        const X = k * Tx, Y = k * Ty, Z = Tz0 + k * (Tz1 - Tz0), M = Math.hypot(X, Y, Z);
        const ex = X / M + lx, ey = Y / M + ly, ez = Z / M + lz, l = Math.hypot(ex, ey, ez);
        return powerFor(S, M, [ex / l, ey / l, ez / l], vA, r, zp, op);
      };
      if (pw(1) > Pa) {
        let lo = 0, hi = 1;
        for (let i = 0; i < 10; i++) { const mid = (lo + hi) / 2; if (pw(mid) <= Pa) lo = mid; else hi = mid; }
        Tx *= lo; Ty *= lo; Tz = Tz0 + lo * (Tz1 - Tz0);
      }
    }
    /* ---- the attitude that points it there: the thrust's direction, read in the frame of the nose */
    const Tm = Math.hypot(Tx, Ty, Tz), cy = DM.cos(F.yaw), sy = DM.sin(F.yaw);
    const nf = (Tx * cy + Ty * sy) / Tm, nr = (-Tx * sy + Ty * cy) / Tm, nz = Tz / Tm;
    let thW = -DM.atan2(nf, nz), phW = DM.atan2(nr, Math.hypot(nf, nz));
    /* (a tilt-rotor: the pitch at which its thrust along its discs' axis and its wing give that force together) */
    const Fq     = [Tx, Ty, Tz], vA     = [ux, uy, uz];
    if (g) { const t = tiltTrim(S, g, Fq, F.yaw, nac, vA, inducedOf(S, F.T > 0 ? F.T : m * G, vA, r), r); thW = t.th; phW = t.ph; }
    if (cmd.pitch != null) thW = cmd.pitch;
    thW = clamp(thW, -S.pitchDn, Math.max(S.pitchUp, cmd.steep || 0)); phW = clamp(phW, -S.bank, S.bank);
    /* (Flown in) with its weight on its wheels the airframe sits as the ground does, whatever the cyclic asks */
    const FM = flown();
    if (FM && F.landed && (F.wow || 0) > 0) { const sl = slopeOf(sim, F.x, F.y, F.yaw), w = clamp(F.wow || 0, 0, 1); thW += (sl.pitch - thW) * w; phW += (sl.roll - phW) * w; }
    /* the nose: along the airflow when it is moving (the fin's doing), where he points it within the slip the pedals hold */
    const track = DM.atan2(uy, ux), va = Math.hypot(ux, uy);
    let yawW = cmd.yaw != null ? cmd.yaw : va > 12 ? track : F.yaw;
    /* laying a gun he flies in balance, a few degrees of slip at most: a rocket leaves its tube at about 45 m/s, and the
       aircraft's own drift across its line carries it off */
    if (va > 12) { const lim = S.slip * clamp(30 / va, .25, 1.6) * (cmd.precise ? .5 : 1); yawW = track + clamp(wrap(yawW - track), -lim, lim); }
    /* ---- his hands are not still, nor the air: a slow wander in each axis, larger the less skilled he is and the rougher
       the weather (EST: a third of a degree for the best in still air, a degree and a half for a novice in a storm) */
    const rough = ({ STORM: 2.2, RAIN: 1.4, SNOWFALL: 1.3, FOG: 1 }                          )[sim.weather] || 1;
    /* (steadier when he is laying a gun: his whole attention on the cue) */
    const shake = (.25 + (1 - skill) * .55) * rough * DEG * (cmd.precise ? .5 : 1.3) * (HH ? HH.shake : 1);
    F.wq = wander(F, F.wq, dt, .9); F.wp = wander(F, F.wp, dt, .9); F.wr = wander(F, F.wr, dt, 1.2);
    thW += F.wq * shake; phW += F.wp * shake * 1.4; yawW += F.wr * shake * .8;
    /* ---- the airframe answers: (Rigid rotors) turned by the moments on it, his hands on the cyclic and the pedals; on its
       wheels, or with the switch off, each attitude moves toward what is asked at its own rate, the rate itself a little late */
    const Fx           = [0, 0, 0], rigid = RIGID.on === true && (!isTilt(S) || RIGID.tilt === true) && !(F.landed && (F.wow || 0) > 0.05);
    if (rigid) rigidTurn(sim, h, S, F, thW, phW, yawW, m, r, dt, Fx);
    else {
      const k = Math.min(1, dt / S.lag);
      F.q += (clamp((thW - F.th) / S.tau, -S.rateP, S.rateP) - F.q) * k; F.th += F.q * dt;
      F.p += (clamp((phW - F.ph) / S.tau, -S.rateR, S.rateR) - F.p) * k; F.ph += F.p * dt;
      F.r += (clamp(wrap(yawW - F.yaw) / (S.tau * 1.3), -S.rateY, S.rateY) - F.r) * k; F.yaw = wrap(F.yaw + F.r * dt);
      F.a1 = 0; F.b1 = 0; F.ti = 0; F.tr = 0; F.pe = NaN;
    }
    /* ---- the rotor's thrust, along its axis as it now is: as much of what he wants as that axis gives (laying a gun he
       pulls whatever holds his height, and the tilt does what it does to his speed), no more than the airframe takes, and
       no more than the engines can turn the rotor to give */
    const Ax = axes(F.yaw, F.th, F.ph);
    /* (The conversion 7.196) its nacelles turned toward where its crew want them, at their own rate: along the crew's
       way through the corridor at its airspeed (convertAt), never so far forward that its blades come within a metre of
       the ground under it (groundClear); or where a pilot puts them (cmd.nac). Its thrust along its discs' axis. */
    if (g) {
      const want = cmd.nac != null ? cmd.nac : Math.max(convertAt(S, C            , Math.hypot(ux, uy)), groundClear(S, h.type, h.h || 0));
      const st = (S.tilt            ).rate * dt;
      F.nac = clamp(nac + clamp(clamp(want, 0, Math.PI / 2) - nac, -st, st), 0, Math.PI / 2); h.nacelle = F.nac;
    }
    const U = discTilt(g ? discAxis(Ax, F.nac          ) : Ax.U, Ax, F, S);
    const v     = [ux, uy, uz];
    /* (Flown in: the hub's height over what is under it, for the ground's share of the inflow) */
    const zr = FM ? (F.zr = hubOver(sim, h, F)) : undefined;
    /* (The conversion 7.196: a tilt-rotor's crew pull their thrust lever as a collective only with the nacelles up; with
       them tilted it sets the thrust, its governor turning the blades' pitch to whatever that takes, as a propeller's
       does: the share of the force wanted that its wing as it flies now does not give, along its discs' axis) */
    const hand = cmd.col != null && FM && (!g || (F.nac          ) >= NAC_UP);
    /* (The rotor's own speed 7.204: the blades' thrust at the speed the rotor turns at; a drill's hand, `spend`, takes it
       whatever the engines give, and the rotor's speed pays the difference) */
    const om = F.om > 0 ? F.om : 1, free = !!cmd.spend && hand;
    let T = hand ? Math.max(0, bladeThrust(S, pitchOf(S, clamp(cmd.col          , 0, 1)), U, v, r, zr, om))
      : g ? Math.max(0, demand(S, g, Fq, Ax, U, v, inducedOf(S, F.T > 0 ? F.T : m * G, v, r), r))
      : cmd.pitch != null ? Tz / Math.max(.35, U[2]) : Math.max(0, Tx * U[0] + Ty * U[1] + Tz * U[2]);
    T = Math.min(T, S.nMax * m * G);
    F.Pav = powerAvail(S, h, r);
    if (!free) T = thrustFor(S, T, U, v, r, F.Pav, zr, om);
    F.T = T; spinStep(S, F, T, U, v, r, zr, dt, free); F.n = T / (m * G);
    /* (its wing, in the wash this thrust leaves) */
    const Wf     = [0, 0, 0];
    if (g) { wingForce(S, g, Ax, v, U, inducedOf(S, T, v, r), r, Wf); F.wing = WK.up; F.down = WK.washUp; F.cover = WK.cover; F.alpha = WK.alpha; }
    /* ---- Newton: thrust, drag, weight; the velocity, then where that takes it */
    const z0 = F.z, vz0 = F.vz;
    F.vx += (T * U[0] + Wf[0] + Fx[0] - dq * ux) / m * dt;
    F.vy += (T * U[1] + Wf[1] + Fx[1] - dq * uy) / m * dt;
    F.vz += ((T * U[2] + Wf[2] + Fx[2] - dq * uz) / m - G) * dt;
    if (xe) { F.vx += xe[0] / m * dt; F.vy += xe[1] / m * dt; F.vz += xe[2] / m * dt; }
    F.x += F.vx * dt; F.y += F.vy * dt; F.z += F.vz * dt;
    const g1 = ground(sim, F.x, F.y);
    /* (Touchdown: on its legs, or onto them, its vertical over the step again with their push) */
    if (FM) onWheels(sim, F, S, m, z0, vz0, (T * U[2] + Wf[2] + Fx[2] - dq * uz) / m - G + (xe ? xe[2] / m : 0), g1, dt);
    else if (F.z < g1) { F.z = g1; if (F.vz < 0) F.vz = 0; }
    /* ---- the battle's own fields, as everything else reads them */
    h.x = F.x; h.y = F.y; h.h = F.z - g1; h.angle = F.yaw; h.speed = Math.hypot(F.vx, F.vy); h.vz = F.vz; h.pitch = F.th; h.roll = F.ph;
    F.xW = h.x; F.yW = h.y; F.hW = h.h; F.aW = h.angle; F.sW = h.speed;
    return F;
  }

  /* The airframe under a man's own hands: the attitude his stick asks for, the yaw rate his pedals ask for (in forward
     flight the fin turns the nose back into the air, the pedals holding a slip against it), the pull his collective sets;
     then the same airframe, power and forces as rotorStep's. */
  function rotorDirect(sim     , h     , S           , F            , d             , dt        , cmd           )             {
    const m = massOf(S, h), r = rho(F.z, sim);
    /* (Tankers aloft: the air's velocity and a force from outside, as rotorStep takes them; none in a battle) */
    const wa = cmd && cmd.air, wx = wa ? wa[0] : 0, wy = wa ? wa[1] : 0, wz = wa ? wa[2] : 0, xe = cmd && cmd.ext;
    const sp = clamp(d.pitch, -1, 1), sr = clamp(d.roll, -1, 1), pd = clamp(d.pedal, -1, 1), col = clamp(d.collective, 0, 1);
    let thW = sp > 0 ? -sp * S.pitchDn : -sp * S.pitchUp, phW = sr * S.bank;
    /* (Flown in: on its wheels it sits as the ground does, as rotorStep's) */
    const FM = flown();
    if (FM && F.landed && (F.wow || 0) > 0) { const sl = slopeOf(sim, F.x, F.y, F.yaw), w = clamp(F.wow || 0, 0, 1); thW += (sl.pitch - thW) * w; phW += (sl.roll - phW) * w; }
    const k = Math.min(1, dt / S.lag);
    const Fx           = [0, 0, 0], rigid = RIGID.on === true && (!isTilt(S) || RIGID.tilt === true) && !(F.landed && (F.wow || 0) > 0.05);
    if (!rigid) {
      F.q += (clamp((thW - F.th) / S.tau, -S.rateP, S.rateP) - F.q) * k; F.th += F.q * dt;
      F.p += (clamp((phW - F.ph) / S.tau, -S.rateR, S.rateR) - F.p) * k; F.ph += F.p * dt;
    }
    const vh = Math.hypot(F.vx - wx, F.vy - wy), track = DM.atan2(F.vy - wy, F.vx - wx);
    let rW = pd * S.rateY;
    /* (moving, the fin's pull toward the airflow, and a banked turn's own yaw: the nose follows the track, the pedals
       adding to it within the slip they can hold) */
    if (vh > 12) {
      const slip = wrap(F.yaw - track), lim = S.slip * clamp(30 / vh, .25, 1.6);
      rW = clamp(-slip * 1.5 + pd * S.rateY * .6, -S.rateY, S.rateY);
      if (Math.abs(slip) > lim) rW = clamp(-Math.sign(slip) * S.rateY, -S.rateY, S.rateY);
    }
    /* (Rigid rotors: the pedals ask for a heading their rate ahead, held through the same loop as a crew's) */
    if (rigid) rigidTurn(sim, h, S, F, thW, phW, wrap(F.yaw + rW * 1.3 * S.tau), m, r, dt, Fx);
    else { F.r += (rW - F.r) * k; F.yaw = wrap(F.yaw + F.r * dt); F.a1 = 0; F.b1 = 0; F.ti = 0; F.tr = 0; F.pe = NaN; }
    /* (The conversion 7.196: a tilt-rotor under a man's hands flies on its discs' axis and its wing as its crew's does;
       its nacelles stay where they are) */
    const tg = isTilt(S) ? tiltGeo(h.type) : null, nac = tg ? ((F.nac          ) >= 0 ? F.nac           : h.nacelle >= 0 ? h.nacelle : Math.PI / 2) : Math.PI / 2;
    if (tg) F.nac = nac;
    const Ax = axes(F.yaw, F.th, F.ph), U = discTilt(tg ? discAxis(Ax, nac) : Ax.U, Ax, F, S);
    const v     = [F.vx - wx, F.vy - wy, F.vz - wz], V = Math.hypot(v[0], v[1], v[2]), dq = .5 * r * (tg ? fOf(S, nac) : S.f) * V;
    /* the collective: the blades' pitch, and what that pitch lifts in the air the rotor is meeting (bladeThrust); as much
       of it as the engines turn the rotor to give */
    const zr = FM ? (F.zr = hubOver(sim, h, F)) : undefined;
    /* (The rotor's own speed 7.204: his collective lifts what its pitch lifts at the rotor's speed, whatever the engines
       give; pull more than they give and the rotor slows, as it would under his hand. Switch off: as before) */
    const om = F.om > 0 ? F.om : 1, free = RS.on === true;
    let T = Math.max(0, Math.min(bladeThrust(S, pitchOf(S, col), U, v, r, zr, om), S.nMax * m * G));
    F.Pav = powerAvail(S, h, r);
    if (!free) T = thrustFor(S, T, U, v, r, F.Pav, zr, om);
    F.T = T; spinStep(S, F, T, U, v, r, zr, dt, free); F.n = T / (m * G);
    const Wf     = [0, 0, 0];
    if (tg) wingForce(S, tg, Ax, v, U, inducedOf(S, T, v, r), r, Wf);
    const z0 = F.z, vz0 = F.vz;
    F.vx += (T * U[0] + Wf[0] + Fx[0] - dq * v[0]) / m * dt;
    F.vy += (T * U[1] + Wf[1] + Fx[1] - dq * v[1]) / m * dt;
    F.vz += ((T * U[2] + Wf[2] + Fx[2] - dq * v[2]) / m - G) * dt;
    if (xe) { F.vx += xe[0] / m * dt; F.vy += xe[1] / m * dt; F.vz += xe[2] / m * dt; }
    F.x += F.vx * dt; F.y += F.vy * dt; F.z += F.vz * dt;
    const g1 = ground(sim, F.x, F.y);
    /* on the ground it sits on its wheels: no sinking in, and the wheels' drag along it (EST: a running landing stops in
       a few seconds); how it met the ground, the first step it does, kept for whoever judges the landing (stick.ts).
       (Flown in: the wheels of onWheels, as every crew's aircraft stands on; Touchdown 7.120: on its legs) */
    if (FM) onWheels(sim, F, S, m, z0, vz0, (T * U[2] + Wf[2] - dq * v[2]) / m - G + (xe ? xe[2] / m : 0), g1, dt);
    else if (F.z < g1) {
      if (!F.landed) F.touch = { vz: Math.max(0, -F.vz), vh: Math.hypot(F.vx, F.vy) };
      F.z = g1; if (F.vz < 0) F.vz = 0;
      const k = Math.max(0, 1 - 1.5 * dt); F.vx *= k; F.vy *= k; F.landed = true;
    } else F.landed = false;
    h.x = F.x; h.y = F.y; h.h = F.z - g1; h.angle = F.yaw; h.speed = Math.hypot(F.vx, F.vy); h.vz = F.vz; h.pitch = F.th; h.roll = F.ph;
    F.xW = h.x; F.yW = h.y; F.hW = h.h; F.aW = h.angle; F.sW = h.speed;
    return F;
  }

  /* rotors.ts's own `fly` (to a point at a speed, holding a height over what is under it), flown by the forces: the same
     wish, given to the pilot's hands. */
  function rotorFly(sim     , h     , to                          , want        , dt        , wantH         )         {
    const T = h.type, S = ROTOR[h.kind] || ROTOR.h60, RT = sim.constructor.rotorModel || {};
    const dx = to.x - h.x, dy = to.y - h.y, d = Math.hypot(dx, dy);
    want = Math.min(want, S.vne * ((h.power ?? 1) < 1 ? .75 : 1));
    const vx = d > .5 ? dx / d * want : 0, vy = d > .5 ? dy / d * want : 0;
    const ahead = RT.ahead || 90, clear = RT.clear || 9, c = DM.cos(h.angle), s = DM.sin(h.angle);
    let wh = wantH != null ? wantH : Math.max(T.low, sim.rotorTopNear(h.x + c * ahead * .5, h.y + s * ahead * .5, ahead * .5) + clear);
    if (wantH == null) wh = Math.max(wh, sim.rotorTopNear(h.x, h.y, 14) + clear);
    const vz = clamp((wh - h.h) * 1.2, -T.sink, T.climb);
    rotorStep(sim, h, { vx, vy, vz }, dt);
    return d;
  }

  /* ==== THE JET ===================================================================================================== */

                      
                                                                                                               
                                                                                                                   
   
  /* Mass (kg, with its stores), wing area (m^2), the lift slope (per rad) and the most lift the wing gives before it
     stalls, the drag at no lift and the induced factor (1 / pi A e), its engines' sea-level thrust (N) and how it falls
     with the air's density (T = T0 (rho/rho0)^lapse), its g (with stores, EST), its roll rate (rad/s) and how fast it
     takes up g (g/s, EST), the speed brakes' drag, the least speed it is flown at (m/s), the pilot's eye from its datum
     (m: forward, to starboard, up) and how far the gun's line lies below the datum (rad: the A-10's GAU-8 is set 2
     degrees nose down).
     (On the scope, S3) The eye is where the drawn pilot's eyes are: the head each type's drawing sits under its canopy
     (air-models.js canopy `head`, which the airframe's pilot parts also follow), and his eyes 0.094 m ahead of its
     centre and 0.02 m below it, as the face camera draws his face in his helmet (face-cam.js: the eyes at 0.104 ahead of
     his neck and 0.10 up, the neck 0.01 behind the head and 0.12 below). Until now the eyes were figures of their own,
     set before the jets were drawn to their own shapes (Eyes out): the A-10's 4.6 m forward and 1.55 up, 0.84 m behind
     and 0.19 m above where his drawn head is now. The pilot's look, the seeing line and the sight's window start here, and
     his seat (ejection.ts) is placed from it. */
  const WING                           = {
    /* A-10C with four Mk 82 and its drum full (EST 15,500 kg); 47 m^2; two TF34-GE-100As of 40.3 kN; 7.33 g clean,
       EST 5 with the bombs; the split ailerons open as speed brakes */
    hog: { mass: 15500, S: 47, CLa: 5.2, CLmax: 1.3, CD0: .045, k: .055, thrust: 80.6e3, lapse: .7, nMax: 5, nMin: -2,
      roll: 1.6, onset: 4, brake: .06, vMin: 75, eye: [5.444, 0, 1.36], gunDown: 2 * DEG },
    /* Su-25 with four OFAB-250 (EST 14,600 kg); 30.1 m^2; two R-195s of 44.2 kN; EST 5 g with the bombs */
    rook: { mass: 14600, S: 30.1, CLa: 4.7, CLmax: 1.2, CD0: .04, k: .065, thrust: 88.4e3, lapse: .7, nMax: 5, nMin: -2,
      roll: 2, onset: 5, brake: .07, vMin: 85, eye: [4.444, 0, 1.03], gunDown: 0 },
    /* The war's fighter-bombers on a close-support pass (war-air.js TYPES fighter and navy), each with four 500 lb bombs
       on racks and a part load of fuel, at military power (a pass is not flown in reheat). Clean figures published
       (Lockheed Martin, GE, Boeing, Sukhoi, as gathered for Wings: design-work/wings-712/research); the stores' mass and
       drag, the g with them, the roll with them and the eye are EST. The induced factor is 1 / (pi A e).
       F-16C Block 50: 12,020 kg in combat trim, EST 13,500 with the bombs; 27.87 m^2, A 3.2, e 0.8; CD0 0.0199 clean, EST
       0.028 with the racks; one F110-GE-129 of 76.3 kN dry; 9 g clean, EST 5.5 with the bombs */
    viper: { mass: 13500, S: 27.87, CLa: 3.6, CLmax: 1.5, CD0: .028, k: .124, thrust: 76.3e3, lapse: .7, nMax: 5.5, nMin: -2,
      roll: 2.6, onset: 6, brake: .05, vMin: 80, eye: [4.244, 0, .98], gunDown: 0 },
    /* F/A-18C: 16,769 kg in fighter trim, EST 17,500 with the bombs; 37.16 m^2, A 3.52, e 0.8; CD0 0.0239 clean, EST 0.030;
       two F404-GE-402s of 48.9 kN dry; 7.5 g clean, EST 6 with the bombs */
    hornet: { mass: 17500, S: 37.16, CLa: 3.8, CLmax: 1.8, CD0: .030, k: .113, thrust: 97.8e3, lapse: .7, nMax: 6, nMin: -2,
      roll: 2.5, onset: 6, brake: .04, vMin: 75, eye: [4.694, 0, 1.03], gunDown: 0 },
    /* Su-27S: 23,430 kg normal, EST 23,000 with four FAB-250 and less fuel; 62.04 m^2, A 3.48, e 0.78; CD0 0.020 clean,
       EST 0.027; two AL-31Fs of 75.2 kN dry; 9 g clean, EST 6 with the bombs */
    flanker: { mass: 23000, S: 62.04, CLa: 3.7, CLmax: 1.6, CD0: .027, k: .117, thrust: 150.4e3, lapse: .7, nMax: 6, nMin: -2,
      roll: 2.4, onset: 5, brake: .042, vMin: 85, eye: [6.694, 0, 1.23], gunDown: 0 },
  };

                       
                                                                                    
                                                                                                                   
                                                    
                                                                                                                        
                                                                                                                       
                                  
                                                                                                                               
                                                                                                                       
                                        
                  
                                                                                                                   
                                                      
                          
                                                                                                                        
                                    
                 
                                                                                                                       
                                                                    
                                                         
   
  /* (Hot metal 7.37.8) What its body has left, which airframe.ts keeps on the jet (p.af.fly) and this file only reads: the
     share of its thrust its engines still give, the drag its holes and dead engines add (at no lift), the share of its
     wing's lift left, the roll an unequal pair of wings makes (rad/s, to starboard), the share of the pilot's roll and
     pitch he still has, the g he dares pull, and whether anybody is flying it at all. A whole jet's record changes
     nothing here; a jet without one is flown as it always was. */
                                                                                                                                                    
  const hurtOf = (p     )                  => p.af && p.af.owner === p && p.af.fly ? p.af.fly : null;

  function wingState(sim     , p     )            {
    let F            = p.fm;
    if (!F || F.owner !== p) {
      const sp = p.speed || 150, c = DM.cos(p.angle || 0), s = DM.sin(p.angle || 0);
      F = p.fm = { owner: p, x: p.x, y: p.y, z: p.z, vx: c * sp, vy: s * sp, vz: 0, ph: 0, n: 1, thr: .8, brake: 0, alpha: 0,
        rgt: [-s, c, 0]      , rng: seedOf(sim, String(p.id)), wn: 0, wp: 0, L: 0, D: 0, T: 0, nStall: 9, zp: p.z, vzp: 0, dtp: 0, stroke: 0 };
    }
    return F;
  }
  /* What the pilot asks for: a direction to fly (a unit vector), a speed to hold, and, when he must, a ceiling on the pull
     or a bank to hold (wings level to release). */
                                                                                                                             

  /* The unit vectors of the path: along it, its right (level) and its up, and the lift's direction at bank ph. */
  function pathAxes(F           )                                       {
    const V = Math.hypot(F.vx, F.vy, F.vz) || 1, v     = [F.vx / V, F.vy / V, F.vz / V];
    /* right, level: up x along (the battle's frame is x east, y south, z up: (0,0,1) x (1,0,0) is (0,1,0), south, the
       right hand of a man facing east) */
    let r0     = [-v[1], v[0], 0];
    const rl = Math.hypot(r0[0], r0[1]);
    if (rl < 1e-4) r0 = F.rgt; else { r0 = [r0[0] / rl, r0[1] / rl, 0]; F.rgt = r0; }
    const u0     = [v[1] * r0[2] - v[2] * r0[1], v[2] * r0[0] - v[0] * r0[2], v[0] * r0[1] - v[1] * r0[0]];
    return { v, V, r0, u0 };
  }

  /* One step of a jet flown by its forces. */
  function wingStep(sim     , p     , cmd         , dt        )            {
    const S = WING[p.model] || WING.hog, F = wingState(sim, p), m = S.mass * (p.massK ?? 1), r = rho(F.z, sim);
    const skill = clamp(p.skill ?? .8, 0, 1);
    /* (7.122) where this step begins, for her legs should her wheels meet the ground in it (wingTouch) */
    F.zp = F.z; F.vzp = F.vz; F.dtp = dt; F.stroke = 0;
    /* (On deck 7.48) she flies in the battle's air, and the air moves: her wing knows only her way through it. Her
       velocity is taken through the air for this step, and back over the ground at its end; her pilot flies his
       airspeed, and holds his track over the ground by heading into the wind as far as it would blow him off it (the
       crab). Until 7.48 the jets flew in still air (Overhead 7.29's "the jet itself ignores wind"). */
    const AIRm = root.CinderAir, wA = AIRm && AIRm.wind && sim.wind ? AIRm.wind(sim, F.x, F.y, F.z, sim.time || 0) : null;
    const wx = wA ? wA.x || 0 : 0, wy = wA ? wA.y || 0 : 0, wz = wA ? wA.z || 0 : 0;
    F.vx -= wx; F.vy -= wy; F.vz -= wz;
    let dirA     = cmd.dir;
    /* (Recovery) the wind's triangle, solved: the way through the air at his airspeed V that the wind carries along the
       track he wants over the ground, its climb with it: k d - w, with k (his speed along the track) such that
       |k d - w| = V. Into a headwind that is a shallower path through the air than his track over the ground; On deck
       7.48 turned only his heading into the wind (the crab) and flew his track's climb as his climb through the air, which
       down a glide path into the wind over a carrier's deck came out a quarter steeper. (The air's rise and fall he
       does not see coming: his triangle is the level wind's, and a gust up or down moves him off his path to be flown
       back.) Where no k will do, a wind as strong as his airspeed, the crab alone as before. His airspeed as it is, not
       as he wants it: off his speed in a gust, the triangle for the speed he wanted flew him off his track. */
    const d0l = Math.hypot(cmd.dir[0], cmd.dir[1], cmd.dir[2]) || 1, d0x = cmd.dir[0] / d0l, d0y = cmd.dir[1] / d0l, d0z = cmd.dir[2] / d0l;
    const Vt = Math.max(1, Math.hypot(F.vx, F.vy, F.vz)), dw = d0x * wx + d0y * wy, disc = dw * dw - (wx * wx + wy * wy) + Vt * Vt;
    if ((wx || wy) && disc > 0) {
      const kt = dw + Math.sqrt(disc);
      dirA = [(kt * d0x - wx) / Vt, (kt * d0y - wy) / Vt, kt * d0z / Vt];
    } else if (wx || wy) {
      const dh = Math.hypot(cmd.dir[0], cmd.dir[1]);
      if (dh > 1e-6) {
        /* the wind's share across his track (to its right), against his airspeed across it: turn that far into it */
        const hx = cmd.dir[0] / dh, hy = cmd.dir[1] / dh, wc = -wx * hy + wy * hx, sc = clamp(-wc / Math.max(1, cmd.V * dh), -.9, .9);
        const cr = DM.atan2(sc, Math.sqrt(1 - sc * sc)), ca = DM.cos(cr), sa = DM.sin(cr);
        dirA = [(hx * ca - hy * sa) * dh, (hx * sa + hy * ca) * dh, cmd.dir[2]];
      }
    }
    const { v, V, r0, u0 } = pathAxes(F);
    const q = .5 * r * V * V, qS = q * S.S;
    /* (Hot metal 7.37.8) its body's record, if it has one: none or whole, every line below is what it was */
    const H = hurtOf(p), liftK = H ? H.lift : 1, hands = !H || H.hands;
    /* ---- where he wants the path to go. A way behind him has no clear side to turn toward (the part of it square to his
       path is a sliver pointing anywhere, and pointing down it rolled him over into a split-S and a dive of 1.5 km); so a
       pilot turns toward it level, round the horizon: never more than 60 degrees of heading asked at once, nor more than
       40 of climb or dive; and slow, he does not pull his nose up any further (he would hang there and stall). */
    const psiV = DM.atan2(v[1], v[0]), gamV = DM.atan2(v[2], Math.hypot(v[0], v[1]));
    const psiD = DM.atan2(dirA[1], dirA[0]), gamD = DM.atan2(dirA[2], Math.hypot(dirA[0], dirA[1]));
    /* (the airbase 7.23: with her flaps down she is slow on purpose, and her pilot may raise her path: a climb away from
       the runway, a flare over it) */
    const fl = F.flap || 0, KG = fl ? GEAR[p.model] || GEAR.hog : null;
    const slow = !fl && !cmd.land && V < S.vMin + 25;
    const dpsi = clamp(wrap(psiD - psiV), -60 * DEG, 60 * DEG);
    const gamL = clamp(gamD, gamV - 40 * DEG, slow ? Math.min(gamV, gamV + 40 * DEG) : gamV + 40 * DEG);
    const d     = [DM.cos(psiV + dpsi) * DM.cos(gamL), DM.sin(psiV + dpsi) * DM.cos(gamL), DM.sin(gamL)];
    const dv = clamp(d[0] * v[0] + d[1] * v[1] + d[2] * v[2], -1, 1), err = DM.acos(dv);
    let ex = d[0] - dv * v[0], ey = d[1] - dv * v[1], ez = d[2] - dv * v[2];
    const el = Math.hypot(ex, ey, ez);
    if (el > 1e-6) { ex /= el; ey /= el; ez /= el; } else { ex = u0[0]; ey = u0[1]; ez = u0[2]; }
    /* ---- the lift that would bend the path there: an acceleration across the path in proportion to the angle (a pilot
       pulls hard for a big error and eases off as it closes), plus what holds the path up against the weight's share
       across it */
    const Kp = (1 + .6 * skill) * (cmd.precise ? .8 : 1);
    const an = Math.min(Kp * V * err, (cmd.nCap ?? S.nMax) * G);
    const gd = -G * v[2];                     /* gravity's share along the path */
    const gp     = [0 - gd * v[0], 0 - gd * v[1], -G - gd * v[2]];
    const Lx = an * ex - gp[0], Ly = an * ey - gp[1], Lz = an * ez - gp[2];
    const Lu = Lx * u0[0] + Ly * u0[1] + Lz * u0[2], Lr = Lx * r0[0] + Ly * r0[1] + Lz * r0[2];
    /* Where to put the lift. Most of the time it points up out of the cockpit, banked toward the side he wants: then the
       pull is the lift's share along it, less than his weight when he wants the nose a little lower (he eases off, or
       pushes). Only a big change downward (a roll-in, more than 1.5 g's worth) is flown by rolling past the vertical and
       pulling: flying a small correction that way rolled him inverted for every degree of dive and pulled him up instead. */
    let nW        , phW        ;
    if (cmd.level) { phW = 0; nW = Lu / G; }
    else if (Lu >= -1.5 * G) { phW = DM.atan2(Lr, Math.abs(Lu) + .3 * G); nW = (Lu * DM.cos(phW) + Lr * DM.sin(phW)) / G; }
    else { phW = DM.atan2(Lr, Lu); nW = Math.hypot(Lu, Lr) / G; }
    /* roll, then pull: with the lift pointing well off where it should, he eases the pull while he rolls it round */
    const bankErr = wrap(phW - F.ph);
    if (nW > 0) nW *= Math.max(.25, DM.cos(Math.min(Math.abs(bankErr), Math.PI / 2)));
    /* ---- his hands, and the air */
    const rough = ({ STORM: 2.4, RAIN: 1.4, SNOWFALL: 1.3, FOG: 1 }                          )[sim.weather] || 1;
    F.wn = wander(F, F.wn, dt, .7); F.wp = wander(F, F.wp, dt, .9);
    const shake = (.15 + (1 - skill) * .45) * rough * (cmd.precise ? .7 : 1.2);
    nW += F.wn * shake * .08; let phTrem = F.wp * shake * DEG;
    /* (Hot metal 7.37.8) what he has left to fly it with. The wing holds the lift coefficient its elevator was trimmed
       to (so the g it pulls goes with the square of its speed, as an aircraft left to itself does); his pitch moves it
       from there only as far as his authority goes; with nobody flying it, nothing moves the stick, the ailerons or the
       throttle. */
    let phCmd = phW;
    if (H) {
      const nTrim = qS > 1 ? qS * (F.clt ?? (F.n * m * G / qS)) / (m * G) : F.n;
      if (!hands) { nW = nTrim; phCmd = F.ph; phTrem = 0; }
      else if (H.pitchAuth < .999) nW = nTrim + H.pitchAuth * (nW - nTrim);
    }
    /* ---- the airframe answers: the roll at its rate, the g at its onset; never more than the wing gives before it stalls.
       (Hot metal 7.37.8) his ailerons give the share of the rate he still has; a wing short of lift rolls it on its own */
    const ra = H ? H.rollAuth : 1, push = H ? H.roll : 0;
    F.ph = wrap(F.ph + (clamp(wrap(phCmd + phTrem - F.ph) * 4, -S.roll * ra, S.roll * ra) + push) * dt);
    F.nStall = KG ? qS * (S.CLmax * liftK + fl * KG.flap) / (m * G) : qS * S.CLmax * liftK / (m * G);
    /* (slow, he keeps a margin from the stall: never more than eight tenths of what the wing would give) */
    if (hands) nW = clamp(nW, S.nMin, Math.min(cmd.nCap ?? S.nMax, S.nMax, H ? H.nCap : S.nMax, F.nStall * (slow ? .8 : 1)));
    else nW = clamp(nW, S.nMin * 2, F.nStall);
    F.n += clamp((nW - F.n) / .25, -S.onset, S.onset) * dt;
    F.n = clamp(F.n, hands ? S.nMin : S.nMin * 2, hands ? Math.min(S.nMax, F.nStall) : F.nStall);
    /* ---- the forces: lift across the path in the plane of the bank; drag along it, its induced share the lift's price;
       thrust from the throttle he sets for the speed he wants; the brakes out when he is too fast going downhill */
    const L = F.n * m * G, CL = qS > 1 ? L / qS : 0;
    if (H && hands && H.pitchAuth >= .999) F.clt = CL;
    F.alpha = KG ? (CL - fl * KG.flap) / S.CLa : CL / S.CLa;
    const tooFast = V - cmd.V;
    if (hands) {
      /* (Recovery: flying precisely, an approach, he works the throttle the harder: in a force 7's gusts his airspeed
         swung 9 per cent about the speed he wanted on the slow hand) */
      F.thr = clamp(F.thr + clamp(-tooFast * (cmd.precise ? .12 : .05), -.6, .6) * dt, cmd.idle ? 0 : .05, 1);
      F.brake = clamp(F.brake + (tooFast > 8 && F.thr <= .06 ? 1 : -1) * 1.5 * dt, 0, 1);
    }
    const D = (KG ? qS * (S.CD0 + S.brake * F.brake + S.k * CL * CL + fl * (KG.flapD + KG.gearD)) : qS * (S.CD0 + S.brake * F.brake + S.k * CL * CL)) + (H ? qS * H.dCD0 : 0);
    const T = F.thr * S.thrust * DM.exp(S.lapse * DM.ln(r / 1.225)) * (H ? H.thrust : 1);
    const cb = DM.cos(F.ph), sb = DM.sin(F.ph), l     = [u0[0] * cb + r0[0] * sb, u0[1] * cb + r0[1] * sb, u0[2] * cb + r0[2] * sb];
    F.L = L; F.D = D; F.T = T;
    F.vx += ((T - D) / m * v[0] + L / m * l[0]) * dt;
    F.vy += ((T - D) / m * v[1] + L / m * l[1]) * dt;
    F.vz += ((T - D) / m * v[2] + L / m * l[2] - G) * dt;
    /* (back over the ground: her way through the air and the air's own) */
    F.vx += wx; F.vy += wy; F.vz += wz;
    F.x += F.vx * dt; F.y += F.vy * dt; F.z += F.vz * dt;
    /* ---- the battle's fields: where it is, its nose (the path raised by the wing's angle of attack), its bank */
    const ca = DM.cos(F.alpha), sa = DM.sin(F.alpha), fw     = [v[0] * ca + l[0] * sa, v[1] * ca + l[1] * sa, v[2] * ca + l[2] * sa];
    p.x = F.x; p.y = F.y; p.z = F.z; p.speed = Math.hypot(F.vx, F.vy, F.vz);
    p.angle = DM.atan2(fw[1], fw[0]); p.pitch = DM.atan2(fw[2], Math.hypot(fw[0], fw[1])); p.roll = F.ph;
    p.dive = -DM.atan2(F.vz, Math.hypot(F.vx, F.vy));
    p.vx = F.vx; p.vy = F.vy; p.vz = F.vz;
    return F;
  }
  /* The jet's own axes (nose, right wing, up) and its path's, for a gun, a sight or a camera on it. */
  function wingAxes(p     )                          { return axes(p.angle, p.pitch, p.roll); }

  /* ==== THE JET ON ITS WHEELS (the airbase 7.23) ==================================================================== */

  /* A jet had no ground: it came from beyond the map and left it again. On a field it must start, taxi, run, lift, and
     come back down and stop, and those are forces too:

       ALONG HER RUN   on her wheels she goes where she points. Along that line act the thrust, the air's drag, the
                       tyres' rolling friction and the brakes. The wing lifts on the ground as it does in the air, and
                       the wheels carry only what the wing does not: N = m g - L. Friction and the brakes act through
                       N, so at speed there is little for the brakes to hold; which is why a fighter's landing run is
                       flown nose high first (the air stops her) and braked last.
       HER NOSE WHEEL  steers her: the path's radius is the wheelbase over the tangent of its angle, and the tyres
                       give only so much sideways (mu N again), which sets how fast a bend may be taken.
       HER NOSE        raised to her take-off attitude she leaves the ground when the wing carries all of her. Flaps
                       add lift at an attitude she can reach on her wheels, and drag with it.

     Wheels: the datum's height standing (air-models.js draws each model that far above its wheels), the wheelbase
     (m), the nose wheel's stops, her length and span (m); the flaps' lift and drag and the gear's drag; her attitude
     standing, at take-off and at touchdown; the idle thrust as a share of full, how fast the engine takes up the
     throttle (per second), and the speed down to which she is held nose high after touchdown (m/s; 0: not at all).
     Dimensions and nose-wheel angles are the types' published ones, rounded; the rest EST.
     (The cable 7.24) `hook`: a tail hook for a runway's arresting cable, on the types that carry one and no others: how
     far behind the mid-point of her main wheels its shoe trails on the runway when it is down, and the bar's length (m,
     both EST, from the types' proportions). The F-16 has a light field hook for emergencies and the F/A-18 her carrier
     hook; the attack jets and the Su-27 as flown from a land base have none, and a cable is no use to them.
     (7.122) `legs`: her legs, all of them taken together as one under her, on the battle's own law for a wheel on its leg
     (wings.ts oleo), as the helicopters' are (Touchdown 7.120): their travel (m), spring (N/m) and damper (N s/m), and
     `sink`, the sink her gear is rated to take (m/s). Nothing in the battle judged a jet's landing, so the rated sinks are
     the design rules': 3.05 m/s (10 ft/s) for a land-based type (MIL-A-8862, JSSG-2006; the Soviet types by the same rule,
     EST), and for the Hornet's carrier gear 7.32 m/s (24 ft/s, the figure given for the F/A-18's: EST). Each spring is the
     one whose stroke takes her rated sink within the travel with her wing carrying her weight through the impact (the
     allowance FAR 25.473 and MIL-A-8862 make for an aeroplane), its damper four tenths of critical like every other leg in
     the battle, sized at the type's weight here (WING mass). Their travel EST: 0.25 m for the land-based types (a straight
     spring that takes 10 ft/s in it stands 72 per cent into it under her weight, as near as one comes to a gas oleo's four
     fifths), 0.50 m for the Hornet's. Standing, she is mg/k into their stroke (18 cm; the Hornet 12), and her datum is h
     above the ground as it always was; in the air her legs hang that far further down, and her wheels meet the ground
     there. Taken at her rated sink, her legs push her at 2.0 g at the most (the Hornet 5.9 g on her deck).
     (On her rails 7.269) `h` is the height her drawing stands her datum on her wheels (air-models.ts gearH: the wheels'
     bottoms that far under it). The F-16 and the F/A-18, built 4.88 and 4.66 m to their fins' tops, had stood at the
     2.15 m of the first generic jet and were drawn 0.40 m off the ground, the Su-25 0.32 and the Su-27 0.10.
     `rails`: her Sidewinder stations, where her drawing hangs one, in her own frame from her datum (forward, left, up;
     m): what the armourers carry a round to (airbase.ts), and what air-models.ts builds the round on each rail at. The
     F-16's, the F/A-18's and the Su-27's on her wingtips, the A-10's under her outermost pylons; the Su-25 has none. */
                      
                                                                                                                  
                                                                                      
                                        
                                                                 
                       
   
  const GEAR                           = {
    viper: { h: 1.75, rails: [[-1.9, 4.95, -.02], [-1.9, -4.95, -.02]], base: 4.0, steer: 32 * DEG, len: 15.0, span: 10.0, flap: .35, flapD: .020, gearD: .012, a0: 1 * DEG, aTo: 11 * DEG, aLand: 12 * DEG, idle: .055, spool: .22, aero: 50, hook: { aft: 4.8, len: 1.9 },
      legs: { travel: .25, k: 7.36e5, c: 7.97e4 }, sink: 3.05 },
    hornet: { h: 1.75, rails: [[-2.86, 5.85, .05], [-2.86, -5.85, .05]], base: 5.4, steer: 30 * DEG, len: 17.1, span: 11.4, flap: .5, flapD: .030, gearD: .014, a0: 1 * DEG, aTo: 10 * DEG, aLand: 8 * DEG, idle: .055, spool: .22, aero: 0, hook: { aft: 4.9, len: 2.2 },
      legs: { travel: .5, k: 1.38e6, c: 1.24e5 }, sink: 7.32 },
    flanker: { h: 2.05, rails: [[-4.8, 7.27, .2], [-4.8, -7.27, .2]], base: 5.8, steer: 30 * DEG, len: 21.9, span: 14.7, flap: .35, flapD: .022, gearD: .012, a0: 1 * DEG, aTo: 10 * DEG, aLand: 11 * DEG, idle: .05, spool: .2, aero: 55,
      legs: { travel: .25, k: 1.25e6, c: 1.36e5 }, sink: 3.05 },
    hog: { h: 2.02, rails: [[.8, 7.0, -.55], [.8, -7.0, -.55]], base: 5.4, steer: 50 * DEG, len: 16.3, span: 17.5, flap: .5, flapD: .035, gearD: .018, a0: 1 * DEG, aTo: 9 * DEG, aLand: 6 * DEG, idle: .06, spool: .18, aero: 0,
      legs: { travel: .25, k: 8.45e5, c: 9.16e4 }, sink: 3.05 },
    rook: { h: 1.7, base: 3.6, steer: 30 * DEG, len: 15.5, span: 14.4, flap: .5, flapD: .035, gearD: .016, a0: 1 * DEG, aTo: 9 * DEG, aLand: 7 * DEG, idle: .06, spool: .2, aero: 0,
      legs: { travel: .25, k: 7.96e5, c: 8.62e4 }, sink: 3.05 },
  };
  /* (7.122) how far into her legs' stroke she stands under the type's weight (m) */
  const restOf = (p     , K          )         => (WING[p.model] || WING.hog).mass * G / K.legs.k;
  /* The tyres on dry concrete: rolling, the most the brakes hold with anti-skid (the peak is nearer .5), and sideways;
     rolling on unmade ground off the end of a runway, where the wheels sink (`soft`, EST: firm turf is nearer .08, wet
     ground .3); and what is left of the brakes' and the side grip on a wet or snowed runway (EST). */
  const MU = { roll: .02, brake: .35, side: .5, soft: .15 };
  const WET                         = { RAIN: .6, STORM: .5, SNOWFALL: .4 };
  /* What he asks of her on the ground: a speed to hold (he sets the throttle and the brakes for it), or a throttle and
     a brake outright; a heading to steer to; the nose raised to leave the ground (`rotate`), or held at an angle.
     (The cable 7.24) `pull`: a force from outside that holds her back along her run (N), whatever makes it: an
     arresting cable on her hook (arrestPull below). Like the tyres' friction it only ever opposes her: it slows her
     while she moves and holds her where she stands, and never draws her backwards. */
                                                                                                                                                                               

  /* Stood on her wheels at a place, cold: no speed, her engines stopped. */
  function wingPark(sim     , p     , x        , y        , heading        )            {
    const K = GEAR[p.model] || GEAR.hog, z = ground(sim, x, y) + K.h, c = DM.cos(heading), s = DM.sin(heading);
    const F            = p.fm = { owner: p, x, y, z, vx: 0, vy: 0, vz: 0, ph: 0, n: 0, thr: 0, brake: 0, alpha: K.a0,
      rgt: [-s, c, 0]      , rng: seedOf(sim, String(p.id)), wn: 0, wp: 0, L: 0, D: 0, T: 0, nStall: 0,
      flap: 1, gnd: true, v: 0, psi: heading, th: K.a0, steer: 0, wb: 1, N: 0, eng: 0, zp: z, vzp: 0, dtp: 0, stroke: restOf(p, K) };
    p.x = x; p.y = y; p.z = z; p.speed = 0; p.angle = heading; p.pitch = K.a0; p.roll = 0; p.dive = 0; p.vx = 0; p.vy = 0; p.vz = 0; p.gear = 1;
    return F;
  }
  /* One step of a jet on her wheels. */
  function wingRoll(sim     , p     , cmd         , dt        )            {
    const S = WING[p.model] || WING.hog, K = GEAR[p.model] || GEAR.hog, F = wingState(sim, p), m = S.mass * (p.massK ?? 1);
    if (!F.gnd) wingDown(sim, p);
    /* (On deck 7.48) what she rolls on: the battle's ground, still; or a ship's deck (F.dk; deck.ts's frame: its
       height under her, its velocity there, its heading, roll and pitch), on which her place, heading and speed are the
       deck's own, her world's the deck's motion and hers */
    const fr = F.dk && root.CinderFlight.frameOf ? root.CinderFlight.frameOf(sim, F.dk) : null;
    if (F.dk && !fr) F.dk = null;
    const gz = fr ? fr.z : ground(sim, F.x, F.y), r = rho(gz, sim), wet = WET[sim.weather] || 1;
    const v = F.v || 0, fl = F.flap ?? 1;
    /* (On deck 7.48) her wing feels the air going by her, not the ground: her way (over the deck, and the deck's own)
       less the battle's wind there, along her heading. A headwind lifts her sooner on a runway as on a deck; on a carrier
       steaming into the wind it is the wind over her deck. (Until 7.48 her speed over the ground, wind or none.) */
    const psiW = fr ? wrap(F.dk.psi + fr.psi0) : (F.psi || 0), cu = DM.cos(psiW), su = DM.sin(psiW);
    const AIRm = root.CinderAir, Wd = AIRm && AIRm.wind && sim.wind ? AIRm.wind(sim, F.x, F.y, gz + 3, sim.time || 0) : null;
    const va = v + ((fr ? fr.vx : 0) - (Wd ? Wd.x || 0 : 0)) * cu + ((fr ? fr.vy : 0) - (Wd ? Wd.y || 0 : 0)) * su;
    const qS = .5 * r * va * va * S.S;
    F.va = va;
    /* her nose: up to the take-off attitude when he rotates, held where he says after touchdown, down otherwise */
    const want = cmd.rotate ? K.aTo : cmd.nose != null ? cmd.nose : K.a0;
    F.th = (F.th ?? K.a0) + clamp(want - (F.th ?? K.a0), -3 * DEG * dt, 4 * DEG * dt);
    /* (7.122) her wing meets the air at her nose's angle and at what her sink adds to it, the air coming up at her as
       she settles, as it does in the air (until now her nose's angle alone, as she had no sink on her wheels): an F-16's
       first step on her wheels keeps 0.95 of her weight in her wing where her nose alone gave 0.91 */
    const aS = va > 1 ? DM.atan2(-(F.vz || 0), va) : 0;
    const CL = Math.min(S.CLmax + fl * K.flap, fl * K.flap + S.CLa * (F.th + aS));
    const L = qS * CL;
    /* (7.122) She stands on her legs, and they carry what her wing does not. Until now the wheels carried that and no
       more, N = m g - L, with her datum put at h above the ground every step: her vertical had no motion of its own, and
       the step her wheels met the ground her sink went to nothing in it. Now her vertical is stepped on her legs (legsStep,
       as a helicopter's is): her weight and her wing's lift, and their push from their stroke, against what she rolls on
       as it rises or falls under her over the step (the ground where she will be by her way, or her deck as it heaves and
       as she rolls along its slope). Her tyres grip, her brakes hold and her nose wheel steers on their mean push over the
       step, which once her legs have settled is m g - L as before; a hard landing grips hard, and a bounce lets go. */
    const rest = restOf(p, K), reach = K.h + rest, s0 = gz;
    let s1        ;
    if (fr) s1 = fr.z + (fr.vz - (fr.nx * cu + fr.ny * su) * v / fr.nz) * dt;
    else { const ps = F.psi || 0; s1 = ground(sim, F.x + DM.cos(ps) * v * dt, F.y + DM.sin(ps) * v * dt); }
    /* (one placed on what she stands on, not landed on it, further into her legs than they could ever be: put on them at
       rest. A jet parked on a deck is made at the height of the ground under it, the sea's bed, and stood on her deck
       here) */
    if (reach - (F.z - s0) > K.legs.travel + .3) { F.z = s0 + K.h; F.vz = (s1 - s0) / dt; }
    const LG = legsStep(m, F.z, F.vz, L / m - G, reach, K.legs, s0, s1, reach - (F.z - s0) > 0, dt);
    const zL = LG.z, vzL = LG.vz, N = LG.J / dt, sL = reach - (zL - s1);
    F.stroke = sL > 0 ? sL : 0;
    /* his hands: the throttle and the brakes for the speed he wants, or as he sets them */
    let thrW        , brW        ;
    if (cmd.thr != null) { thrW = cmd.thr; brW = cmd.brake ?? 0; }
    else {
      const e = (cmd.V ?? 0) - v;
      thrW = clamp(K.idle + e * .08, K.idle, .45);
      brW = cmd.brake != null ? cmd.brake : e < -.4 ? clamp(-e * .35, 0, 1) : (cmd.V ?? 0) <= 0 && v < .5 ? 1 : 0;
    }
    F.thr = clamp(F.thr + clamp(thrW - F.thr, -K.spool * dt, K.spool * dt), 0, 1);
    F.wb = clamp((F.wb || 0) + clamp(brW - (F.wb || 0), -2 * dt, 2 * dt), 0, 1);
    /* the forces along her run: an engine that is running never gives less than its idle */
    const Hr = hurtOf(p);
    const T = (F.eng ?? 1) * Math.max(F.thr, K.idle) * S.thrust * DM.exp(S.lapse * DM.ln(r / 1.225)) * (Hr ? Hr.thrust : 1);
    /* (her speed brakes, open on the landing run when he asks) */
    F.brake = clamp(F.brake + (cmd.air ? 1 : -1) * 1.5 * dt, 0, 1);
    /* (the air's drag along her run: against the air going by her, which a tailwind stronger than her way turns round) */
    const D0 = qS * (S.CD0 + fl * K.flapD + K.gearD + S.brake * F.brake + S.k * CL * CL), D = va >= 0 ? D0 : -D0;
    const rolls = ((cmd.soft ? MU.soft : MU.roll) + MU.brake * wet * F.wb) * N;
    /* (the cable 7.24) a pull from outside joins what the tyres and the brakes hold her with. It does not go through
       her wheels, so it is there whatever weight is on them and whatever the runway is like; with none asked the sum
       is the tyres' own figure, untouched. */
    const pull = cmd.pull != null && cmd.pull > 0 ? cmd.pull : 0, hold = pull ? rolls + pull : rolls;
    if (cmd.pull != null || F.pull) F.pull = pull;
    /* (On deck 7.48) a catapult's push along her run (N), from its shuttle on her nose gear's bar */
    const cat = cmd.cat != null && cmd.cat > 0 ? cmd.cat : 0;
    let a = (T + cat - D) / m, held = false;
    if (v > .02) a -= hold / m;
    else if (Math.abs(T + cat - D) <= hold) { a = 0; held = true; } /* standing: the brakes and the tyres hold her */
    else a -= (a > 0 ? 1 : -1) * hold / m;
    let v1 = v + a * dt;
    if (v1 < 0) v1 = 0;
    /* (held by a cable, or standing on her brakes, she is at rest. The last 2 cm/s the test above lets through was
       kept until 7.24, and walked her a metre a minute: nothing in a hold of a minute or two, but a jet held short
       through a ten-minute closure crept seven metres past her holding point, and one on a cable down the runway.
       With her brakes off the 2 cm/s is still kept, as it always was.) */
    if (held && (pull || F.wb > .9)) v1 = 0;
    /* the nose wheel: toward the heading he wants, as far as its stops and the tyres' grip at this speed allow */
    const grip = MU.side * wet * G * (N / (m * G));
    const most = v > 1 ? Math.min(K.steer, DM.atan2(K.base * grip, v * v)) : K.steer;
    const dw = cmd.heading != null ? clamp(wrap(cmd.heading - psiW) * 2.2, -most, most) : 0;
    F.steer = clamp((F.steer || 0) + clamp(dw - (F.steer || 0), -.6 * dt, .6 * dt), -most, most);
    F.v = v1;
    if (fr) {
      /* on the deck: her heading and place on it, then where that is in the world and how fast it goes there */
      F.dk.psi = wrap(F.dk.psi + v * DM.tan(F.steer) / K.base * dt);
      const cd = DM.cos(F.dk.psi), sd = DM.sin(F.dk.psi);
      F.dk.x += cd * v1 * dt; F.dk.y += sd * v1 * dt;
      const at = root.CinderFlight.frameOf(sim, F.dk);
      if (!at) {
        /* off the deck's end or its edge: in the air with the way she had (the deck's and hers), to fly or to fall */
        const c0 = DM.cos(psiW), sn0 = DM.sin(psiW);
        /* (7.122: her vertical her own, as her legs left it; until now the deck's under her) */
        F.vx = fr.vx + c0 * v1; F.vy = fr.vy + sn0 * v1; F.vz = vzL;
        F.x += F.vx * dt; F.y += F.vy * dt; F.z = zL;
        F.dk = null; F.gnd = false; F.n = 1; F.ph = 0; F.wb = 0; F.steer = 0; F.psi = psiW; F.N = N;
        p.x = F.x; p.y = F.y; p.z = F.z; p.angle = psiW; p.vx = F.vx; p.vy = F.vy; p.vz = F.vz;
        return F;
      }
      const pw = wrap(F.dk.psi + at.psi0), c = DM.cos(pw), s = DM.sin(pw);
      F.psi = pw; F.x = at.x; F.y = at.y; F.z = zL;
      F.vx = at.vx + c * v1; F.vy = at.vy + s * v1; F.vz = vzL;
      /* (what she does to the deck: her weight less her lift down on it, and along her run what her wheels, brakes and
         the cable hold her with, less the catapult's push, which the deck's own machinery bears) */
      F.dk.N = N; F.dk.along = (v > .02 ? hold : held ? T + cat - D : (T + cat - D > 0 ? hold : -hold)) - cat; F.dk.ux = c; F.dk.uy = s;
      F.L = L; F.D = D; F.T = T; F.N = N; F.alpha = F.th; F.n = L / (m * G); F.ph = 0;
      F.nStall = qS * (S.CLmax + fl * K.flap) / (m * G); F.rgt = [-s, c, 0];
      p.x = F.x; p.y = F.y; p.z = F.z; p.speed = Math.hypot(F.vx, F.vy); p.angle = F.psi; p.pitch = F.th + at.pitchAlong(pw); p.roll = at.rollAcross(pw); p.dive = 0;
      p.vx = F.vx; p.vy = F.vy; p.vz = F.vz; p.gear = 1;
      return F;
    }
    F.psi = wrap((F.psi || 0) + v * DM.tan(F.steer) / K.base * dt);
    const c = DM.cos(F.psi), s = DM.sin(F.psi);
    F.vx = c * v1; F.vy = s * v1; F.vz = vzL;
    F.x += F.vx * dt; F.y += F.vy * dt; F.z = zL;
    F.L = L; F.D = D; F.T = T; F.N = N; F.alpha = F.th; F.n = L / (m * G); F.ph = 0;
    F.nStall = qS * (S.CLmax + fl * K.flap) / (m * G); F.rgt = [-s, c, 0];
    p.x = F.x; p.y = F.y; p.z = F.z; p.speed = v1; p.angle = F.psi; p.pitch = F.th; p.roll = 0; p.dive = 0;
    p.vx = F.vx; p.vy = F.vy; p.vz = F.vz; p.gear = 1;
    return F;
  }
  /* She leaves the ground: her nose is up and the wing carries all of her. From here she is flown (wingStep). Off a
     deck she keeps the deck's way with her own (On deck 7.48: wingRoll left her world velocity so). */
  function wingLift(sim     , p     )          {
    const F            = p.fm;
    if (!F || !F.gnd || (F.N ?? 1) > 0) return false;
    F.gnd = false; F.n = 1; F.ph = 0; F.wb = 0; F.steer = 0; F.dk = null;
    return true;
  }
  /* On her wheels from the air, as she is: what she had along the ground is her speed, her path her heading.
     (7.122) Her height and her sink as they are, for her legs to take (wingRoll): until now she was set at rest on her
     wheels, her sink gone in that one step. One put on her wheels from further than her legs reach, or below where they
     would bottom, is set on them at rest as before. */
  function wingDown(sim     , p     )       {
    const K = GEAR[p.model] || GEAR.hog, F            = wingState(sim, p), reach = K.h + restOf(p, K);
    /* (On deck 7.48) onto a ship's deck if there is one under her (deck.ts surfaceOf): her speed and heading then
       over the deck, her place on it */
    const FLx = root.CinderFlight, sf = FLx && FLx.surfaceOf ? FLx.surfaceOf(sim, F.x, F.y, F.z - reach + 0.5) : null;
    const top = sf && sf.dk ? sf.z : ground(sim, F.x, F.y), st = reach - (F.z - top), far = !(st > -.5 && st < K.legs.travel + .3);
    if (sf && sf.dk) {
      const rx = F.vx - sf.vx, ry = F.vy - sf.vy, sp = Math.hypot(rx, ry), pw = sp > 1 ? DM.atan2(ry, rx) : p.angle || 0;
      F.dk = sf.dk; F.dk.psi = wrap(pw - sf.psi0); F.gnd = true; F.v = sp; F.psi = pw;
      F.th = clamp(p.pitch ?? K.a0, K.a0, K.aLand + 4 * DEG); F.steer = 0; F.wb = 0; F.ph = 0;
      if (far) { F.z = sf.z + K.h; F.vz = sf.vz; }
      F.flap = F.flap ?? 1; F.eng = F.eng ?? 1;
      return;
    }
    F.gnd = true; F.v = Math.hypot(F.vx, F.vy); F.psi = F.v > 1 ? DM.atan2(F.vy, F.vx) : p.angle || 0;
    F.th = clamp(p.pitch ?? K.a0, K.a0, K.aLand + 4 * DEG); F.steer = 0; F.wb = 0; F.ph = 0;
    if (far) { F.z = top + K.h; F.vz = 0; }
    F.flap = F.flap ?? 1; F.eng = F.eng ?? 1;
  }
  /* Has she met the ground? Flown down to where her wheels touch, she is put on them, and the sink she met it with
     (m/s) is returned; null while she still flies. (On deck 7.48: or a ship's deck under her, met at the sink she
     has against it: the deck's own heave counts.)
     (7.122) Her wheels hang her legs' rest below where they stand (her datum's h and mg/k), and meet the ground there.
     The step they do, her vertical is stepped again from where that step began on her legs (legsStep), what she does
     not have of the rest of her flight held as it was (her weight, her wing's lift), and they take her sink from the part
     of the step they touched in; her sink is the one she had then against what she met. */
  function wingTouch(sim     , p     )                {
    const K = GEAR[p.model] || GEAR.hog, F            = p.fm;
    if (!F || F.gnd) return null;
    const reach = K.h + restOf(p, K);
    const FLx = root.CinderFlight, sf = FLx && FLx.surfaceOf ? FLx.surfaceOf(sim, F.x, F.y, F.z - reach + 0.5) : null;
    const top = sf ? sf.z : ground(sim, F.x, F.y);
    if (F.z - reach > top) return null;
    const S = WING[p.model] || WING.hog, m = S.mass * (p.massK ?? 1), dt = F.dtp > 0 ? F.dtp : 0;
    if (!dt) { const sink0 = -(F.vz - (sf ? sf.vz : 0)); wingDown(sim, p); return sink0; }
    const sv = sf ? sf.vz : 0;
    const LG = legsStep(m, F.zp, F.vzp, (F.vz - F.vzp) / dt, reach, K.legs, top - sv * dt, top, false, dt);
    /* (in the step's parts her wheels had not quite reached it: the next step's) */
    if (!(LG.vt === LG.vt)) return null;
    const sink = -LG.vt, J = LG.J;
    F.z = LG.z; F.vz = LG.vz;
    wingDown(sim, p);
    const st = reach - (F.z - top);
    F.N = J / dt; F.stroke = st > 0 ? st : 0;
    p.z = F.z; p.vz = F.vz;
    return sink;
  }
  /* The speed at which her wing, flaps down, stalls at her weight (m/s), and the take-off run it would take by the
     plain arithmetic s = v^2 / 2a, for a check against the run she makes. */
  function wingStall(p     , flap         )         {
    const S = WING[p.model] || WING.hog, K = GEAR[p.model] || GEAR.hog, m = S.mass * (p.massK ?? 1);
    return Math.sqrt(2 * m * G / (1.225 * S.S * (S.CLmax + (flap ?? 1) * K.flap)));
  }

  /* ==== THE ARRESTING GEAR (the cable 7.24) ========================================================================= */

  /* A jet that cannot brake is stopped by a cable. The gear is of the rotary-friction kind (the BAK-12 is the best
     known), and it is modelled by its mechanism:

       THE PENDANT    a steel cable lies across the runway, square to it, between two sheaves just off its edges. Each
                      end is joined to a nylon tape wound on a reel beside the runway. Her hook takes the pendant at
                      its middle and carries it down the runway, and the two tapes are drawn off their reels.
       THE BRAKES     each reel turns a gear pump as it pays out, by a chain from its own shaft, and the pump's oil
                      works that reel's disc brake. Three pressures. A standing one, kept by an accumulator at any
                      speed: it keeps the pendant taut, and it finishes the stop (a brake that held by speed alone
                      would let go as she slowed and never bring her to rest). The pump's, which goes as the square of
                      the reel's speed: the oil is forced through a valve's opening, and the pressure across an
                      opening goes as the square of the flow through it. And a relief valve's, above which the oil is
                      let by. The brake's hold on the reel, a torque, is in proportion to the pressure:

                          p = p0 + (pS - p0) (w / wS)^2, and never more than pMax      (w the reel's speed, rad/s)
                          torque = B p

       THE REEL       the tape leaves the reel at the radius of what is still wound on it, and the reel empties as she
                      runs: r = sqrt(hub^2 + (L - out) t / pi), for a tape L long and t thick with `out` of it paid
                      off. For a tape speed vt the reel turns at w = vt / r, and the tape is held with

                          T = B p / r                                                  (T in N, vt in m/s)

                      A reel with tape gone turns faster for the same tape speed, so its pump holds harder (as
                      1 / r^2), and its brake holds the tape at a shorter arm (as 1 / r): for one tape speed the hold
                      on the tape grows as 1 / r^3 as the reel empties, fivefold between a full reel and one with
                      290 m of tape off it (fourfold at a 290 m run-out, which takes 265 m off). The further she runs, the harder she is held for her speed: that is what lets
                      such a gear stop a heavy aircraft hardly further than a light one. (Left out, with the tape held
                      as T0 + c vt^2 whatever was on the reel, the run-out went nearly as her mass: 371 m for a
                      10.8 t fighter and 444 m for one of 13.5 t, where measured stops on such gear are 260 m at
                      8.8 t and 296 m at 14.7 t.)

       THE GEOMETRY   with her hook s metres past the pendant's line, each side is the long side of a right triangle,
                      s along the runway and `half` across it: d = sqrt(s^2 + half^2). Each tape has paid out
                      d - half; it runs at v s / d, where v is her speed; and each pulls back along her run with the
                      share s / d of its tension. Both together: F = 2 T s / d. At the moment she takes it (s = 0) the
                      tapes pull square across her and not back at all, and the pull comes on over the first few tens
                      of metres as the triangle lengthens: the geometry is its own soft start.

     The work the pull does on her is the heat in the four brake stacks, to the joule: the model has no other place for
     it to go.

     What is left out, and which way it errs. A real gear's control valve is worked by a cam as the reel turns, which
     shapes the pressure with the run-out as its makers chose; that profile is theirs and is not guessed here, so the
     pressure is the pump's own law and nothing more. The tape's end: with all of it off, the reel is down to its hub
     and holds at its hardest; a real tape is made fast to the hub, and what follows there is a break, which is not
     modelled. The pendant's weight and the shock of taking it up, the stretch of the nylon (which rolls a real aircraft
     back a little once she has stopped) and the swing an off-centre engagement gives her nose are not modelled; a hook
     taken off the centre-line is treated as if it were on it.

     The figures:
       half   26 m when a gear is made without one: a 45 m runway, the sheaves 3.5 m outside its edges (EST). B is
              set on that. The airfield lays its own gears with theirs 30 m out (airbase.ts cables.half), on which
              the design case below runs 295 m and not 290.
       p0, pS at wS, pMax
              175 psi standing; 2,000 psi at 780 rev/min of the reel; relieved at 2,725 psi. These are such a gear's
              own published settings (airfield guides give them for the type).
       reel   0.838 m to the outside of a full pack, 0.345 m of hub, a tape 366 m long and 5 mm thick. From two
              published sizes of the one gear, a 60 inch reel for a 950 ft run-out and a 66 inch reel for 1,200 ft: if
              each is full, the 76 m of tape between them fills the ring between the two radii, which makes the tape
              5 mm thick, and the hub is then what is left under 290 m of it. EST by that reasoning, and no better.
       B      the brake's torque for its pressure, set once, from one design point and nothing else: the gear alone (no
              drag, no tyres, no thrust) stops a 9 t fighter that takes it at 70 m/s in 290 m of run-out. Found by
              integrating the law above with the geometry in it: 30.8 N m of torque a psi. (It makes the standing
              hold on a full reel 6.4 kN a tape, enough between the two to hold either hooked type against her
              idle thrust, and 73 kN at the synchronised pressure.)
              The point is the builder's own (EST), and it matters: 290 m (950 ft) is the type's published run-out,
              but for its own design case, 18 t (40,000 lb) at the energy it is rated for, four times this one's. B
              is sized so that the field's fighters, a quarter of that energy, use the run-out the type is known
              by; at the type's own case this gear runs 410 to 470 m and has more tape out than its reel holds. A
              real gear's cam-worked valve is what lets one machine do both, and that profile is not guessed (above).
              So: right in shape for a fighter of 8 to 15 t, about half the capacity of the real thing for anything
              much heavier. UPDATE-CABLE-724.md has the figures.
       vMax   95 m/s: 185 knots (such gear is worked to about 180, and its cable is good for 190).
       rewind 1.5 m/s: the reels' engines wind a 300 m run-out back in about three minutes. */
  const ARREST = {
    half: 26, vMax: 95, rewind: 1.5,
    p0: 175, pS: 2000, wS: 780 * Math.PI / 30, pMax: 2725,
    reel: { R: .838, hub: .345, tape: 366, t: .005 },
    B: 30.8,
    design: { m: 9000, v: 70, run: 290 },
  };
  /* The radius the tape leaves a reel at, with `out` metres of it paid off (m). */
  function reelRadius(out        )         {
    const R = ARREST.reel;
    return Math.sqrt(R.hub * R.hub + Math.max(0, R.tape - out) * R.t / Math.PI);
  }
  /* One gear: where its pendant's middle lies and the runway's unit axis there; how far each sheave stands from the
     middle; its state ('ready' across the runway; 'engaged' with an aircraft running it out; 'out' once she has
     stopped, still on it; 'slack' with her hook lifted off and the pendant lying where she left it; 'rewinding'); the
     id of the aircraft on it and which way along the axis she was going (+1 or -1); her hook's travel past the
     pendant's line (`run`, m: the run-out); the tape off each reel (m), its speed (m/s) and tension (N); the oil's
     pressure at each brake (psi) and the radius the tape is leaving its reel at (m); the pull on her along her run
     (N), the work it has done on her (J) and the most it has been (N); where the pendant's middle is now (her hook,
     or where she left it); and where each hooked aircraft near it last was, to know a crossing. */
                    
                                                                           
                                                                                               
                                                                                                             
                                                                                         
   
  function arrestMake(o                                                                               )         {
    /* (an axis given by one part alone has nought for the other: it is +x only when neither is given, or `ay` alone
       would lie at 45 degrees. An axis of no length, or sheaves no way apart, would make every pull 0 / 0 and the
       books with it, so each gets the default instead) */
    const ax = o.ax ?? (o.ay == null ? 1 : 0), ay = o.ay ?? 0, l = Math.hypot(ax, ay), unit = l > 0;
    return { id: o.id, x: o.x, y: o.y, ax: unit ? ax / l : 1, ay: unit ? ay / l : 0,
      half: o.half != null && o.half > 0 ? o.half : ARREST.half,
      state: 'ready', by: null, dir: 0, run: 0, out: 0, v: 0, T: 0, p: 0, r: ARREST.reel.R, F: 0, E: 0, peak: 0, hook: null, was: {} };
  }
  /* Where her hook's shoe is on the ground when it is down: behind the mid-point of her main wheels, along her
     heading. Null for a type that has no hook. */
  function wingHook(p     )                                  {
    const K = GEAR[p.model], F            = p.fm;
    if (!K || !K.hook || !F || F.owner !== p) return null;
    const psi = F.gnd ? F.psi || 0 : p.angle || 0;
    return { x: F.x - K.hook.aft * DM.cos(psi), y: F.y - K.hook.aft * DM.sin(psi) };
  }
  /* Does her hook take the pendant on this step? Asked every step of a jet whose hook is down (p.hook). True on the
     step her hook's shoe crosses the pendant's line between the sheaves, going either way along the runway, with the
     gear ready and her wheels on the ground; the gear is then hers. A hook that crosses in the air passes over it.
     Above the gear's rated engaging speed the hook is not taken either. (What really happens then: the pendant is
     snatched from rest, the first shock in it rises with the engaging speed, and past the rating the pendant or the
     hook parts. That break is not modelled: the gear is left ready and she goes on unarrested.) */
  function arrestTake(sim     , g        , p     )          {
    const h = p.hook ? wingHook(p) : null, F            = p.fm;
    if (!h) return false;
    const s = (h.x - g.x) * g.ax + (h.y - g.y) * g.ay, e = (h.y - g.y) * g.ax - (h.x - g.x) * g.ay;
    const t = typeof sim.time === 'number' ? sim.time : 0, was = g.was[p.id], sp = Math.hypot(F.vx, F.vy);
    g.was[p.id] = { s, t };
    /* a crossing is the line passed between one step and the next: where she was a moment ago, not on another day */
    if (!was || Math.abs(t - was.t) > 1 || Math.abs(s - was.s) > 1 + sp) return false;
    const dir = was.s <= 0 && s > 0 ? 1 : was.s >= 0 && s < 0 ? -1 : 0;
    if (!dir || !F.gnd || Math.abs(e) > g.half || g.state !== 'ready' || sp > ARREST.vMax) return false;
    g.state = 'engaged'; g.by = p.id; g.dir = dir;
    g.run = 0; g.out = 0; g.v = 0; g.T = 0; g.F = 0; g.E = 0; g.peak = 0; g.hook = h;
    return true;
  }
  /* The pull on the aircraft that has the pendant, from where her hook is now: for wingRoll's `pull`. It also keeps
     the gear's books. Once she is slower than 0.05 m/s she has stopped and the gear is 'out'; it goes on holding her
     with the standing pressure's share (the law at no speed: 2 B p0 s / (r d)) until her hook is lifted off, or her
     idle thrust would walk her on down the runway with the tapes behind her. Nought for anyone else. */
  function arrestPull(sim     , g        , p     , dt        )         {
    const h = g.by === p.id && (g.state === 'engaged' || g.state === 'out') ? wingHook(p) : null, F            = p.fm;
    if (!h) return 0;
    const s = Math.max(0, g.dir * ((h.x - g.x) * g.ax + (h.y - g.y) * g.ay)), d = Math.hypot(s, g.half), k = s / d;
    /* the work the pull has done on her since it was last asked: the force she was given, over the way she has come */
    g.E += g.F * (s - g.run);
    g.run = s; g.out = d - g.half; g.hook = h;
    if (g.state === 'engaged' && Math.hypot(F.vx, F.vy) < .05) g.state = 'out';
    g.v = Math.max(0, g.dir * (F.vx * g.ax + F.vy * g.ay)) * k;
    /* each reel as it is now: its radius with this much tape gone, its speed, its oil's pressure, its hold on the tape */
    const w = g.v / (g.r = reelRadius(g.out)) / ARREST.wS;
    g.p = Math.min(ARREST.pMax, ARREST.p0 + (ARREST.pS - ARREST.p0) * w * w);
    g.T = ARREST.B * g.p / g.r;
    g.F = 2 * g.T * k;
    if (g.F > g.peak) g.peak = g.F;
    return g.F;
  }
  /* Her hook is lifted off the pendant (by hand, by the crash crew, or by her rolling back): the gear is nobody's, and
     the pendant lies slack where she left it until it is wound in. */
  function arrestFree(g        )       {
    if (g.state !== 'engaged' && g.state !== 'out') return;
    g.by = null; g.state = 'slack'; g.v = 0; g.T = 0; g.F = 0;
  }
  /* The reels wind the tapes back in, at their engines' rate. The pendant's middle comes back along the line it was
     drawn out on, as far as the tape still out allows (the same triangle, run backwards: slowly, then all at once as
     it straightens). True when the pendant lies across the runway again and the gear is ready; false while there is
     tape still out, or while an aircraft is still on it. */
  function arrestRewind(g        , dt        )          {
    if (g.state === 'ready') return true;
    if (g.state !== 'slack' && g.state !== 'rewinding') return false;
    const s0 = Math.sqrt(Math.max(0, (g.out + 2 * g.half) * g.out));
    g.state = 'rewinding'; g.out = Math.max(0, g.out - ARREST.rewind * dt);
    if (g.out <= 0) { g.state = 'ready'; g.dir = 0; g.run = 0; g.hook = null; return true; }
    const s1 = Math.sqrt((g.out + 2 * g.half) * g.out), k = s0 > 0 ? s1 / s0 : 0;
    g.run = s1;
    if (g.hook) g.hook = { x: g.x + (g.hook.x - g.x) * k, y: g.y + (g.hook.y - g.y) * k };
    return false;
  }

  /* ==== THE ROUNDS =================================================================================================== */

  /* A round, rocket or bomb flown forward from a point at a velocity, by the battle's own rules, until it meets the
     ground or `stop` says: each step it moves along its velocity with gravity's drop, then gravity takes its share of
     the velocity, then the drag (ballistics.js, in that order), a rocket's motor first (ordnance.js: its speed taken up
     to its burnout speed over the burn). Steps of dt (s), at most tMax (s). Returns where and when it ended, and how
     fast it was then going. The fire control's arithmetic, and the flight of the rounds beyond the map's edge. */
                                                                                                                         
  /* a drag curve's value at Mach M (straight lines between its points, flat beyond its ends) */
  function cdAt(c            , M        )         {
    if (M <= c[0][0]) return c[0][1];
    for (let i = 1; i < c.length; i++) if (M <= c[i][0]) { const a = c[i - 1], b = c[i]; return a[1] + (b[1] - a[1]) * (M - a[0]) / (b[0] - a[0]); }
    return c[c.length - 1][1];
  }
  /* (Windage) The drag on a round is the air's: it acts against the round's velocity THROUGH the air, v - w, w the air's
     own velocity where the round is. Quadratic, dv/dt = -k |v - w| (v - w), over dt: every round in the battle is dragged
     by this one rule (stepRound here, ballistics.js for every rifle, machine-gun and gun round), so a crosswind carries a
     round sideways by as much as it slows it. k = rho Cd A / 2m (per metre); the share taken in one step is never more
     than all of the relative speed. */
  function dragThrough(o     , w     , k        , dt        )       {
    const rx = o.vx - (w.x || 0), ry = o.vy - (w.y || 0), rz = o.vz - (w.z || 0), sp = Math.hypot(rx, ry, rz);
    if (sp > 1) { const f = Math.min(1, k * sp * dt); o.vx -= rx * f; o.vy -= ry * f; o.vz -= rz * f; }
  }
  /* (7.33) A finned rocket under thrust turns INTO the wind. Its fins sit behind its centre of pressure, so they swing
     its body into line with the air flowing past it, which comes from where the rocket is going less where the wind is
     going: its axis lies along v - w, and its motor pushes along its axis. In a crosswind the thrust therefore has a
     share upwind, and the rocket drifts INTO the wind while it burns (weathercocking: the reason an RPG-7 gunner is
     taught to aim off downwind, not up). Once the motor is out it is a dragged body like any other and the wind carries
     it downwind (dragThrough). The fins do not swing it at once: its axis takes the air's line by phi, which closes on
     all of it in the fins' time `fin` (s; EST 0.03, a short, stiff, fast body's swing), from 0 as it leaves the tube on
     the tube's line (`lead`: the seconds it has flown before its motor lights). The axis is v - phi w, so in still air
     it is the velocity and the motor is as it always was. The motor's own rule: it takes the speed up toward `to` over
     what is left of its burn; that gain, dv (m/s), is laid along the axis. Every rocket's motor in the battle runs by
     this (ordnance.js for the men's, stepRound for the fire computers' trials and the rounds beyond the map). */
  function thrustThrough(o     , w     , m       , dt        )       {
    const burn = Math.min(dt, m.burn - m.spent);
    m.spent += burn;
    const sp = Math.hypot(o.vx, o.vy, o.vz);
    if (sp < 1) return;
    const wanted = Math.min(m.to, sp + (m.to - sp) * (burn / Math.max(.05, m.burn - m.spent + burn)));
    const fin = m.fin && m.fin > 0 ? m.fin : 0.03;
    if (m.phi == null) m.phi = 1 - DM.exp(-(m.lead || 0) / fin);
    m.phi = 1 - (1 - m.phi) * DM.exp(-burn / fin);
    const wx = w ? (w.x || 0) * m.phi : 0, wy = w ? (w.y || 0) * m.phi : 0, wz = w ? (w.z || 0) * m.phi : 0;
    if (!(wx || wy || wz)) { const f = wanted / sp; o.vx *= f; o.vy *= f; o.vz *= f; return; }
    const ax = o.vx - wx, ay = o.vy - wy, az = o.vz - wz, al = Math.hypot(ax, ay, az) || 1, dv = wanted - sp;
    o.vx += dv * ax / al; o.vy += dv * ay / al; o.vz += dv * az / al;
  }
  /* the air a round asks for where it is now (`o.air`, below) */
  function airAt(sim     , o     )      {
    const A = root.CinderAir;
    return o.air === true ? (A && A.wind ? A.wind(sim, o.x, o.y, o.z, sim.time + (o.t0 || 0) + o.t) : { x: 0, y: 0, z: 0 })
      : typeof o.air === 'function' ? o.air(o.x, o.y, o.z) : o.air;
  }
  /* The air's state where a round is (its density and speed of sound): the battle's one air at its height, or what a met
     message gives when a fire computer flies its trial on one (`o.air.thermo`, shells.ts), or the standard day for a
     round flown with no battle (a sight's table); null with S.oneAirModel off. Read at the battle's moment: over a
     shell's minute of flight the air's temperature moves by hundredths of a kelvin. */
  function roundAir(sim     , o     )      {
    const A = root.CinderAir;
    if (!A || !A.airOf || !A.ONE || A.ONE.on === false) return null;
    if (typeof o.air === 'function' && o.air.thermo) return o.air.thermo(o.z, AS);
    return sim ? A.airOf(sim, o.z, AS) : A.at(o.z, 0, AS);
  }
  function stepRound(sim     , o     , dt        ) {
    const m               = o.motor || null;
    if (m && m.spent < m.burn && o.t >= m.startAt - 1e-9) thrustThrough(o, o.air ? airAt(sim, o) : null, m, dt);
    o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt - 4.905 * dt * dt;
    o.vz -= 9.81 * dt;
    /* (Overhead 7.29) A round that asks for the air (`o.air`) is dragged by its velocity THROUGH the air, not over the
       ground: the battle's one wind where it is (air.ts wind: the field near the ground, the profile above), or a wind
       given (a fire computer's assumption: the wind measured at the aircraft, carried all the way down). A slow, draggy
       round (a retarded bomb's fall ends at about 85 m/s) drifts with the wind; the pipper that assumed the wind at the
       jet misses by what the wind did differently on the way down. */
    if (o.drag && o.air) {
      /* (`air` a function: a wind someone believes, by place, such as a met message's layers) */
      const w = airAt(sim, o);
      const rx = o.vx - (w.x || 0), ry = o.vy - (w.y || 0), rz = o.vz - (w.z || 0), sp = Math.hypot(rx, ry, rz);
      /* (a shell's drag coefficient by its Mach number, `o.cd`: [[M, Cd / Cd at rest], ...]; it rises steeply through the
         speed of sound, where the shock waves form, and falls slowly beyond. The Mach number is its speed through the air
         over the air's own speed of sound there: 340 m/s on a standard day at sea level, 325 at -10 C, 300 at 10 km) */
      /* (and every round's drag, k = rho0 Cd A / 2m at the standard sea level's density, scaled by the air's density where
         it is: thinner as it climbs, thicker on a cold day; a gun's shell at full charge tops out near 5 km, where the air
         is six tenths as dense. Until 7.38 only a round with a drag curve thinned, and through flight.ts's own air.) */
      const A = roundAir(sim, o);
      const kc = A ? (o.cd ? cdAt(o.cd, sp / A.a) : 1) * A.sigma : o.cd ? cdAt(o.cd, sp / 340) * OLD(o.z) / 1.225 : 1;
      dragThrough(o, w, o.drag * kc, dt);
    } else if (o.drag) {
      const sp = Math.hypot(o.vx, o.vy, o.vz);
      if (sp > 1) { const A = roundAir(sim, o), f = Math.max(0, 1 - o.drag * (A ? A.sigma : 1) * sp * dt); o.vx *= f; o.vy *= f; o.vz *= f; }
    }
    o.t += dt;
  }
  /* `through`: fly on through the ground (a trial round flown to a target's range, ground or no ground) */
  function flight(sim     , from    , vel    , drag        , motor              , dt        , tMax        ,
    stop                      , through          , air      , cd                    )                                                                                                      {
    const o      = { x: from[0], y: from[1], z: from[2], vx: vel[0], vy: vel[1], vz: vel[2], drag, t: 0, air: air || null, cd: cd || null,
      motor: motor ? { to: motor.to, burn: motor.burn, startAt: motor.startAt, spent: motor.spent, fin: motor.fin, lead: motor.lead, phi: motor.phi } : null };
    let hit = false;
    while (o.t < tMax) {
      const px = o.x, py = o.y, pz = o.z;
      stepRound(sim, o, dt);
      if (stop && stop(o)) {
        /* back along the last step to where it crossed the stop (a plane: stop's own measure, linear over a step) */
        if (o.stopK != null) { const k = o.stopK; o.x = px + (o.x - px) * k; o.y = py + (o.y - py) * k; o.z = pz + (o.z - pz) * k; o.t -= dt * (1 - k); }
        break;
      }
      if (through) continue;
      const g = ground(sim, o.x, o.y);
      if (o.z <= g) {
        /* back along the last step to where it met the ground */
        const g0 = ground(sim, px, py), a = pz - g0, b = o.z - g, k = a - b > 1e-9 ? a / (a - b) : 1;
        o.x = px + (o.x - px) * k; o.y = py + (o.y - py) * k; o.z = pz + (o.z - pz) * k; o.t -= dt * (1 - k);
        hit = true; break;
      }
    }
    return { x: o.x, y: o.y, z: o.z, t: o.t, vx: o.vx, vy: o.vy, vz: o.vz, ground: hit };
  }

  /* The collective that gives a thrust T (N): the blades' pitch found by halving. `level`: as it would be holding its
     height with its rotor level at the speed it has along the ground (no climb or sink in the inflow, the axis upright):
     what a hand taking over sets (stick.ts), and the cockpit's hover mark with its own axis (levelAxis false). (Worked out
     at the sink it had, it was the pitch that lifts that much with the air coming up through the disc: taken in a diving
     run, 0.13, and the aircraft sank at 12 m/s.) */
  function collectiveFor(sim     , h     , T        , level                            )         {
    /* (read only: the flight state the aircraft has, made only if it has none; the page asks this for its hover mark) */
    const S = ROTOR[h.kind] || ROTOR.h60, F = h.fm && h.fm.owner === h ? h.fm : rotorState(sim, h), r = rho(F.z, sim);
    const U     = level && level.axis ? [0, 0, 1] : axes(F.yaw, F.th, F.ph).U, v     = [F.vx, F.vy, level ? 0 : F.vz];
    let lo = 0, hi = 1;
    for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (bladeThrust(S, pitchOf(S, mid), U, v, r) < T) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  root.CinderFlight = { dragThrough, thrustThrough, rho, powerAvail, ground, axes, toWorld, wrap, ROTOR, WING, BLADE, derived, pitchOf, bladeThrust, collectiveFor, powerFor, thrustFor, rotorState, rotorStep, rotorFly, ETA, spinStep, rotorSpeed: RS,
    inducedOf, tiltGeo, discAxis, fOf, wingCoef, stallOf, wingForce, tiltTrim, trimLevel, corridorOf, convertAt, stopSpeed, groundClear, MARGIN, NAC_UP, WK,
    groundFactor, hubOver, slopeOf, massOf, rotorSettle, onWheels, legsStep, restOf, legReach, wheelRolled,
    wingState, wingStep, wingAxes, pathAxes, flight, stepRound, seedOf, rand, wander, handGain,
    GEAR, MU, WET, reelRadius, wingPark, wingRoll, wingLift, wingDown, wingTouch, wingStall,
    ARREST, arrestMake, arrestTake, arrestPull, arrestFree, arrestRewind, wingHook };
  if (typeof module !== 'undefined') module.exports = root.CinderFlight;
})(typeof globalThis !== 'undefined' ? globalThis : this);

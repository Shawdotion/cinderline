/* GENERATED from src/canopies.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* canopies.ts (Green light 7.354): a body falling through the battle's air, and the canopy that stops it.

   This file is the physics alone. It knows nothing of the battle: it is handed the air's density, gravity and the wind
   at two points, and moves a flight on by a step. The battle (paratroopers.ts) owns the men, the aircraft and the
   ground; the page (canopy-fx.ts) draws the cloth. A test, the navigator working out his release point and the battle
   itself all fly the same code.

     THE BODY      A falling man is a mass with a drag area. Drag is 1/2 rho CdA V^2 against his motion through the air,
                   so he stops gaining speed where it equals his weight: V = sqrt(2 m g / (rho CdA)). Nothing else sets a
                   free fall's speed, and the same line gives 50 m/s for a man lying on the air and 6 m/s for the same man
                   under ninety square metres of cloth. His drag area comes from his own stature and breadth, his
                   attitude and the bulk of what he carries.
     THE LINES     From the moment the canopy is pulled clear there are two bodies: the load, and the canopy's centre, on
                   lines that stretch (nylon gives about 3 % at the rated load, EST) and cannot push. The snatch as they
                   come taut, the opening shock and the swing under the canopy are what two masses on a spring do.
     FILLING       A canopy fills by swallowing air through its mouth, so what it needs is a distance run: so many of its
                   own diameters (Knacke's filling constant, by type). The published rule is in time, and it is the one
                   kept here: the time to run that distance at the speed the canopy had when the air first came in at
                   its mouth. (Taken as a distance along the path really flown, a man's canopy took nine seconds to fill
                   in place of four, because he slows as it opens: a canopy's last half opens faster than the air it
                   meets can account for.) Its drag area grows as that time's square, a cube where a slider holds the
                   mouth. A canopy pulled out ahead of a man leaving an aircraft streams back over him first, and fills
                   only once its mouth faces the air.
     THE AIR IT    An open canopy carries air with it: the air inside and some of the air around, more than the cloth
     CARRIES       weighs by twenty times and often more than the man. It has no weight (it floats in the air round it)
                   but it has inertia, so it is what gives the canopy its slow swing; and taking it up during the filling
                   is a force of its own (the air's mass gained each second times the speed), which is why a canopy opened
                   fast hits hard.
     ROUND         A round canopy's drag is along its motion through the air. Some rounds are unsteady straight down: the
                   flow leaves one side of the skirt and the canopy sidles off, more the further it leans, up to an angle
                   of its type (a flat circular 15 degrees and more, an extended skirt about 12, a cruciform nothing).
                   Here that is a push along the canopy's own sideways motion that fades at the type's angle, so a T-10
                   swings and a T-11 hangs still, and the swing's size and period come from the two bodies. A steerable
                   round has gores cut out at the back: a push along its heading, sized from its published forward speed.
     WING          A ram-air canopy is a wing of low aspect ratio. Its chord is rigged nose-down to the lines, so its
                   angle of attack is the glide angle less the rigging angle, plus however far the man has swung forward
                   under it. Lift rises with that angle to the stall and falls away after it; the brakes add lift and
                   drag like a flap. The glide, the turn (the wing banks because the man swings out), the dive after a
                   turn and the flare (the brakes slow the wing, the man swings forward, the angle of attack rises and
                   the sink is traded for speed, for a moment) are not written anywhere: they are what the wing and the
                   weight under it do.

     TWISTS        A man who leaves the door turning goes on turning while his canopy, still in its bag and then
                   streaming, cannot turn with him: the lines twist by however far he has turned by the time the cloth
                   takes his weight. Under load they come undone as he kicks round the other way, a bifilar spring
                   helping over the last half turn; past a couple of turns the wrap reaches the mouth and the canopy
                   cannot fill all the way. (Long way down)
     ITS AIR       An open round keeps its shape only while air comes in at its mouth: in the wake of a canopy below it
                   the air there goes down with that canopy, and with too little coming in the cloth falls in, to fill
                   again over its own run once it is clear. A reserve is a second, smaller round on the man's chest:
                   its drag is on him, from the moment it is thrown out, filling over a run of its own.
     CLUSTERS      Big loads come down under several cargo canopies at once. Each fills as one canopy does, and
                   together they lose a little to each other's air (a cluster's efficiency, EST), so a cluster is the
                   one canopy's figures multiplied, less that.

   The rigs' figures are their published ones where there is one (areas, weights, rates of descent at a stated load);
   every coefficient is derived from those at load, so a heavier man or thinner air gives the speed the physics says.
   What is estimated is marked EST. Decided 2026-12-13: a rig is anchored on its published rate of descent, and the
   drag coefficient is whatever that makes it, in place of a textbook coefficient that disagreed with the rate. */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  const G0 = 9.80665, RHO0 = 1.225, DEG = Math.PI / 180;
  const clamp = (x        , a        , b        )         => (x < a ? a : x > b ? b : x);

  /* ---- the rigs --------------------------------------------------------------------------------------------------------
     kind       'round' or 'wing'
     S0, D0     the cloth's area (m^2) and the nominal diameter that area makes as a circle (m)
     Dp         the diameter it shows inflated (m); a wing's span and chord instead
     len        from the harness to the canopy's centre, lines taut (m)
     pay        what must pay out before the canopy is free of its bag: lines and the canopy's own length (m)
     canKg      the canopy and its lines (kg): what flies above; kg: the whole system on the man, reserve and harness too
     rated      a published steady state: all-up mass (kg), rate of descent and forward speed (m/s) at sea level
     fill       [filling distance in nominal diameters, the growth's power]; a wing's distance is in sqrt(S0), and long:
                its slider holds it shut while the speed comes off (EST from an opening of three to four seconds)
     wobble     the angle a round sidles off to (degrees); 0 hangs still
     turn       how fast it comes round with a toggle full down (degrees a second); 0 cannot be steered
     slip       a plain round's glide with a riser pulled down, as a share of its drag (EST)
     pc         the pilot chute's drag area (m^2) for one pulled in free fall; drogue: a stabilising drogue's
     lineN      suspension lines (for the drawing), gores or cells
     max        (Long way down) the most it is rated to carry: a man's exit weight, his rig in it (kg); a cargo
                canopy's suspended load
     res        a man's reserve: a round on his chest, its cloth (m^2) and drag coefficient; or the rig it is, a whole
                second canopy of its own, let out once the main has been cut away                                         */
                 
                                                                                                                   
                                                                                                        
                                                                                                         
                                                                                                  
                                                                                                                                    
                                                           
                                                                                                                                  
   
  const RIGS                      = {
    /* T-11: the cruciform personnel canopy with a slider. 28 % more cloth than the T-10D; 5.8 m/s (19 ft/s) at 181 kg
       (400 lb) all-up; main 17 kg and reserve 7 kg. The slider holds the mouth, so it opens over a count of six. */
    t11: { id: 't11', name: 'T-11', kind: 'round', S0: 114.4, D0: 12.07, Dp: 8.5, len: 8.6, pay: 14.4, canKg: 11, kg: 24,
      rated: { kg: 181, sink: 5.8, fwd: 0 }, fill: [14, 3], wobble: 0, turn: 0, slip: .22, pc: 0, drogue: 0, lineN: 28, gores: 28, cross: true,
      tint: [.36, .40, .30], max: 181, res: { S0: 65, cd: .85 } },   // (its reserve, the T-11R: area and coefficient EST)
    /* T-10D: the 35 ft parabolic extended-skirt canopy, 30 lines of 7.8 m. 7.0 m/s (23 ft/s) at 163 kg (360 lb), 5.8 m/s
       at 113 kg; 14 kg with its harness and a 6 kg reserve. It swings. */
    t10: { id: 't10', name: 'T-10D', kind: 'round', S0: 89.4, D0: 10.67, Dp: 7.5, len: 8.9, pay: 13.8, canKg: 6.5, kg: 20,
      rated: { kg: 163, sink: 7.0, fwd: 0 }, fill: [10, 2], wobble: 12, turn: 0, slip: .3, pc: 0, drogue: 0, lineN: 30, gores: 30,
      tint: [.34, .38, .27], max: 163, res: { S0: 42, cd: .8 } },    // (the 24 ft reserve; its coefficient EST)
    /* MC-6: the steerable round (the SF-10A canopy): gores cut out behind drive it forward at about its own rate of
       descent, and a toggle brings it round in five seconds. Diameter and area EST. */
    mc6: { id: 'mc6', name: 'MC-6', kind: 'round', S0: 74.7, D0: 9.75, Dp: 6.8, len: 8.0, pay: 12.9, canKg: 5.5, kg: 20,
      rated: { kg: 163, sink: 5.2, fwd: 4.6 }, fill: [10, 2], wobble: 0, turn: 72, slip: 0, pc: 0, drogue: 0, lineN: 28, gores: 28,
      tint: [.33, .37, .28], max: 181, res: { S0: 65, cd: .85 } },
    /* D-6 series 4: 83 m^2 on 28 lines of 9 m; a 1.5 m^2 drogue steadies the fall for three seconds or more and then
       draws the main. 5 m/s at 120 kg; 11.5 kg, and a 5 kg reserve. Those three seconds are forty metres fallen
       before the main begins, so it is not dropped from under 200 m (`low`). */
    d6: { id: 'd6', name: 'D-6', kind: 'round', S0: 83, D0: 10.28, Dp: 6.9, len: 9.8, pay: 14.2, canKg: 6, kg: 16.7, low: 200,
      rated: { kg: 120, sink: 5.0, fwd: 0 }, fill: [9, 2], wobble: 9, turn: 0, slip: .3, pc: .9, drogue: .9, lineN: 28, gores: 28,
      tint: [.78, .78, .72], max: 140, res: { S0: 50, cd: .8 } },    // (140 kg its published flying weight; the reserve EST)
    /* a ram-air military canopy of the MC-4 and RA-1 kind: 33 m^2, nine cells. Glide near three to one at 163 kg (EST
       between the published figures of the two). */
    ram: { id: 'ram', name: 'ram-air', kind: 'wing', S0: 33.4, D0: 6.52, Dp: 9.3, span: 9.3, chord: 3.6, AR: 2.6, len: 6.4, pay: 7,
      canKg: 5.5, kg: 23, rated: { kg: 163, sink: 3.9, fwd: 11.5 }, fill: [35, 4], wobble: 0, turn: 60, slip: 0, pc: .46, drogue: 0,
      lineN: 40, gores: 9, tint: [.20, .22, .20], max: 204, res: 'ram' },   // (the RA-1's 450 lb; its reserve a second wing of the same size)
    /* G-12E: the 64 ft flat circular cargo canopy, 64 lines of 15.5 m, 59 kg. 8.5 m/s (28 ft/s) under 998 kg (2,200 lb):
       that rate makes its drag coefficient 0.74, the textbook's figure for a flat circular. */
    g12: { id: 'g12', name: 'G-12E', kind: 'round', S0: 299, D0: 19.5, Dp: 13.1, len: 17.8, pay: 26.4, canKg: 45, kg: 59,
      rated: { kg: 1057, sink: 8.5, fwd: 0 }, fill: [8, 2], wobble: 15, turn: 0, slip: 0, pc: 0, drogue: 0, lineN: 64, gores: 64, cargo: true,
      tint: [.40, .42, .30], max: 998 },
    /* G-14: the 34 ft cargo canopy, 17 kg, for a door bundle: 7.5 m/s under 227 kg (500 lb). */
    g14: { id: 'g14', name: 'G-14', kind: 'round', S0: 84.3, D0: 10.36, Dp: 7.0, len: 9.6, pay: 14.7, canKg: 12, kg: 17,
      rated: { kg: 244, sink: 7.5, fwd: 0 }, fill: [8, 2], wobble: 8, turn: 0, slip: 0, pc: 0, drogue: 0, lineN: 32, gores: 32, cargo: true,
      tint: [.42, .44, .32], max: 227 },
    /* (Long way down) G-11B: the 100 ft cargo canopy for a platform, 113 kg with its lines, 120 gores: 8.5 m/s (28 ft/s)
       under 2,268 kg (5,000 lb), which makes its drag coefficient 0.69. Its skirt is reefed for the first seconds, so
       it fills slowly for its size (EST: a run of twelve diameters). Hung in clusters (clusterOf). */
    g11: { id: 'g11', name: 'G-11B', kind: 'round', S0: 730, D0: 30.5, Dp: 20.4, len: 30, pay: 48, canKg: 113, kg: 128,
      rated: { kg: 2381, sink: 8.5, fwd: 0 }, fill: [12, 2], wobble: 15, turn: 0, slip: 0, pc: 0, drogue: 0, lineN: 120, gores: 120, cargo: true,
      tint: [.42, .44, .32], max: 2268 },
    /* (Long way down) the other way to land a vehicle: one round far too small to land it, and rockets that stop it at
       the ground, fired from a probe hanging under the platform (the platform's own, paratroopers.ts). The canopy only
       steadies the fall: a flat round of 540 m^2 (EST) at the textbook's 0.75 brings 7,160 kg down at 16.8 m/s. */
    prs: { id: 'prs', name: 'PRS-540', kind: 'round', S0: 540, D0: 26.2, Dp: 17.6, len: 27, pay: 42, canKg: 160, kg: 190,
      rated: { kg: 7160, sink: 16.8, fwd: 0 }, fill: [10, 2], wobble: 12, turn: 0, slip: 0, pc: 0, drogue: 0, lineN: 104, gores: 104, cargo: true,
      tint: [.80, .80, .74], max: 9500 },
  };

  /* What does not come with a rig (EST unless said). */
  const MODEL = {
    on: true,
    sub: { fill: 240, open: 120 }, /* steps a second of the two bodies: the lines are stiff, most of all while it opens */
    stretch: .03,                  /* nylon lines: 3 % longer at the rated load */
    lineDamp: .3,                  /* the share of critical damping in the lines (nylon gives a good deal back as heat) */
    tau: .03,                      /* the drag area of a canopy streaming, as a share of it full */
    crown: .35,                    /* a round canopy's drag with the air on its crown, as a share: it caves in */
    air: 1.0,                      /* the air a round carries, as a share of the half-sphere it fills */
    wobbleSlope: .2,               /* an unsteady round's push per radian of lean, straight down, over its drag */
    staticLine: 4.6,               /* the static line (m): 15 ft */
    /* the wing's section: lift a radian of angle of attack (a low aspect ratio's), the angle of no lift, the stall and
       how sharp it is, what the brakes add, and the plate it becomes past the stall */
    wing: { e: .85, zero: -6 * DEG, stall: 12.5 * DEG, soft: 4 * DEG, neg: -9 * DEG, brakeLift: .40, brakeDrag: .22, brakeStall: -3 * DEG, plate: 1.25, side: .7,
      body: .7 },                  /* the man's own drag area inside a wing's published glide (m^2) */
    wake: .4,                      /* the air's push on a pilot chute thrown into a falling man's own wake, as a share */
    cells: .6,                     /* a wing is only a bundle of cloth until its cells are this full: no lift before, all of it when full */
    yawLag: .5,                    /* seconds for a canopy to take up a turn */
    /* a man's drag area (m^2) at the standard build, by attitude, and what a kilogram of kit adds to the two-thirds */
    body: { arch: .50, tuck: .58, hang: .60, tumble: .55, head: .28, kit: .0103 },
    /* (Long way down) twists: how long a man's turn in the air takes to die away on its own (s); the bifilar spring
       that undoes the last half turn of them under load (1/s); the twist (rad) past which the wrap reaches the mouth,
       and the twist at which it holds the canopy to its least (a share of full) */
    twist: { tau: 2.0, spring: .8, choke: 4 * Math.PI, full: 7 * Math.PI, least: .3 },
    /* a round's air: below this share of the airspeed it flies at, for this long (s), its cloth falls in, taking this
       long (s) to fall to the least it keeps; it fills again once the air is back past the second share */
    collapse: { lo: .45, hi: .6, t: .3, fold: .8, least: .12 },
    reserveFill: 6,                /* a reserve's filling run, in its own diameters */
    cluster: [.92, .86],           /* the efficiency of a cluster of two or three canopies, and of more (EST) */
    /* (Open sky) the lines and the cloth as things a round can meet. Where they are: the risers' tops over the load
       (m), the skirt's radius and the mouth's depth under the canopy's middle (shares of half its open breadth), the
       dome's height over its mouth (a share of the skirt's radius), all as the canopy is drawn (canopy-fx.ts). What a
       cut line costs (EST): the skirt between its neighbours rides up and that share of the mouth holds no air, half
       of it for one line alone and a quarter more for each line cut beside it, until the whole of a freed span is
       lost; the air spilling out there drives the canopy the other way, with this share of the lost drag; a wing
       loses this share of a line's part of it and drags on the side that lost it. And the least a canopy shows with
       every line gone: a streamer. */
    lines: { riser: .6, skirt: .955, mouth: .34, dome: .85, free: [.5, .25], spill: .5, wing: .6, least: .05 },
  };

  /* ---- a rig's coefficients, from its published state -------------------------------------------------------------- */
                  
                                                                                                            
                                                                                       
                                                                                     
                                 
   
  const COEF                       = {};
  const WC = { cl: 0, cd: 0 };
  /* The wing's lift and drag at an angle of attack (rad) and a brake setting (0 to 1). Attached, lift is a straight
     line in the angle and the brakes shift it up like a flap; past the stall the wing is a plate, whose force is square
     to it. One runs into the other over a few degrees. */
  function wingCoef(c      , alpha        , brake        , o                            )       {
    const W = MODEL.wing, sa = DM.sin(alpha), ca = DM.cos(alpha);
    const cla = c.lift * (alpha - c.zero) + W.brakeLift * brake;
    const cda = c.cd0 + W.brakeDrag * brake * brake + cla * cla * c.ind;
    /* stalled, a wing this short is a plate with the air rolling round its tips: its force, square to it, grows as the
       root of the sine, so the lift holds on a plateau in place of falling off a cliff */
    const cn = W.plate * (sa < 0 ? -Math.sqrt(-sa) : Math.sqrt(sa));
    const clp = cn * ca + .5 * W.brakeLift * brake * (ca > 0 ? ca : 0), cdp = c.cd0 + cn * sa;
    const top = W.stall + W.brakeStall * brake;
    let s = clamp((top + W.soft - alpha) / (2 * W.soft), 0, 1); s = s * s * (3 - 2 * s);
    let n = clamp((alpha - W.neg + W.soft) / (2 * W.soft), 0, 1); n = n * n * (3 - 2 * n);
    const a = s * n;
    o.cl = a * cla + (1 - a) * clp; o.cd = a * cda + (1 - a) * cdp;
  }
  function coefOf(r     )       {
    let c = COEF[r.id]; if (c) return c;
    const W = r.rated.kg * G0, V = Math.sqrt(r.rated.sink * r.rated.sink + r.rated.fwd * r.rated.fwd);
    c = { cdS: 0, cgS: 0, slipS: 0, wS: 0, st2: 1, k: W / (MODEL.stretch * r.len), len: r.len, canKg: r.canKg, airKg: 0,
      fillRun: 0, p: r.fill[1], turn: r.turn * DEG, wing: r.kind === 'wing', S0: r.S0, lift: 0, zero: 0, cd0: 0, ind: 0, rig: 0, vTrim: V,
      resS: 0, resRun: 0 };
    /* (Long way down) a reserve: a round straight down, its drag area what its published rate makes it */
    if (r.res && typeof r.res === 'object') { c.resS = r.res.cd * r.res.S0; c.resRun = MODEL.reserveFill * Math.sqrt(4 * r.res.S0 / Math.PI); }
    if (c.wing) {
      /* a steady glide: lift W cos(g) and drag W sin(g) at the glide angle g. The published glide has the man's own
         drag in it, so that comes off the wing's. The lines lie along the force on the wing alone (the man's drag
         pulls at their other end), so the rigging angle is that force's lean less the angle of attack the section
         needs for the lift. */
      const g = DM.atan2(r.rated.sink, r.rated.fwd), q = .5 * RHO0 * V * V * r.S0, AR = r.AR || 2.5;
      const cl = W * DM.cos(g) / q, cd = W * DM.sin(g) / q;
      c.lift = 2 * Math.PI * AR / (AR + 2) * .8; c.zero = MODEL.wing.zero; c.ind = 1 / (Math.PI * MODEL.wing.e * AR);
      const cdw = cd - MODEL.wing.body / r.S0;
      c.cd0 = cdw - cl * cl * c.ind; c.rig = DM.atan2(cdw, cl) - (c.zero + cl / c.lift);
      c.fillRun = r.fill[0] * Math.sqrt(r.S0);
      /* the air in its cells: about a seventh of the chord thick, six tenths full of section */
      c.airKg = RHO0 * .084 * (r.chord || 3.6) * r.S0;
    } else {
      /* straight down the drag carries the weight; a driven round flies at the angle its drive holds against its drag */
      c.cdS = 2 * W / (RHO0 * V * r.rated.sink); c.cgS = c.cdS * r.rated.fwd / V; c.slipS = c.cdS * r.slip;
      if (r.wobble > 0) {
        /* the push along its own sideways motion is the drag and a little more at no lean, and fades to nothing at the
           angle where what is left over is the drag: there the canopy neither gains nor loses */
        const s0 = MODEL.wobbleSlope * c.cdS; c.wS = c.cdS + s0;
        const st = DM.sin(r.wobble * DEG); c.st2 = st * st * c.wS / s0;
      }
      /* (a cluster fills as each of its canopies does, and carries all their air) */
      c.fillRun = r.fill[0] * (r.D1 || r.D0);
      const rp = r.Dp / 2; c.airKg = MODEL.air * RHO0 * (2 / 3) * Math.PI * rp * rp * rp * (r.n || 1);
    }
    COEF[r.id] = c; return c;
  }

  /* The share of its drag area a canopy shows, a share x of the way through its filling: the square of that for a
     plain round, a higher power where a slider holds the mouth shut while the speed comes off. */
  function shown(c      , x        )         {
    if (x >= 1) return 1;
    let a = x * x; if (c.p >= 3) a *= x; if (c.p >= 4) a *= x;
    return MODEL.tau + (1 - MODEL.tau) * a;
  }

  /* ---- the body ------------------------------------------------------------------------------------------------------ */

  /* A man's drag area (m^2) in an attitude: his own build's share of the standard man's, and his kit's bulk (a load's
     face grows as its mass to the two-thirds). stature (m), breadth (his body's breadth over the standard's), loadKg. */
  function bodyArea(attitude        , stature         , breadth         , loadKg         )         {
    const B      = MODEL.body, a = B[attitude] || B.tumble, k = (stature && stature > 0 ? stature / 1.75 : 1) * (breadth && breadth > 0 ? breadth : 1);
    return a * k + (loadKg && loadKg > 0 ? B.kit * DM.pow(loadKg, 2 / 3) : 0);
  }
  /* Where drag equals weight (m/s). */
  function terminal(massKg        , area        , rho        , g         )         {
    return Math.sqrt(2 * massKg * (g || G0) / (Math.max(1e-9, rho) * Math.max(1e-6, area)));
  }

  /* A rig's steady state under a load: all-up mass (kg), the air's density, the brakes (a wing's). Returns the rate of
     descent, the forward speed and the airspeed (m/s). The battle and the navigator plan with this; the flight itself is
     never set to it. */
  function steady(r     , allUpKg        , rho        , brake         , g         , bodyArea         )                                                          {
    const c = coefOf(r), W = allUpKg * (g || G0);
    if (c.wing) {
      /* the wing hangs where the force on it lies along the lines: its angle of attack is the glide angle less the
         rigging angle. Found by halving, on the flying side of the stall; a wing braked past that has only the
         stalled answer. */
      const b = brake || 0, extra = (bodyArea === undefined ? MODEL.wing.body : bodyArea) / c.S0;
      const off = (a        )         => { wingCoef(c, a, b, WC); return a + c.rig - DM.atan2(WC.cd, WC.cl); };
      let lo = c.zero + 1 * DEG, hi = MODEL.wing.stall + MODEL.wing.brakeStall * b;
      if (off(hi) < 0) { lo = hi; hi = 80 * DEG; }
      for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (off(mid) < 0) lo = mid; else hi = mid; }
      const a = (lo + hi) / 2; wingCoef(c, a, b, WC);
      const cd = WC.cd + extra, cr = Math.sqrt(WC.cl * WC.cl + cd * cd), V = Math.sqrt(2 * W / (rho * c.S0 * cr)), gl = DM.atan2(cd, WC.cl);
      return { sink: V * DM.sin(gl), fwd: V * DM.cos(gl), V, alpha: a };
    }
    const s = c.cgS / c.cdS, co = Math.sqrt(1 - s * s), V = Math.sqrt(2 * W / (rho * c.cdS * co));
    return { sink: V * co, fwd: V * s, V, alpha: 0 };
  }

  /* ---- a flight -------------------------------------------------------------------------------------------------------- */
  const FALL = 0, LINE = 1, FILL = 2, OPEN = 3;
                    
                                          
                                                                                                                               
                                                                                                          
                                                                                                                              
                                                                                                                                
                                                                                                          
                                                            
                                                                            
                                                                                                                 
                                                                                                                    
                                                                                                                       
                                                                                                                      
                                                              
                                                                                                                  
                                                                                                                   
                                
                                                                                                                       
                                                                     
                
                                                                                                                  
                                                                                                                        
                                                                    
                                           
                                                                                                                     
                                                                                                                  
                                           
                 
   
                                                                                                                     

  /* A flight begun: the load at a point over the datum with a velocity, hanging mass and drag area. */
  function fresh(rigId        , x        , y        , z        , vx        , vy        , vz        , massKg        , area        )         {
    return { rig: rigId, stage: FALL, t: 0, x, y, z, vx, vy, vz, cx: x, cy: y, cz: z, cvx: vx, cvy: vy, cvz: vz, m: massKg, area,
      fill: 0, fillT: 0, air: 0, gain: 0, line: false, ax: 0, ay: 0, az: 0, avx: 0, avy: 0, avz: 0, pay: 0, sep: 0, sepv: 0, wait: 0, drogue: 0,
      heading: 0, yaw: 0, brake: 0, turn: 0, slip: 0, tension: 0, gNow: 0, gPeak: 0, stretchAt: -1, openAt: -1, lost: 0, zExit: z,
      spin: 0, twist: 0, kick: 0, cap: 1, lull: 0, res: -1, resT: 0, resA: 0, press: 0, cut: false, pcA: 0, torn: 0, spx: 0, spy: 0, face: NaN };
  }
  /* (Long way down) how far a canopy twisted by `twist` (rad) can fill: all of it until the wrap reaches its mouth */
  function capOf(twist        )         {
    const T = MODEL.twist, a = twist < 0 ? -twist : twist;
    return a <= T.choke ? 1 : Math.max(T.least, 1 - (a - T.choke) / (T.full - T.choke) * (1 - T.least));
  }
  /* The reserve thrown out: from now its drag is on him, filling over its own run. False if there is none or it is out. */
  function reserve(f        )          {
    const r = RIGS[f.rig]; if (!r || !r.res || typeof r.res !== 'object' || f.res >= 0) return false;
    f.res = 0; f.resT = 0; return true;
  }
  /* A reserve's filling for dt at the speed its man goes through the air (m/s), and the drag it shows him (m^2): a
     round's square law over its run. */
  function reserveStep(f        , dt        , V        )       {
    if (f.res < 0) { f.resA = 0; return; }
    const c = coefOf(RIGS[f.rig]);
    if (f.res < 1) { if (!(f.resT > 0)) f.resT = c.resRun / Math.max(8, V); f.res = Math.min(1, f.res + dt / f.resT); }
    f.resA = c.resS * f.res * f.res;
  }
  /* A main let go of (a wing that will not fly, before its reserve goes out): the man falls on his own again. */
  function cutAway(f        )          {
    if (f.cut || f.stage < LINE) return false;
    f.cut = true; f.stage = FALL; f.fill = 0; f.air = 0; f.gain = 0; f.tension = 0; f.twist = 0; f.spin = 0; f.cap = 1; f.lull = 0; f.press = 0;
    return true;
  }
  /* (Long way down) The air a round canopy drives down behind it as it falls, at a point (m/s, down). Behind is above:
     the air it has pushed follows it down. The wake is the textbook's round one from a body: what it carries is the
     canopy's drag, so its speed times its area holds the same with height as it spreads, and it spreads as the cube
     root of the way it has come (counted from a diameter under the canopy, where it is the canopy's own width and
     goes down with it). Another canopy coming down in it has that much less air coming into its mouth. */
  function wakeAt(f        , x        , y        , z        )         {
    if (f.stage < FILL || f.cut || f.fill < .5) return 0;
    const r = RIGS[f.rig]; if (r.kind === 'wing') return 0;
    const h = z - f.cz, D = r.Dp, v = -f.cvz;
    if (h < -.25 * D || v <= 0) return 0;
    const s = 1 + Math.max(0, h) / D, b = .5 * D * DM.cbrt(s), dx = x - f.cx, dy = y - f.cy, q = (dx * dx + dy * dy) / (b * b);
    return q > 9 ? 0 : v * f.fill / DM.cbrt(s * s) * DM.exp(-q);
  }
  /* The twist for dt: made while the lines pay out under a man who is turning; once they carry him his turn is in
     them, and he undoes it, kicking round the other way, with the lines' own spring over the last turn. */
  function twistStep(f        , dt        , g        )       {
    const T = MODEL.twist, s = DM.exp(-dt / T.tau), loaded = f.stage >= FILL && f.tension > .3 * f.m * g;
    if (!loaded) { if (f.stage !== FALL) f.twist += f.spin * T.tau * (1 - s); f.spin *= s; }
    else {
      f.spin = 0;
      if (f.twist !== 0) {
        const a = f.twist < 0 ? -f.twist : f.twist, back = (f.kick + T.spring * (a < 2 * Math.PI ? Math.min(a, 2 * Math.PI - a) : 0)) * dt;
        f.twist = a <= back ? 0 : f.twist - (f.twist > 0 ? back : -back);
      }
    }
    f.cap = capOf(f.twist);
  }
  /* A round's air: too little of it coming in at its mouth for a moment and the cloth falls in; it fills again over
     its own run once the air is back. Its airspeed is what it would fall at with what hangs under it. */
  function airStep(f        , dt        , e     , c      )       {
    const K = MODEL.collapse, vs = Math.sqrt(2 * (f.m + c.canKg) * e.g / (e.rho * c.cdS));
    const dx = f.cx - f.x, dy = f.cy - f.y, dz = f.cz - f.z, L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    const inflow = -((f.cvx - e.cwx) * dx + (f.cvy - e.cwy) * dy + (f.cvz - e.cwz) * dz) / L;
    if (inflow < K.lo * vs) f.lull += dt; else if (inflow > K.hi * vs) f.lull = 0;
    if (f.lull > K.t) {
      if (f.stage === OPEN) { f.stage = FILL; f.fillT = 0; }
      f.fill = Math.max(K.least, f.fill - dt / K.fold);
    }
  }
  /* (Long way down) n canopies hung together over one load, losing eff of their drag to each other (a share; the
     model's own when not given). Made once for each n. */
  function clusterOf(rigId        , n        , eff         )      {
    const id = rigId + 'x' + n; let r = RIGS[id]; if (r) return r;
    const b = RIGS[rigId], e = eff || (n <= 1 ? 1 : n <= 3 ? MODEL.cluster[0] : MODEL.cluster[1]);
    r = RIGS[id] = Object.assign({}, b, { id, name: n + ' x ' + b.name, n, D1: b.D0, S0: b.S0 * n, canKg: b.canKg * n, kg: b.kg * n,
      max: b.max * n * e, rated: { kg: b.rated.kg * n, sink: b.rated.sink / Math.sqrt(e), fwd: 0 } });
    return r;
  }
  /* Hooked up: a static line from an anchor moving with the aircraft. The canopy is free when the load is the static
     line, its lines and its canopy's length from the anchor. */
  function hook(f        , ax        , ay        , az        , avx        , avy        , avz        , staticLine         )       {
    const r = RIGS[f.rig]; f.stage = LINE; f.line = true; f.ax = ax; f.ay = ay; f.az = az; f.avx = avx; f.avy = avy; f.avz = avz;
    f.pay = (staticLine || MODEL.staticLine) + r.pay;
  }
  /* The handle pulled in free fall: after a wait in the body's own wake (s), the pilot chute draws the bag away until
     the lines and the canopy are out. */
  function pull(f        , wait         , pc         )       {
    const r = RIGS[f.rig]; if (f.stage !== FALL) return;
    f.stage = LINE; f.line = false; f.sep = 0; f.sepv = 0; f.wait = wait || 0; f.pay = r.pay; f.drogue = 0; f.zExit = f.z; f.pcA = pc || 0;
  }
  /* The canopy at the end of its lines, in a direction from the load (a unit vector), leaving it at a speed. It is
     always put behind the load's motion through the air. Off a static line it comes out of its bag ahead of the man
     and is blown back over him in a few tenths of a second; cloth strung along its lines does that without ever
     stopping in the air, which one point on a line cannot, so the two bodies begin with the blowing-back done. */
  function stretch(f        , dx        , dy        , dz        , away        )       {
    const c = coefOf(RIGS[f.rig]);
    f.cx = f.x + dx * c.len; f.cy = f.y + dy * c.len; f.cz = f.z + dz * c.len;
    f.cvx = f.vx + dx * away; f.cvy = f.vy + dy * away; f.cvz = f.vz + dz * away;
    f.stage = FILL; f.fill = 0; f.fillT = 0; f.air = 0; f.gain = 0; f.stretchAt = f.t;
  }
  /* A canopy thrown out by something else (a seat's mortar): at stretch behind the load's motion through the air. */
  function throwOut(f        , e     )       {
    const ux = f.vx - e.wx, uy = f.vy - e.wy, uz = f.vz - e.wz, V = Math.sqrt(ux * ux + uy * uy + uz * uz);
    if (V > .5) stretch(f, -ux / V, -uy / V, -uz / V, 0); else stretch(f, 0, 0, 1, 0);
  }

  /* One body through the air for dt: gravity, and drag taken at the step's end so a light, draggy thing cannot be
     thrown backwards by a long step. */
  function fallStep(f        , dt        , e     , area        )       {
    const ux = f.vx - e.wx, uy = f.vy - e.wy, uz = f.vz - e.wz, V = Math.sqrt(ux * ux + uy * uy + uz * uz);
    const k = .5 * e.rho * area * V / f.m, d = 1 / (1 + dt * k);
    f.vx = (f.vx + dt * k * e.wx) * d; f.vy = (f.vy + dt * k * e.wy) * d; f.vz = (f.vz + dt * (k * e.wz - e.g)) * d;
    f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
    f.gNow = k * V / G0; f.cx = f.x; f.cy = f.y; f.cz = f.z; f.cvx = f.vx; f.cvy = f.vy; f.cvz = f.vz;
  }

  /* The two bodies for dt, in n steps. */
  function twoStep(f        , dt        , e     , r     , c      , n        )       {
    const h = dt / n, W = MODEL.wing, filling = f.stage === FILL;
    for (let i = 0; i < n; i++) {
      /* the lines: from the canopy down to the load, pulling when longer than their length */
      const dx = f.x - f.cx, dy = f.y - f.cy, dz = f.z - f.cz, len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
      const nx = dx / len, ny = dy / len, nz = dz / len, ax = -nx, ay = -ny, az = -nz;
      const ext = len - c.len, rate = (f.vx - f.cvx) * nx + (f.vy - f.cvy) * ny + (f.vz - f.cvz) * nz;
      /* (their damping is a share of critical for the two masses on them now: a bare canopy snatched is a light thing) */
      const Mc0 = c.canKg + f.air;
      let T = ext > 0 ? c.k * ext + 2 * MODEL.lineDamp * Math.sqrt(c.k * Mc0 * f.m / (Mc0 + f.m)) * rate : 0; if (T < 0) T = 0;
      /* the canopy through its air */
      const ux = f.cvx - e.cwx, uy = f.cvy - e.cwy, uz = f.cvz - e.cwz, V = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1e-6;
      const x = f.fill, A = shown(c, x) * (1 - f.torn), half = .5 * e.rho * A;   // (less what fire has torn from it)
      const ua = ux * ax + uy * ay + uz * az;
      /* the heading, square to the axis */
      const hc = DM.cos(f.heading), hs = DM.sin(f.heading), ha = hc * ax + hs * ay;
      let gx = hc - ha * ax, gy = hs - ha * ay, gz = -ha * az; const gl = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= gl; gy /= gl; gz /= gl;
      let K        , Fx = 0, Fy = 0, Fz = 0;
      if (c.wing) {
        /* the span, the chord rigged nose-down, the angle of attack, and lift square to the motion in the wing's own
           plane */
        let sx = ay * gz - az * gy, sy = az * gx - ax * gz, sz = ax * gy - ay * gx; const sl = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1; sx /= sl; sy /= sl; sz /= sl;
        const us = ux * sx + uy * sy + uz * sz, px = ux - us * sx, py = uy - us * sy, pz = uz - us * sz, Vp = Math.sqrt(px * px + py * py + pz * pz) || 1e-6;
        const cr = DM.cos(c.rig), sr = DM.sin(c.rig), ug = (px * gx + py * gy + pz * gz) / Vp, uax = (px * ax + py * ay + pz * az) / Vp;
        const alpha = DM.atan2(-(uax * cr + ug * sr), ug * cr - uax * sr);
        /* (a side that has lost lines drags as a brake pulled on it does: spy is positive toward the axis crossed with
           the heading, which is the side the right brake is on) */
        const bl = clamp(f.brake + (f.turn < 0 ? -f.turn : 0) + (f.spy < 0 ? -f.spy : 0), 0, 1), br = clamp(f.brake + (f.turn > 0 ? f.turn : 0) + (f.spy > 0 ? f.spy : 0), 0, 1);
        wingCoef(c, alpha, (bl + br) * .5, WC);
        /* lift: the motion in the plane, turned a quarter towards the axis */
        const lx = (py * sz - pz * sy) / Vp, ly = (pz * sx - px * sz) / Vp, lz = (px * sy - py * sx) / Vp;
        /* (no wing until the cells have air in them: a slider holds it a bundle while the speed comes off) */
        let cells = x >= 1 ? 1 : clamp((x - MODEL.cells) / (1 - MODEL.cells), 0, 1); cells = cells * cells * (3 - 2 * cells);
        const L = half * c.S0 * WC.cl * cells * Vp * Vp, Y = half * c.S0 * W.side * V * us;
        Fx = L * lx - Y * sx; Fy = L * ly - Y * sy; Fz = L * lz - Y * sz;
        K = half * c.S0 * WC.cd * V;
        f.yaw += (c.turn * (br - bl) * clamp(V / c.vTrim, 0, 1.6) - f.yaw) * Math.min(1, h / MODEL.yawLag);
      } else {
        K = half * c.cdS * V;
        /* air on the crown: most of the drag along the axis is lost */
        if (ua > 0) { const b = half * c.cdS * (1 - MODEL.crown) * V * ua; Fx += b * ax; Fy += b * ay; Fz += b * az; }
        /* an unsteady round: a push along its own sideways motion, fading at its type's angle */
        if (c.wS > 0) {
          const px = ux - ua * ax, py = uy - ua * ay, pz = uz - ua * az, g = 1 - (px * px + py * py + pz * pz) / (V * V * c.st2);
          if (g > 0) { const b = half * c.wS * V * g; Fx += b * px; Fy += b * py; Fz += b * pz; }
        }
        /* the drive of a steerable round, and a riser pulled down on a plain one */
        const drive = c.cgS + c.slipS * f.slip;
        if (drive > 0) { const b = half * drive * V * V; Fx += b * gx; Fy += b * gy; Fz += b * gz; }
        /* (Open sky) a skirt its cut lines have let go spills the air out on that side: the canopy is driven away
           from it (its side: the axis crossed with its heading) */
        if (f.spx !== 0 || f.spy !== 0) {
          /* (in the canopy's own turn, which for a round that cannot be turned is not the way it is slipped) */
          let qx = gx, qy = gy, qz = gz;
          if (f.face === f.face && !(c.turn > 0)) {
            const fc = DM.cos(f.face), fs = DM.sin(f.face), fa = fc * ax + fs * ay;
            qx = fc - fa * ax; qy = fs - fa * ay; qz = -fa * az; const ql = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1; qx /= ql; qy /= ql; qz /= ql;
          }
          const lx = ay * qz - az * qy, ly = az * qx - ax * qz, lz = ax * qy - ay * qx, b = half * c.cdS * MODEL.lines.spill * V * V;
          Fx += b * (f.spx * qx + f.spy * lx); Fy += b * (f.spx * qy + f.spy * ly); Fz += b * (f.spx * qz + f.spy * lz);
        }
        f.yaw += (c.turn * f.turn - f.yaw) * Math.min(1, h / MODEL.yawLag);
      }
      f.heading += f.yaw * h;
      /* the air taken up while it fills is momentum the canopy must give it */
      K += f.gain;
      const Mc = c.canKg + f.air, dc = 1 / (1 + h * K / Mc);
      f.cvx = (f.cvx + h * (Fx + T * nx + K * e.cwx) / Mc) * dc;
      f.cvy = (f.cvy + h * (Fy + T * ny + K * e.cwy) / Mc) * dc;
      f.cvz = (f.cvz + h * ((Fz + T * nz + K * e.cwz - f.press) / Mc - e.g * c.canKg / Mc)) * dc;
      /* the load: its weight, its own drag (and its reserve's) and the lines */
      const vx = f.vx - e.wx, vy = f.vy - e.wy, vz = f.vz - e.wz, Vl = Math.sqrt(vx * vx + vy * vy + vz * vz);
      const kl = .5 * e.rho * (f.area + f.resA) * Vl / f.m, dl = 1 / (1 + h * kl);
      f.vx = (f.vx + h * (kl * e.wx - T * nx / f.m)) * dl;
      f.vy = (f.vy + h * (kl * e.wy - T * ny / f.m)) * dl;
      f.vz = (f.vz + h * (kl * e.wz - T * nz / f.m - e.g)) * dl;
      f.cx += f.cvx * h; f.cy += f.cvy * h; f.cz += f.cvz * h; f.x += f.vx * h; f.y += f.vy * h; f.z += f.vz * h;
      const gl2 = (T + kl * Vl * f.m) / (f.m * G0); f.gNow = gl2; if (gl2 > f.gPeak) f.gPeak = gl2; f.tension = T;
      if (filling && f.fill < 1) {
        /* its time to fill: the filling distance at the speed the load has as the lines come taut. A round fills only
           while air comes in at its mouth (once it has been open, while enough comes in: airStep), and no further than
           its twist lets it */
        if (!(f.fillT > 0)) f.fillT = c.fillRun / Math.max(8, Vl);
        if (c.wing || (f.openAt < 0 ? ua < 0 : f.lull <= 0)) f.fill = Math.max(f.fill, Math.min(f.cap, f.fill + h / f.fillT));
        const A1 = shown(c, f.fill);
        const air = c.airKg * (e.rho / RHO0) * A1 * Math.sqrt(A1);
        f.gain = air > f.air ? (air - f.air) / h : 0; f.air = air;
      } else f.gain = 0;
    }
  }

  /* A flight moved on by dt (s) through the air given: density (kg/m^3), gravity (m/s^2), the wind at the load and at
     the canopy (m/s; the battle's axes, z up). */
  function step(f        , dt        , e     )       {
    const r = RIGS[f.rig], c = coefOf(r);
    if (f.res >= 0) { const ux = f.vx - e.wx, uy = f.vy - e.wy, uz = f.vz - e.wz; reserveStep(f, dt, Math.sqrt(ux * ux + uy * uy + uz * uz)); }
    if (f.spin !== 0 || f.twist !== 0) twistStep(f, dt, e.g);
    if (f.stage === FALL || f.cut) { f.stage = FALL; fallStep(f, dt, e, f.area + f.drogue + f.resA); }
    else if (f.stage === LINE) {
      fallStep(f, dt, e, f.area + f.drogue + f.resA);
      if (f.line) {
        f.ax += f.avx * dt; f.ay += f.avy * dt; f.az += f.avz * dt;
        const dx = f.ax - f.x, dy = f.ay - f.y, dz = f.az - f.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d >= f.pay) throwOut(f, e);
      } else if (f.wait > 0) f.wait -= dt;
      else {
        /* the pilot chute and the bag against the man: each slowed by its own drag over its own mass */
        const ux = f.vx - e.wx, uy = f.vy - e.wy, uz = f.vz - e.wz, V = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1e-6, q = .5 * e.rho * V * V;
        f.sepv += q * ((f.pcA > 0 ? f.pcA : (r.pc || .4) * (r.drogue > 0 ? 1 : MODEL.wake)) / r.canKg - f.area / f.m) * dt; if (f.sepv < 0) f.sepv = 0;
        f.sep += f.sepv * dt;
        /* the bag goes on with the pilot chute; the canopy comes out of it a length at a time, at the man's speed.
           That is what a bag is for: nothing heavy arrives at the lines' end all at once */
        if (f.sep >= f.pay) stretch(f, -ux / V, -uy / V, -uz / V, 0);
      }
    } else {
      twoStep(f, dt, e, r, c, Math.max(1, Math.ceil(dt * (f.stage === FILL ? MODEL.sub.fill : MODEL.sub.open) - 1e-9)));
      if (f.stage === FILL && f.fill >= 1) { f.stage = OPEN; if (f.openAt < 0) { f.openAt = f.t + dt; f.lost = f.zExit - f.z; } }
      else if (f.stage === OPEN) f.air = c.airKg * (e.rho / RHO0);
      if (!c.wing && f.openAt >= 0) airStep(f, dt, e, c);
    }
    f.t += dt;
  }

  /* A plain round canopy made from its diameter and its drag coefficient, for one that comes with something else (an
     ejection seat's): it hangs still and cannot be steered. Its rated state is the coefficient said the catalogue's
     way: the load that comes down at the speed that drag gives. Made once for each id. */
  function roundOf(id        , D0        , cd        , canKg         , ratedKg         )      {
    let r = RIGS[id]; if (r) return r;
    const S0 = Math.PI * D0 * D0 / 4, kg = ratedKg || 100, sink = Math.sqrt(2 * kg * G0 / (RHO0 * cd * S0));
    r = RIGS[id] = { id, name: 'round', kind: 'round', S0, D0, Dp: .7 * D0, len: .85 * D0, pay: 1.35 * D0, canKg: canKg || .07 * S0, kg: (canKg || .07 * S0) + 4,
      rated: { kg, sink, fwd: 0 }, fill: [8, 2], wobble: 0, turn: 0, slip: 0, pc: 0, drogue: 0, lineN: 24, gores: 24, tint: [.86, .42, .12], max: 1.5 * kg };
    return r;
  }
  /* A flight taken up already under a full canopy (one something else opened): the canopy over the load on taut lines,
     going with it. */
  function open(f        )       {
    const c = coefOf(RIGS[f.rig]);
    f.cx = f.x; f.cy = f.y; f.cz = f.z + c.len; f.cvx = f.vx; f.cvy = f.vy; f.cvz = f.vz;
    f.stage = OPEN; f.fill = 1; f.fillT = 1; f.air = c.airKg; f.gain = 0; f.line = false; f.stretchAt = f.t; f.openAt = f.t; f.lost = 0;
  }

  /* ---- the lines and the cloth, as things (Open sky) -------------------------------------------------------------------

     WHERE THEY ARE. A round canopy's suspension lines run from its skirt, a ring round its axis as wide as the cloth has
     opened, down to the four risers over the load: the lines of the front left quarter to the front left riser, and so
     round. A wing's run from its ribs, a front line and a rear one from each, to the front and rear riser of that side.
     The canopy's own frame is its axis (up the lines from the load), its heading square to that, and its side (the axis
     crossed with the heading). The drawing lays the same lines by the same rule (canopy-fx.ts), so a round that is seen
     to pass through the lines is the round that is tested against them.

     lines(f, out) writes each line's two ends, the riser's then the skirt's (six numbers a line), and says how many. */
  function lines(f        , out                         )         {
    const r = RIGS[f.rig]; if (!r || f.stage < FILL || f.cut) return 0;
    const c = coefOf(r), K = MODEL.lines, N = Math.min(r.lineN || 24, Math.floor(out.length / 6));
    let ax = f.cx - f.x, ay = f.cy - f.y, az = f.cz - f.z; const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1; ax /= len; ay /= len; az /= len;
    /* (its own turn: its heading, or for a round that cannot be turned the turn it opened at) */
    const hf = r.kind === 'wing' || r.turn > 0 || f.face !== f.face ? f.heading : f.face;
    const hc = DM.cos(hf), hs = DM.sin(hf), ha = hc * ax + hs * ay;
    let gx = hc - ha * ax, gy = hs - ha * ay, gz = -ha * az; const gl = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    const lx = ay * gz - az * gy, ly = az * gx - ax * gz, lz = ax * gy - ay * gx;
    const tx = f.x + ax * K.riser, ty = f.y + ay * K.riser, tz = f.z + az * K.riser;
    if (r.kind === 'wing') {
      const n = Math.max(1, N >> 1), Ra = len * .85, phi = (r.span || 8) / Ra, ch = r.chord || 3;
      for (let i = 0; i < N; i++) {
        const rib = i >> 1, front = (i & 1) === 0, u = (rib + .5) / n - .5, a = u * phi, sp = Ra * DM.sin(a), dn = Ra * (DM.cos(a) - 1), fw = front ? .22 * ch : -.38 * ch;
        const o = i * 6, fo = front ? .07 : -.07, lo = u >= 0 ? .19 : -.19;
        out[o] = tx + gx * fo + lx * lo; out[o + 1] = ty + gy * fo + ly * lo; out[o + 2] = tz + gz * fo + lz * lo;
        out[o + 3] = f.cx + lx * sp + ax * dn + gx * fw; out[o + 4] = f.cy + ly * sp + ay * dn + gy * fw; out[o + 5] = f.cz + lz * sp + az * dn + gz * fw;
      }
      return N;
    }
    const Rp = r.Dp / 2, rs = K.skirt * Rp * Math.sqrt(Math.max(.02, shown(c, f.fill))), md = K.mouth * Rp;
    const mx = f.cx - ax * md, my = f.cy - ay * md, mz = f.cz - az * md, load = !!r.cargo || (r.n || 1) > 1;
    for (let i = 0; i < N; i++) {
      const th = i / N * 2 * Math.PI, ct = DM.cos(th), st = DM.sin(th), o = i * 6, fo = load ? 0 : ct >= 0 ? .07 : -.07, lo = load ? 0 : st >= 0 ? .19 : -.19;
      out[o] = tx + gx * fo + lx * lo; out[o + 1] = ty + gy * fo + ly * lo; out[o + 2] = tz + gz * fo + lz * lo;
      out[o + 3] = mx + (gx * ct + lx * st) * rs; out[o + 4] = my + (gy * ct + ly * st) * rs; out[o + 5] = mz + (gz * ct + lz * st) * rs;
    }
    return N;
  }
  /* The cloth of a round canopy as a round meets it: the dome over its mouth, half an ellipsoid as wide as the skirt and
     as high as it is drawn. How many times the stretch from (x0, y0, z0) to (x1, y1, z1) goes through the cloth: in
     through one side and out through the other is two holes; in through the open mouth and out through the dome, one. */
  function clothMet(f        , x0        , y0        , z0        , x1        , y1        , z1        )         {
    const r = RIGS[f.rig]; if (!r || f.stage < FILL || f.cut || r.kind === 'wing') return 0;
    const c = coefOf(r), K = MODEL.lines;
    let ax = f.cx - f.x, ay = f.cy - f.y, az = f.cz - f.z; const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1; ax /= len; ay /= len; az /= len;
    const Rp = r.Dp / 2, W = K.skirt * Rp * Math.sqrt(Math.max(.02, shown(c, f.fill))), md = K.mouth * Rp, k = 1 / K.dome;
    const mx = f.cx - ax * md, my = f.cy - ay * md, mz = f.cz - az * md;
    /* in the canopy's own measure: along the axis squeezed so that the dome is a ball's half */
    const px = x0 - mx, py = y0 - my, pz = z0 - mz, dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const pa = px * ax + py * ay + pz * az, da = dx * ax + dy * ay + dz * az, s = k - 1;
    const qx = px + ax * pa * s, qy = py + ay * pa * s, qz = pz + az * pa * s, ex = dx + ax * da * s, ey = dy + ay * da * s, ez = dz + az * da * s;
    const A = ex * ex + ey * ey + ez * ez, B = 2 * (qx * ex + qy * ey + qz * ez), Cc = qx * qx + qy * qy + qz * qz - W * W, D = B * B - 4 * A * Cc;
    if (!(A > 1e-12) || D <= 0) return 0;
    const sq = Math.sqrt(D); let n = 0;
    for (const t of [(-B - sq) / (2 * A), (-B + sq) / (2 * A)]) if (t >= 0 && t <= 1 && pa + da * t >= 0) n++;
    return n;
  }
  /* WHAT IT COSTS. The lines cut (their numbers, every `stride`-th entry of a list of `n` entries) and the area of the
     holes in the cloth (m^2), made into the share of its drag the canopy has lost and the spill of a freed skirt. A hole
     the size of a round is nothing to a canopy of sixty square metres, and is counted as what it is. */
  const MARK = new Uint8Array(256);
  function wear(f        , cut                          , n        , stride        , holes        )       {
    const r = RIGS[f.rig]; if (!r) return;
    const K = MODEL.lines, N = Math.min(256, r.lineN || 24);
    let lost = 0, sx = 0, sy = 0, any = 0;
    MARK.fill(0, 0, N);
    if (cut) for (let i = 0; i < n; i += stride) { const j = cut[i] | 0; if (j >= 0 && j < N && !MARK[j]) { MARK[j] = 1; any++; } }
    if (any && r.kind === 'wing') {
      let far = 0, near = 0;                             // (ribs toward the axis crossed with the heading, and the others)
      for (let i = 0; i < N; i++) if (MARK[i]) { if ((i >> 1) >= (N >> 2)) far++; else near++; }
      lost = any / N * K.wing; sy = 2 * (far - near) / N;
    } else if (any >= N) lost = 1;
    else if (any) {
      /* each run of lines cut side by side round the skirt, from a line that still holds */
      let s0 = 0; while (MARK[s0]) s0++;
      for (let q = 1; q <= N; q++) {
        const i = (s0 + q) % N; if (!MARK[i]) continue;
        let m = 1; while (m < N && MARK[(i + m) % N]) m++;
        const share = m / N * Math.min(1, K.free[0] + K.free[1] * (m - 1)), th = (i + (m - 1) / 2) / N * 2 * Math.PI;
        lost += share; sx -= share * DM.cos(th); sy -= share * DM.sin(th);
        q += m - 1;
      }
    }
    f.torn = clamp(lost + Math.max(0, holes) / r.S0, 0, 1 - K.least); f.spx = sx; f.spy = sy;
  }

  /* the share of a rig's drag area it shows at a fill (what a drawing of it filling should show too) */
  const shownOf = (rigId        , fill        )         => (RIGS[rigId] ? shown(coefOf(RIGS[rigId]), fill) : fill);
  root.CinderCanopies = { RIGS, MODEL, FALL, LINE, FILL, OPEN, coefOf, wingCoef, bodyArea, terminal, steady, fresh, hook, pull, stretch, throwOut, step, roundOf, open, shownOf,
    capOf, reserve, reserveStep, cutAway, clusterOf, wakeAt, lines, clothMet, wear };
  if (typeof module !== 'undefined') module.exports = root.CinderCanopies;
})(typeof globalThis !== 'undefined' ? globalThis : this);

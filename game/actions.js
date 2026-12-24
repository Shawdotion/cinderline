/* GENERATED from src/actions.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* actions.ts (7.7.1 Working parts): what moves on a gun when it fires, when, and how far, for the drawing.

   Since 7.0.9 two kinds of moving part were drawn, a pistol's slide and a rifle's bolt carrier, on one stroke of 45 ms
   for every gun. A gun works by its system, and here every gun the game carries has its own (SYSTEMS), so that each
   part moves as that gun's does:

     SLIDE      a self-loading pistol. The slide is thrown back in a fifth of its stroke and driven home by its spring
                in the rest (a 1911 filmed at 1,000 frames a second: back in 9 ms, in battery at 48); an exposed hammer
                is cocked by it and pushed a little past full cock as it goes; held open on the last round where the
                gun holds open. A single-action gun is carried cocked; a double-action-then-single gun is cocked after a
                shot and let down after a lull (pistols.js decockAfter), as the battle has it.
     CARRIER    a self-loading rifle, carbine or shotgun, gas-operated or delayed blowback. The carrier is out of
                battery for most of the gun's own cycle (60 s over its cyclic rate), so a Kalashnikov's stroke is longer
                than an M4's; the handle rides it where it is part of the carrier (a Kalashnikov, a Dragunov, an M14, a
                Garand, the M1014) and stays put where it is not (an AR, a G3, an MP5).
     BOLT       a turn-bolt, worked by the man's own hand after every shot: the hand off the grip to the handle, the
                handle lifted, the bolt drawn back (the case thrown at the end of the stroke), pushed home, turned down,
                and the hand back on the grip, in his own time for it.
     PUMP       a pump gun, racked after every shot: the fore-end back (the hull thrown at the end of it) and home.
     REVOLVER   a double-action revolver: the trigger draws the hammer back and turns the cylinder a chamber in the
                first two-thirds of its pull, and the hammer falls at the end of it. A man firing a string takes up the
                pull as his next shot comes due (the battle's own cooldown); the one the player holds pulls when the
                player fires.
     TOGGLE     the Luger: the toggle folds up at the knee and comes down again.
     BELT       a belt-fed gun: its carrier as a rifle's, the belt drawn across the feed tray a link a shot on the
                carrier's way back, swinging as the gun shakes it.
     ROCKET     the RPG-7: loaded with the hammer down, thumbed back as he comes to fire, falling on the shot.
     RECOIL     the M107: the barrel runs back an inch into the receiver with the bolt and is driven home.

   HOW A CARRIER RUNS (Openings). Until now every self-loader's stroke was a triangle: so long back, so long home, at one
   speed each way. A real one is thrown. It sets off at the speed the gas gives it, loses some of that to its spring on the
   way, strikes the back of the receiver with what is left, comes off it slower, and is driven home by the spring, faster
   and faster, until it slams shut. So each gun is given its own five figures (how far its carrier goes, how long back and
   home, how fast it sets off, how much of its speed it keeps off the back and what it weighs) and the rest follows:

     back    x = v0 t - a t^2 / 2       a from its reaching the back, L, in its time t1: it strikes at v1 = 2 L / t1 - v0
     home    x = L - (u t + b t^2 / 2)  u = e v1 the rebound; b from its being home in its time t2: it shuts at 2 L / t2 - u

   That is where a gun's character is. An M4's carrier has a weighted buffer behind it and stops dead when it shuts; a
   Kalashnikov's is thrown hard, has no buffer, strikes steel at both ends and bounces off the front of the receiver before
   it lies still; a G3's bounces more, an MP5's, with loose tungsten in it, not at all; a PKM's takes 27 thousandths of a
   second to go back and 57 to come home (filmed), so for most of a burst it is coming home. kick.ts reads the same figures
   for what each of those blows does to the gun.

   WHERE A PART GOES (`place`). What the drawing needs is where each part of a gun is: that too is worked out here, once,
   from the parts' state and the gun's own hinges and pins, for a rifle, a pistol and a belt alike, so that the page, the
   test that nothing passes through anything and the still pictures all move a gun the same way.

   What a frame shows of a stroke is the most of it that its interval held, as a camera's shutter would (7.6): a pistol's
   slide is back for a frame or two at 60 frames a second, a rifle's carrier for three or four, as the eye sees them.

   Everything is read off the battle: the shot's time, the rounds left, the reload, the cooldown before his next shot,
   whether the player holds him, and how quickly his hands work (his record's handling skill, as experience.js turns it
   into the battle's factor). Nothing is written to it and no function of it is called: each man's drawing state is kept
   here, in a WeakMap of its own. Presentation only. Figures as quoted or EST in UPDATE-PARTS-771.md. */
(function (root     ) {
  'use strict';

                                                                                                                    
                                            
                 
                        
                                                                                                              
                                                                                      
                                                             
                                                                                            
                            
                                                                                                               
                                                         
                                                        
                                                         
                                                                                                       
                                                                                                           
                                                                                                         
                                                                          
                                                                       
                                                                                                       
                                                                                                                             
                                                                         
   
  /* What the battle holds of a man that the drawing reads. */
                     
                                                                                                                  
                                                                                                         
   
  /* A man's working parts at the moment drawn, 0 to 1 unless said: what the drawing reads. */
                   
             
                                                                            
                                                                                                                     
                                                     
                                                                          
                                                                                   
                                                                                              
                                                                                                               
                                                                                                     
                                                               
                                                                                       
                                                       
                                                                                                                        
                                                                                                                              
                                                                                                                     
                                                          
                                                                                                  
                                                                                          
   

  /* ---- the systems ------------------------------------------------------------------------------------------------ */

  const sys = (kind      , o               = {})      => Object.freeze({
    kind, cycle: o.cycle ?? .042, out: o.out ?? .2, open: o.open ?? false, rides: o.rides ?? false,
    hammer: o.hammer ?? null, travel: o.travel ?? .04, lift: o.lift ?? 0, pitch: o.pitch ?? 0, trig: o.trig ?? .005,
    cyclic: o.cyclic ?? 0, left: o.left ?? .5, start: o.start ?? .3, v0: o.v0 ?? 0, kg: o.kg ?? 0, hop: o.hop ?? 0, bites: o.bites ?? .5,
    barrel: o.barrel ?? 0,
  });
  /* An action from its own figures: how far it goes (mm), how long back and home (ms), how fast it sets off (m/s), how much
     of its speed it keeps when it comes off the back (0 to 1), what goes back with it (kg). What the back and home times
     leave of the gun's own period at its cyclic rate is its hammer's fall and the moment it lies shut. */
  function works(kind      , L        , out        , back        , v0        , e        , kg        , o                                    = {})      {
    const l = L / 1000, a = out / 1000, b = back / 1000, left = Math.min(1, Math.max(.05, 2 * l / (a * v0) - 1));
    return sys(kind, { travel: l, cycle: a + b, out: a / (a + b), left, start: Math.min(1, e * left * v0 * b / l), v0, kg, hop: (o.hopMm ?? 0) / L, ...o });
  }
  /* A self-loader's carrier: out of battery for 0.85 of the gun's cycle at its cyclic rate (EST: the rest is the moment
     in battery and the lock time), three-tenths of it going back (EST from the measured gas guns: an M4 about 20 ms back
     and 45 home; a PKMS 26-29 ms back in an 85-90 ms cycle). */
  const carrier = (cyclic        , o               = {})      => sys('carrier', { cycle: .85 * 60 / cyclic, out: .3, cyclic, ...o });
  const belt = (cyclic        , o               = {})      => sys('belt', { cycle: .85 * 60 / cyclic, out: .3, cyclic, ...o });
  const SYSTEMS                      = {
    /* (Openings) Each self-loader below: travel mm, ms back, ms home, first speed m/s, rebound, kg. Quoted: the M16's carrier
       about 6 m/s at the start (an army study of its action), an AKM's bolt and carrier 475 g and 112 mm (weighed and
       measured on one), an AK-74's at the back in 23 ms (calculated by its makers' institute), a G3's bolt and carrier
       715 g, 6 inches and 25 ft/s (an army report), a PKMS filmed at high speed: 7.6 to 7.8 m/s, at the back in 26.5 to
       28 ms, round in 84.5 to 88. The rest are EST, from those and each gun's own rate of fire. */
    /* The ARs: the carrier goes back into its tube, the handle stays forward, the bolt is held back on an empty magazine; a
       buffer with loose weights in it kills the bounce. The patrol rifle and the M110 fire a round a pull. */
    m4a1: works('carrier', 95, 24, 38, 5.6, .25, .43, { cyclic: 825, open: true, trig: .004 }),
    carbineSuppressed: works('carrier', 95, 23, 37, 6, .25, .43, { cyclic: 825, open: true, trig: .004 }),
    /* (Pristan 7.10) the special forces' suppressed carbine and the .300 Blackout beside it: ARs both, at the battle's
       cyclic rates (marksmanship.js). A suppressor holds the gas in a little longer, and the carrier goes back harder. */
    m4sd: works('carrier', 95, 23, 37, 6, .25, .43, { cyclic: 825, open: true, trig: .004 }),
    blk300: works('carrier', 95, 23, 36, 6, .25, .43, { cyclic: 850, open: true, trig: .004 }),
    ar15p: works('carrier', 95, 24, 38, 5.6, .25, .41, { cyclic: 825, open: true, trig: .004 }),
    m110: works('carrier', 108, 26, 44, 5.8, .25, .62, { cyclic: 700, open: true, trig: .004 }),
    /* The Kalashnikovs: the carrier and the handle on it together, steel on steel at both ends; no hold-open. */
    ak74: works('carrier', 112, 23, 54, 6.6, .35, .48, { cyclic: 650, rides: true, trig: .006, hopMm: 2.5 }),
    ak103: works('carrier', 112, 25, 58, 7, .35, .475, { cyclic: 600, rides: true, trig: .006, hopMm: 2.5 }),
    akm: works('carrier', 112, 25, 58, 7.5, .35, .475, { cyclic: 600, rides: true, trig: .006, hopMm: 2.5 }),
    /* The SVD: the reloading handle is on the carrier, and the magazine's follower holds it back after the last round
       (its service manual); a longer cartridge, a longer stroke. */
    svd: works('carrier', 125, 26, 46, 6.6, .3, .45, { cyclic: 650, rides: true, open: true, trig: .005, hopMm: 1.5 }),
    /* Delayed blowback: the bolt in the port, the cocking handle up in its tube and still (hence the HK slap); no
       hold-open. The G3's carrier bounces as it shuts; the MP5's is a hollow full of tungsten grains, which land late and
       hold it. */
    torus1: sys('none', { trig: .005 }),                   // (Sparks) a plasma carbine (gun-plasma.ts): nothing in it moves but the trigger
    mp5: works('carrier', 105, 20, 40, 7, .3, .45, { cyclic: 800, trig: .005 }),
    g3: works('carrier', 145, 28, 54, 7.6, .35, .715, { cyclic: 600, trig: .006, hopMm: 3 }),
    /* The op-rod rifles: the operating rod's handle on the right, back on every shot; the bolt held open (the Garand
       throws its clip out as it does). */
    garand: carrier(600, { rides: true, open: true, travel: .11, trig: .006 }),
    m14: carrier(700, { rides: true, open: true, travel: .095, trig: .006 }),
    dmr762: works('carrier', 88, 22, 42, 5.4, .3, .48, { cyclic: 700, rides: true, open: true, trig: .005, hopMm: 1 }),
    /* The M1014: the handle sits in the bolt carrier and rides it; it locks open when fired dry. */
    shotgun: works('carrier', 105, 25, 60, 5.8, .25, .5, { cyclic: 520, rides: true, open: true, trig: .005, hopMm: 1 }),
    /* The M82: its barrel, 4.5 kg of it, runs back an inch before the bolt lets go of it, and hands on what it has. */
    amr127: works('carrier', 130, 33, 65, 5.4, .3, 1.4, { cyclic: 450, open: true, trig: .004, barrel: .025 }),
    m107: works('carrier', 130, 33, 65, 5.4, .3, 1.4, { cyclic: 450, open: true, trig: .004, barrel: .025 }),
    /* Open-bolt guns fed from a magazine. */
    bar: carrier(500, { rides: true, travel: .1, trig: .006 }),
    thompson: carrier(700, { rides: true, travel: .07, trig: .006 }),
    /* The belt-fed guns: the belt pulled across a link a shot (link pitch EST: an M27 link about 12 mm, an M13 15, a
       PKM's belt 18). */
    m249: works('belt', 150, 25, 46, 7.6, .3, .7, { cyclic: 750, pitch: .012, trig: .006 }),
    m240b: works('belt', 170, 30, 56, 7.4, .3, 1.4, { cyclic: 600, pitch: .015, trig: .006 }),
    /* (a Minimi's and a MAG's feed lever takes the belt half on each stroke; a PKM's claws draw the round out and the belt
       across together as the carrier goes back: EST for the RPD) */
    pkm: works('belt', 160, 27, 57.5, 7.7, .3, .9, { cyclic: 700, pitch: .018, trig: .006, bites: .85 }),
    rpd: works('belt', 140, 30, 52, 6.4, .3, .85, { cyclic: 650, pitch: .013, trig: .006, rides: true, bites: .8 }),
    mg42: belt(1200, { travel: .06, pitch: .015, trig: .006 }),
    m60: belt(550, { travel: .06, pitch: .015, trig: .006 }),
    /* The turn-bolts, by hand: the .338's six lugs open in 60 degrees, a Remington 700's or a Mauser's two in 90; the
       throw the cartridge's length and some (EST: .338 Lapua 110 mm, .308 85, 8 mm Mauser 95); a trained man's stroke
       about 0.8 s (EST: an expert 0.4-0.6 s, a recruit 1.5-3). */
    sniper338: sys('bolt', { cycle: .8, lift: 1.05, travel: .12, trig: .003 }),
    hunting308: sys('bolt', { cycle: .8, lift: 1.57, travel: .085, trig: .004 }),
    kar98: sys('bolt', { cycle: .85, lift: 1.57, travel: .095, trig: .005 }),
    /* The pump: about 86 mm of stroke, as far as the fore-end has room to come, worked in 0.3-0.5 s by a trained man (EST). */
    r870: sys('pump', { cycle: .4, travel: .086, trig: .005 }),
    /* The RPG-7 has a hammer to be thumbed back; the 84 mm is cocked by a lever, and shows nothing. */
    rpg7: sys('rocket', { trig: .006 }),
    launcher: sys('rocket', { trig: .008 }),
  };
  const NONE = sys('none');
  /* The pistols of the catalogue (pistols.js) by their own figures: the system from the release, the hammer from the
     trigger (single action and double-then-single show a hammer; a striker or a double-action-only gun has none to see),
     the trigger's travel the catalogue's (its double action's for a revolver and a DA/SA gun's first pull), the slide's
     travel the case's length and some (EST: about 40 mm for a 9 mm, as pov-weapons.js draws it). */
  const PISTOLS = new Map             ();
  /* (Openings) their slides: travel mm, ms back, ms home. The M1911's are filmed (Shooting Times: fully back at 9.1 ms, home at
     48); the others EST, from its slide and spring scaled to their weights and their cartridges'. Travel is what lets each
     gun's own breech clear the round under it. */
  const SLIDES                                           = {
    m1911a1: [55, 9.1, 38.9], colt1911: [55, 9.1, 38.9], beretta92: [50, 8.4, 33.6], g17: [45, 8.5, 32], g19: [45, 8.2, 31], g22: [45, 8, 32],
    m17: [47.4, 8.5, 32], m18: [47.4, 8.2, 31], p320: [47.4, 8.5, 32], mp9: [45, 8.5, 32], hipower: [48.9, 9, 34], tt33: [52.9, 9, 36], makarov: [36, 7, 27],
    p38: [50.3, 10, 36], p08: [47, 9, 25], p365: [40, 7.5, 28], g2c: [43.4, 8, 31], lcp: [33, 6.4, 25.6], mk4: [37.1, 6.5, 26],
  };
  function pistolSys(id        , w     )      {
    let s = PISTOLS.get(id);
    if (s) return s;
    const S = root.CinderSim && root.CinderSim.Simulation, G = S && S.pistolCatalogue && S.pistolCatalogue[id];
    const t = G && G.trig || {}, kind = t.kind;
    const rev = !!(G && (G.release === 'swing' || G.release === 'break')), toggle = !!(G && G.action === 'toggle');
    /* The Mark IV's hammer is inside its receiver; the Luger is striker-fired; the LCP is double-action only. */
    const hammer         = rev ? 'da' : toggle || id === 'mk4' ? null : kind === 'SA' ? 'sa' : kind === 'DA/SA' ? 'dasa' : null;
    const D = SLIDES[id], P = w && w.pistol;
    s = sys(rev ? 'revolver' : toggle ? 'toggle' : 'slide', {
      hammer, travel: D ? D[0] / 1000 : pistolTravel(w), open: !rev && id !== 'lcp', cycle: D ? (D[1] + D[2]) / 1000 : .042, out: D ? D[1] / (D[1] + D[2]) : .2,
      left: .5, start: .25,
      /* a slide is about half of a pistol (EST), and at first the whole of the round's push is in it and the barrel */
      v0: D ? 2 * D[0] / (D[1] * 1.5) : 0, kg: !rev && P && P.loaded > 0 ? P.loaded * .42 : 0,
      trig: ((rev ? t.daTravel || t.travel : t.travel) || 5) / 1000,
    });
    PISTOLS.set(id, s);
    return s;
  }
  /* A slide's travel: the case's length and the run past the magazine (EST, 21 mm), as pov-weapons.js draws it. */
  const pistolTravel = (w     )         => Math.max(.03, ((w && w.caseLen) || .019) + .021);
  /* The roles' guns where a man's own has no system here (an unknown gun is drawn as its role's, and works as it). */
  const ROLE                         = { RIFLE: 'm4a1', SCOUT: 'm4a1', MEDIC: 'm4a1', ENGINEER: 'm4a1', SUPPLY: 'm4a1',
    MG: 'm249', MARKSMAN: 'm110', SNIPER: 'sniper338', BREACHER: 'shotgun', SHOTGUN: 'r870', SMG: 'mp5', AT: 'launcher',
    GRENADIER: 'gl40' };
  /* The two pistols from before the catalogue are guns of it (pov-weapons.js PALIAS): the M9 a Beretta 92FS, the duty
     pistol a Glock 17. */
  const PALIAS                         = { m9: 'beretta92', glock17: 'g17' };
  function systemOf(id                    , role         )      {
    if (id && SYSTEMS[id]) return SYSTEMS[id];
    const S = root.CinderSim && root.CinderSim.Simulation, W = S && S.weaponProfiles, C = S && S.pistolCatalogue;
    const cat = id && PALIAS[id] || id, w = cat && W ? W[cat] : null;
    if (w && w.pistol) return pistolSys(cat          , w);
    if (role === 'PISTOL') { const c = cat && C && C[cat] ? cat : 'beretta92'; return pistolSys(c, W ? W[c] : null); }
    const r = role && ROLE[role];
    return r && SYSTEMS[r] || NONE;
  }
  /* The battle's own least time between two shots of a gun fired a round at a time (its profile's pause, less the
     fifteen per cent the battle's dice may take off it: weapons.js), within which a stroke worked by hand must end. */
  function pauseOf(id        )         {
    const S = root.CinderSim && root.CinderSim.Simulation, w = S && S.weaponProfiles && S.weaponProfiles[id];
    return w && w.pause > 0 ? w.pause * .85 : 0;
  }

  /* ---- the strokes ------------------------------------------------------------------------------------------------ */

  /* A self-loader's stroke `a` seconds after the shot: back to 1 at `out` of its cycle, home at its end. With the gun's own
     system `s` it is thrown back, slowing, and driven home, quickening (HOW A CARRIER RUNS, at the head of this file); a
     carrier that bounces is thrown off the front by `hop` and brought back by the same spring; without one, the plain
     triangle. */
  function strokeAt(a        , cycle        , out        , s      )         {
    if (!(a >= 0)) return 0;
    const t = cycle * out, home = cycle - t;
    if (a >= cycle) {
      if (!s || !(s.hop > 0)) return 0;
      /* thrown up at a speed that takes it `hop` high against the spring's pull g: it is down again in 2 (2 hop / g)^1/2 */
      const g = 2 * (1 - s.start) / (home * home), d = 2 * Math.sqrt(2 * s.hop / g), q = (a - cycle) / d;
      return q < 1 ? 4 * s.hop * q * (1 - q) : 0;
    }
    if (a < t) { const u = a / t, r = s ? s.left : 1; return (2 * u - (1 - r) * u * u) / (1 + r); }
    const w = (a - t) / home, g = s ? s.start : 1;
    return 1 - g * w - (1 - g) * w * w;
  }
  /* What a frame drawn at `now`, the last at `prev`, shows of the stroke of a shot at `shot`: fully back if its furthest
     point fell inside the interval, otherwise the more of its two ends. */
  function seen(shot        , prev        , now        , cycle        , out        , s      )         {
    const peak = shot + cycle * out;
    if (prev <= peak && now >= peak && now > shot) return 1;
    return Math.max(strokeAt(now - shot, cycle, out, s), strokeAt(prev - shot, cycle, out, s));
  }
  /* A belt drawn across by the carrier, `x` how far back it is: the feed's cam takes hold once the bolt has unlocked and is
     done before the carrier's end, so the belt stands, is snatched across and stands again. */
  const cam = (x        )         => { const q = Math.min(1, Math.max(0, (x - .12) / .7)); return q * q * (3 - 2 * q); };
  /* Something that hangs loose and rings: a spring of frequency w and damping z, carried exactly over any time dt (so that
     a slow frame and a fast one leave it in the same place). R = [where, how fast]. */
  function ring(R          , w        , z        , dt        )       {
    if (!(dt > 0) || !R[0] && !R[1]) return;
    const d = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), c = Math.cos(d * dt), s = Math.sin(d * dt), x = R[0], v = R[1];
    R[0] = e * (x * c + (v + z * w * x) / d * s); R[1] = e * (v * c - (w * w * x + z * w * v) / d * s);
    if (Math.abs(R[0]) < 1e-5 && Math.abs(R[1]) < 1e-3) R[0] = R[1] = 0;
  }
  /* A hand's move as a body makes it, smooth at both ends (the minimum-jerk curve, as hands.js times a reach). */
  const ease = (x        )         => x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (10 + x * (-15 + 6 * x));
  const span = (x        , a        , b        )         => ease((x - a) / (b - a));

  /* A turn-bolt worked by hand, `x` the share of his stroke (0 to 1) after he has come off the recoil: the hand to the
     handle, lifted (about a fifth of the time), back (the case thrown at the end of it), home, down, the hand back on
     the grip. `last`: the magazine is empty, and the bolt is left open for the reload (his hand goes back to the grip). */
  const BOLT = { reach: .13, lift: .3, back: .5, hold: .54, home: .72, down: .86 };
  function boltAt(P       , x        , last         )       {
    const B = BOLT;
    P.hand = x < B.reach ? span(x, 0, B.reach) : x < B.down ? 1 : 1 - span(x, B.down, 1);
    P.lift = x < B.reach ? 0 : x < B.lift ? span(x, B.reach, B.lift) : last || x < B.home ? 1 : 1 - span(x, B.home, B.down);
    P.back = x < B.lift ? 0 : x < B.back ? span(x, B.lift, B.back) : last || x < B.hold ? 1 : 1 - span(x, B.hold, B.home);
  }
  /* A pump racked, `x` the share of the stroke: back (the hull thrown in the last of it), a moment, and home. */
  const PUMP = { back: .42, hold: .52 };
  function pumpAt(P       , x        , last         )       {
    P.back = x < PUMP.back ? span(x, 0, PUMP.back) : last || x < PUMP.hold ? 1 : 1 - span(x, PUMP.hold, 1);
  }
  /* How long after the shot a man comes off the recoil and starts on the action (EST: a third of a second for a bolt,
     an eighth for a pump, the gun's own rise and fall), in his own time. */
  const SETTLE                         = { bolt: .3, pump: .12 };
  /* A double-action pull (EST, a trained man in a string: about a sixth of a second; Ed McGivern's five in two-fifths
     of a second is the record); the cylinder turns in its first two-thirds and locks, the hammer comes back through all
     of it and is released at the end. Staged and held, he lets it go again if the shot has not come a third of a second
     after it was due. */
  const PULL = { time: .17, turn: .67, staged: .92, give: .35 };
  /* (One gun 7.375) His finger on the trigger after the shot: held at the end of its travel while the gun cycles, then
     let out to its reset as he comes back onto his target (EST: held 60 ms, forward by a fifth of a second). It was back
     and forward again within a tenth, a flick no finger makes, and at thirty pictures a second often not drawn at all. */
  const TRIG = { hold: .06, out: .2 };
  /* The hanging belt, set swinging by each pull on it (EST: a damped sway of a few degrees at about 1.7 a second), and what
     hangs loose on a gun, which rattles at about twenty (EST). Each shot gives them a push; between shots they run down. */
  const SWING = { amp: .07, rate: 10.5, damp: .19 }, RATTLE = { rate: 126, damp: .16 };
  /* A port's cover thrown open by its spring: it swings through and bounces once off the side of the gun (EST). */
  const COVER = { time: .014, bounce: .16 };
  const coverAt = (a        )         => { if (!(a > 0)) return 0; const q = a / COVER.time; if (q < 1) return q * q; const b = (q - 1) / 1.3; return b < 1 ? 1 - 4 * COVER.bounce * b * (1 - b) : 1; };
  /* A DA/SA pistol let down after the lull the battle allows (pistols.js decockAfter). */
  const decockAfter = ()         => {
    const S = root.CinderSim && root.CinderSim.Simulation;
    return (S && S.pistolsModel && S.pistolsModel.decockAfter) || 5;
  };
  /* How long his hands take over a manual action, against a trained man's: his record's handling skill (0 to 1) sets it,
     a trained man's (0.6) taking the figures above, an expert's (0.9) six-tenths of them and a novice's (0.3) five-thirds
     (EST, from the spread of the quoted bolt times: 0.4-0.6 s, about 0.8, 1.5-3), within the battle's own bounds for a
     man's hands (0.6 to 2.2). Read from the record the battle has made (u.person); the drawing calls nothing of the
     battle's, so it can make nothing. */
  function handsOf(u         )         {
    const s = u.person && u.person.skills, h = s && s.handling;
    return typeof h === 'number' ? Math.min(2.2, Math.max(.6, Math.exp(-1.7 * (h - .6)))) : 1;
  }

  /* ---- a man's parts at the moment drawn -------------------------------------------------------------------------- */

                                 
                                                                                                     
                                                                                                                 
                                                                 
   
  /* Whether the player holds the trigger of the gun in his man's hands (pov-control.ts sets it: the battle does not keep it). */
  const HELD                                       = { by: null };
  /* Each man's, by the gun whose parts are drawn (a stand-in can be drawn for his gun in one view and not the other). */
  const STATE = new WeakMap                               ();
  /* A gun's state starts with no shot of its own: the last shot he fired (u.shotAt) may have been another gun's, the one
     he has just put away. */
  function fresh(s     , now        , id        , key        , u         )        {
    return { sys: s, stroke: 0, handle: 0, lift: 0, back: 0, hand: 0, hammer: 0, cyl: 0, shots: 0, trigger: 0, feed: 0,
      swing: 0, lag: 0, rattle: 0, dust: 0, barrel: 0, shut: 0, thrown: -1e9, sway: [0, 0], loose: [0, 0], rung: now, first: -1e9, now, prev: now, id, seenShot: u.shotAt ?? -1e9, shot: -1e9, hf: handsOf(u), pause: pauseOf(key),
      rlUntil: -1e9, rlStart: -1e9, rlEmpty: false, lastRounds: u.rounds ?? -1, wasLoading: false, locked: false };
  }

  /* The man's parts at the battle's drawn moment `now` (gl-world.js dT()), by the system of the gun `key` (his own unless
     a stand-in is drawn for it). Cached for the moment, so the world's model, the first person and the pose can each
     ask. `sim` is read for its time alone. */
  function partsOf(u         , now        , sim     , key         )        {
    const id = key || u.weaponId || u.weapon || '', own = u.weaponId || u.weapon || '';
    let M = STATE.get(u          );
    if (!M) { M = {}; STATE.set(u          , M); }
    let P = M[id], made = false;
    /* a gun changed in his hands starts afresh (P.id: the gun he held when it was made) */
    if (!P || P.id !== own) { P = fresh(key ? systemOf(key, u.weapon) : systemOf(u.weaponId, u.weapon), now, own, id, u); M[id] = P; made = true; }
    const at = u.shotAt ?? -1e9;
    /* (a shot can come between two asks at the same drawn moment: the player's own, fired between frames) */
    if (!made && P.now === now && P.seenShot === at) return P;
    P.prev = Math.max(P.now, now - .1); P.now = now;
    if (P.prev > now) P.prev = now;
    const s = P.sys, rounds = u.rounds ?? 1, fresher = at !== P.seenShot;
    /* the reload, read when it begins: how far through it he is, and whether the gun was empty (the hands' magazine
       change empties u.rounds until the new one is seated, hands.js, so it is the rounds before the reload that say,
       less the last round if it was fired since the frame before) */
    const rl = u.reloadUntil ?? -1e9, loading = rl > now;
    if (loading && P.rlUntil !== rl) { P.rlUntil = rl; P.rlStart = now; P.rlEmpty = P.lastRounds - (fresher ? 1 : 0) <= 0; }
    /* a reload just over: the next shot is taken whatever the rounds say (a full magazine is more than the empty one) */
    if (!loading && P.wasLoading) P.lastRounds = -1;
    P.wasLoading = loading;
    const rp = loading ? Math.min(1, Math.max(0, (now - P.rlStart) / Math.max(.2, rl - P.rlStart))) : 0;
    /* a new shot. A round gone from the gun says it was this gun's (a shoulder-fired missile sets the time too, and
       leaves the rifle's rounds alone); a chamber more turned for each round gone, however many came between frames. */
    if (fresher) {
      const gone = !loading && P.lastRounds >= 0 && rounds < P.lastRounds ? P.lastRounds - rounds : 0;
      /* (a gun whose rounds nobody counts takes every shot as its own) */
      if (gone || u.rounds == null || P.lastRounds < 0 || loading) {
        P.shot = at;
        P.shots += gone || 1;
        P.locked = false;
        if (P.first < 0) P.first = at;
        /* the shot shakes what hangs on the gun: it is carried to the moment of the shot, then pushed (this way or that by
           the shot's own count: no two alike, and no dice) */
        if (s.kind === 'belt' || s.kind === 'carrier') {
          const h = Math.sin((P.shots * 12.9898 + (P.seenShot % 7) * 4.1) * 43.7585), t = Math.max(0, at - P.rung);
          ring(P.sway, SWING.rate, SWING.damp, t); ring(P.loose, RATTLE.rate, RATTLE.damp, t);
          P.sway[1] += SWING.amp * SWING.rate * (.75 + .35 * h); P.loose[1] += RATTLE.rate * (.8 + .4 * h);
          P.rung = Math.max(P.rung, at);
        }
        if (s.kind === 'bolt' || s.kind === 'pump' || s.kind === 'revolver') P.hf = handsOf(u);
      }
      P.seenShot = at;
    }
    if (!loading) P.lastRounds = rounds;
    const shot = P.shot, a = now - shot, empty = !loading && rounds <= 0 && !u.noFirearm;
    P.stroke = 0; P.handle = 0; P.lift = 0; P.back = 0; P.hand = 0; P.cyl = 0; P.feed = 0; P.hammer = 0; P.lag = 0; P.shut = 0; P.barrel = 0;
    if (now > P.rung) { ring(P.sway, SWING.rate, SWING.damp, now - P.rung); ring(P.loose, RATTLE.rate, RATTLE.damp, now - P.rung); P.rung = now; }
    P.swing = P.sway[0]; P.rattle = P.loose[0];
    P.dust = P.first > -1e8 ? coverAt(now - P.first) : 0;
    /* the trigger: at the end of its travel for the shot (and through a burst), forward again within a tenth */
    P.trigger = (u.burstRemaining ?? 0) > 0 && a < .2 || a >= 0 && a < TRIG.hold ? 1 : a >= TRIG.hold && a < TRIG.out ? 1 - ease((a - TRIG.hold) / (TRIG.out - TRIG.hold)) : 0;
    switch (s.kind) {
      case 'slide': case 'toggle': case 'carrier': case 'belt': case 'recoil': {
        P.stroke = seen(shot, P.prev, now, s.cycle, s.out, s);
        /* held back on the last round, and through the reload until the new magazine is in (the AR's catch, a pistol's
           slide stop), where the gun holds open and was empty */
        if (s.open && (empty || loading && P.rlEmpty && rp < .82)) P.stroke = 1;
        P.handle = s.rides ? P.stroke : 0;
        if (s.kind === 'belt') {
          /* the belt is drawn across by the carrier, a link a round */
          const tb = s.cycle * s.out, x = strokeAt(a, s.cycle, s.out, s);
          P.feed = a >= 0 && a < s.cycle ? a < tb ? cam(x) : 1 : 0;
          /* (One gun 7.375) The belt is drawn by the battle's count of its rounds, and the count drops a round at the
             shot: `lag` is how far the drawn belt is behind it, a whole pitch as the round goes and none once the belt is
             across. A MAG's and a Minimi's feed lever takes it half on each stroke; a PKM's nearly all on the way back
             (`bites`). It goes by where the carrier is (cam), so it is snatched across, up to two metres a second (a PKM's,
             filmed), and stands still between. */
          if (a >= 0 && a < s.cycle) P.lag = a < tb ? 1 - s.bites * cam(x) : (1 - s.bites) * cam(x);
          /* Its bolt. These guns fire from an open bolt: held back on the sear between bursts, forward as each round goes
             and thrown back by it; home again by the next while the trigger is held, or on nothing once the belt is out. */
          const on = (u.burstRemaining ?? 0) > 0 || empty || !!(HELD.by && HELD.by(u));
          P.shut = a >= 0 && a < tb ? 1 - seen(shot, P.prev, now, s.cycle, s.out, s) : a < s.cycle && a >= tb ? (on ? 1 - x : 0) : empty ? 1 : 0;
        }
        if (s.kind === 'belt' && s.rides) P.handle = 1 - P.shut;
        /* a recoiling barrel: back as the round goes (its travel in 5 ms) and home again while the bolt is still on its way */
        if (s.barrel > 0) P.barrel = seen(shot, P.prev, now, .032, .15, s);
        break;
      }
      case 'bolt': case 'pump': {
        /* in his own time, but done before the battle can fire the gun again (its least time between shots), so a slow
           man's stroke is hurried rather than caught open by the shot */
        const room = P.pause > 0 ? P.pause * .92 : 1e9, need = (SETTLE[s.kind] + s.cycle) * P.hf, k = need > room ? room / need : 1;
        const start = SETTLE[s.kind] * P.hf * k, dur = s.cycle * P.hf * k, x = (a - start) / dur, last = rounds <= 0;
        if (loading) {
          /* loaded through the action left open after the last round, then home (and down) at the end; topped up with
             rounds still in it, the action stays closed */
          if (P.rlEmpty) {
            P.back = 1 - span(rp, .82, .95);
            if (s.kind === 'bolt') { P.lift = 1 - span(rp, .92, .98); P.hand = span(rp, .7, .78) * (1 - span(rp, .97, 1)); }
          }
        } else if (a >= 0 && x > 0 && (x < 1 || last)) {
          if (s.kind === 'bolt') boltAt(P, Math.min(x, 1), last); else pumpAt(P, Math.min(x, 1), last);
          /* the case leaves at the end of the back stroke */
          const tb = shot + start + dur * (s.kind === 'bolt' ? BOLT.back : PUMP.back);
          if (now >= tb && P.thrown < tb) P.thrown = tb;
        }
        P.handle = P.back;
        break;
      }
      case 'rocket': {
        /* loaded with the hammer down; thumbed back as he comes to fire (he has a target in his sights, or the player
           holds him), falling on the shot */
        P.hammer = !loading && rounds > 0 && (u.aimTarget != null || !!u.possessed) ? 1 : 0;
        break;
      }
    }
    /* ---- the hammer ---- */
    const h = s.hammer;
    if (h === 'sa' || h === 'dasa') {
      /* cocked between shots (a DA/SA gun until the lull lets it down, or the slide run home on a reload from empty),
         pushed past full cock by the slide */
      const cocked = h === 'sa' || a < decockAfter() || loading && P.rlEmpty;
      P.hammer = (cocked || P.stroke > .3 ? 1 : 0) + .15 * P.stroke;
    } else if (h === 'da') {
      /* drawn back by the pull: as the shot comes due for a man firing a string, or for the shot's own frame */
      let pull = 0;
      if (!u.possessed && rounds > 0 && !loading && a > 0 && a < 3 && u.cooldown != null) {
        const cd = cooldownAt(u, now, sim), T = PULL.time * P.hf;
        if (cd > T) pull = 0;
        else if (cd > 0) pull = PULL.staged * (1 - cd / T);
        else if (cd > -PULL.give) pull = PULL.staged;
        else pull = PULL.staged * Math.max(0, 1 - (-cd - PULL.give) / .15);
      }
      P.hammer = Math.max(pull, seen(shot, P.prev, now, .006, .99));
      P.cyl = Math.min(1, pull / (PULL.staged * PULL.turn));
      /* a cylinder that has turned and locked stays turned when the pull is let go without a shot (the chamber passed by) */
      if (P.cyl >= 1) P.locked = true;
      else if (P.locked) { P.locked = false; P.shots++; P.cyl = 0; }
      P.trigger = Math.max(P.trigger, pull);
    }
    return P;
  }
  /* The time before he may fire again, at the moment drawn (the drawn moment can lag the battle's time by a step). */
  function cooldownAt(u         , now        , sim     )         {
    return (u.cooldown ?? 0) + (sim && typeof sim.time === 'number' ? sim.time - now : 0);
  }

  /* ---- where each part of a gun is -----------------------------------------------------------------------------------

     A part's place is a list of rigid moves done one after another, p' = M (p - o) + o + d: M a turn about the point o, d a
     shift. null: where it was made. HIDE (an empty list): not there. All in the weapon's own frame, in metres (x forward, y
     to the right, z up from the sight line; the bore at z = -sightH).

     q   the part: its tag (which part of the gun), its number j where there are several, its box (c, s)
     C   how the gun is being drawn: ap his parts (partsOf), pv a pistol's (pov-control.ts pistolView), reload how far
         through one he is (0 to 1), u the man, near another man's gun, deployed on its legs, sup what the hands have
         done with the magazine, noMag, boltOpen, chargeBack (m) a gun on a table, legs how high its bipod's hinge
         stands over the ground (m)
     S   the gun (pov-weapons.ts SPECS). S.at holds its hinges, by name: cover, handle, dust, breech, legs, latch, and the trigger's pin, trig */
                                                                         
  const HIDE         = [], PI = Math.PI;
  /* the turn by an angle about a line through the origin along `ax` (of unit length) */
  function turn(ax          , a        )           {
    const c = Math.cos(a), s = Math.sin(a), t = 1 - c, x = ax[0], y = ax[1], z = ax[2];
    return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
  }
  const X = [1, 0, 0], Y = [0, 1, 0];
  const shift = (x        , y = 0, z = 0)         => [{ d: [x, y, z] }];
  const hinge = (ax          , a        , o          )                => a ? [{ M: turn(ax, a), o }] : null;
  /* How far each kind of gun's loose things swing for a push (rad; EST: a Minimi's legs and handle rattle in their catches,
     a MAG's handle flops, a Kalashnikov's magazine rocks a little in a well cut to take a dirty one). */
  const LOOSE                                         = {
    m249: { legs: .022, handle: .02, box: .012 }, m240b: { legs: .012, handle: .03, box: .012 }, pkm: { legs: .02, handle: .022, box: .008 },
    rpd: { legs: .02, box: .006 }, ak: { mag: .0045 }, svd: { mag: .003 }, m82: { legs: .008, handle: .02 }, ebr: { legs: .006 }, awm: { legs: .006 },
  };
  /* a trigger turns on a pin at the top of it; a few slide straight back (a Colt's, a Tokarev's) */
  function trigger(q     , S     , travel        )                {
    if (!(travel > 0)) return null;
    if (S.slides || q.k !== 'mesh') return shift(-travel);
    const T = S.at && S.at.trig;
    return T ? hinge(Y, travel / T.l, T.o) : hinge(Y, travel / (q.s[2] * .72), [q.c[0], q.c[1], q.c[2] + q.s[2] * .42]);
  }
  /* (One gun 7.375) A belt's round moved along its run from the slot it was built in (j) to where it is drawn, `lag`
     pitches further from the gun: turned with the run where the run turns (about the gun's own length, through the
     round's middle) and shifted to its new place. The hanging part bows with the gun's shaking (`sw`, swing): held at the
     tray's lip and at the mouth of its box, so most in the middle; an empty belt hanging `free` swings from the lip like a
     pendulum. One move, written over for each part (the drawing uses it at once). */
  const BELT_X      = [{ M: null, o: [0, 0, 0], d: [0, 0, 0] }], BELT_A = [0, 0, 0, 0], BELT_B = [0, 0, 0, 0];
  function alongBelt(R     , j        , lag        , sw        , free         )         {
    const at = root.CinderViewmodels.beltAt, m = BELT_X[0], a = at(R, j * R.pitch, BELT_A), s1 = (j + lag) * R.pitch, b = at(R, s1, BELT_B);
    const w = Math.atan2(b[3], b[2]) - Math.atan2(a[3], a[2]);
    m.M = Math.abs(w) > 1e-4 ? turn(X, w) : null;
    m.o[0] = R.x; m.o[1] = a[0]; m.o[2] = a[1];
    let dy = b[0] - a[0], dz = b[1] - a[1];
    if (sw && s1 > R.sLip) {
      const run = R.sMouth - R.sLip, k = free ? (s1 - R.sLip) * sw : s1 < R.sMouth ? Math.sin((s1 - R.sLip) / run * PI) * run * sw * .6 : 0;
      dy += -b[3] * k; dz += b[2] * k;
    }
    m.d[0] = 0; m.d[1] = dy; m.d[2] = dz;
    return BELT_X;
  }
  /* The cocking handle at the end of a reload: how far back it is (m) at p of the reload. It is drawn the whole way and let
     go. A handle on the carrier goes as far as the carrier does; one of its own, only as far as its slot lets it (S.pull).
     The hand that draws it is placed by this too. */
  const drawn = (S     , p        , far         )         => p > .8 && p < .95 ? Math.sin((p - .8) / .15 * PI) * (S.pull || (far || S.travel || .058) * .95) : 0;
  /* m: a magazine hooked in at the front is this far out at the back when it has swung clear (EST) */
  const SWUNG = .035;
  const magOf = (u     )         => { const S = root.CinderSim && root.CinderSim.Simulation, w = u && S && S.weaponProfiles && S.weaponProfiles[u.weaponId]; return w && w.magazine || 0; };

  function place(q     , C     , S     )                {
    if (S.fam === 'pistolX') return placePistol(q, C, S);
    const tag = q.tag, p = C.reload || 0, AP      = C.ap, A             = AP && AP.sys, H = S.at || {}, u = C.u;
    const loose = LOOSE[S.loose], rattle = AP && loose ? AP.rattle : 0;
    /* a belt gun's cover is lifted, held up while the belt is laid in and shut on it */
    const lid = H.cover && p > .1 && p < .8 ? (S.lift || .9) * span(p, .1, .17) * (1 - span(p, .72, .79)) : 0;
    switch (tag) {
      case undefined: case null: return null;
      case 'mag': case 'top': case 'follower': case 'box': case 'round': {
        /* (The range) a gun with no magazine in it (guns.ts): none drawn in its well, outside a magazine change */
        const mag = tag === 'mag' || tag === 'top' || tag === 'follower';
        if (mag && S.tube) return null;   // the rifle over a 40 mm tube: what is loaded is the tube
        if (mag && C.noMag && !p) return HIDE;
        /* the rounds at the top of it, seen through the port: while they are there, less the one in the barrel; and what
           pushes them up, once they are not */
        const left = u && (!p || p < .45) ? (u.rounds ?? 9) - 1 : 9;
        if (tag === 'top' && left <= (q.j || 0) || tag === 'follower' && left > 0) return HIDE;
        /* (7.7.1) a launcher's grenade is gone once it is fired, until the next is loaded */
        if (tag === 'round' && u && (u.rounds ?? 1) <= 0 && (!p || p < .45)) return HIDE;
        /* the 40 mm: the tube is run forward, the empty case drops out of the gap behind it, a new round comes up into that gap
           from below on the left, goes forward into the tube and home with it */
        if (tag === 'round' && S.tube) {
          if (!p) return null; if (p < .45) return HIDE;
          const k = span(p, .45, .6), on = span(p, .6, .7);
          return shift(S.tube.run * on * (1 - span(p, .76, .86)), -.05 * (1 - k), -.13 * (1 - k));
        }
        if (!p) return rattle && mag && loose.mag && S.rock ? hinge(Y, rattle * loose.mag, [S.rock[0], 0, S.rock[1]]) : rattle && tag === 'box' && loose.box ? hinge(X, rattle * loose.box, [0, 0, q.c[2] + q.s[2] / 2]) : null;
        /* HOW A MAGAZINE LEAVES ITS WELL, so many metres along its way: straight down; or, where it hooks in at the front and is
           swung up at the back (a Kalashnikov's, an SVD's, an M14's), swung out about that hook first and down after. x, y: how
           far it has gone aside besides, once it is clear of the gun. */
        const leave = (out        , x = 0, y = 0)         => S.rock ? [{ M: turn(Y, -S.rock[2] * Math.min(1, out / SWUNG)), o: [S.rock[0], 0, S.rock[1]], d: [x, y, -Math.max(0, out - SWUNG)] }] : [{ d: [x, y, -out] }];
        /* (By hand 7.37.9) a magazine in a change where the battle's strokes have it: in his hand, falling, or gone */
        const sp = C.sup;
        if (sp && mag) { if (sp.hide) return HIDE; return sp.off ? leave(sp.off[2] < 0 ? -sp.off[2] : 0, sp.off[0], sp.off[1]) : null; }
        /* a shell goes into a recoilless gun from behind, a grenade onto an RPG from in front */
        const along = tag === 'round' ? H.breech ? -1 : 1 : 0;
        if (p < .18) { const k = p / .18; return along ? HIDE : leave(k * k * .32); }
        if (p < .45) return HIDE;
        if (p < .72) { const k = 1 - (p - .45) / .27; if (along) return shift(along * k * (q.s[0] + .1), 0, 0); const aside = span(k, .45, 1); return leave(k * .22, -aside * .04, -aside * .05); }
        return null;
      }
      case 'tube': return S.tube && p > .06 && p < .9 ? shift(S.tube.run * span(p, .08, .17) * (1 - span(p, .76, .86))) : null;
      case 'belt': case 'tip': case 'beltOut': {
        /* (One gun 7.375) The belt by the battle's count. Slot j is the j-th round from the gun, so it holds a round while
           more than j are left in the gun: the end of the belt comes up out of its box and into the gun as it runs dry,
           and a new belt is whole once it is laid in. One round in four is a tracer, counted from the belt's end, so the
           tipped rounds come up the belt as it is fired. An empty belt that stays whole (a PKM's) hangs out of the other
           side, a link for each round gone. */
        if (p > .12 && p < .7) return HIDE;
        const out = tag === 'beltOut', R = out ? S.beltOut : S.beltRun;
        if (!R || !R.Y) return null;
        const belt = A && A.kind === 'belt', lag = belt && AP.lag || 0, sw = belt && AP.swing || 0;
        if (out) {
          const cap = magOf(u), gone = cap && !p ? cap - (u.rounds ?? cap) : 0;
          if (q.j > gone) return HIDE;
          /* they hang in front of the port's flap, so each case that knocks the flap open kicks them outwards (EST: a third
             of a radian at the lip) */
          const kick = H.dust && H.dust.each && AP ? R.sd * .34 * cam(AP.stroke) : 0;
          return lag || sw || kick ? alongBelt(R, q.j + 1, -lag, sw + kick, true) : null;
        }
        const left = u && p < .7 ? u.rounds ?? 1e9 : 1e9;
        if (q.j >= left) return HIDE;
        if ((tag === 'tip' || q.tip) && ((left < 1e8 ? left - q.j : q.j) & 3) !== 0) return HIDE;
        return lag || sw ? alongBelt(R, q.j, lag, sw, false) : null;
      }
      /* (One gun 7.375) the carrying handle: standing as he carries the gun by it, laid over to the side away from the belt
         to shoot (in his own hands, and on its bipod), and out of the way of the cover when that is lifted to load */
      case 'handle': {
        const over = !C.near || C.deployed ? 1 : H.cover && p ? span(p, .03, .1) * (1 - span(p, .8, .9)) : 0;
        const a = (S.fold || 1.35) * (S.feedRight ? 1 : -1) * over + (loose && loose.handle ? rattle * loose.handle : 0);
        return hinge(X, a, H.handle || [0, 0, -S.sightH]);
      }
      /* back to the end of its travel for the shot, held through a burst */
      case 'trigger': return AP && A && AP.trigger ? trigger(q, S, A.trig * AP.trigger) : null;
      case 'hammer':
        /* the RPG-7's: cocked back on its pin with a grenade in, down when it has fallen */
        return S.hammerPivot && AP && AP.hammer < 1 ? hinge(Y, (1 - AP.hammer) * .9, S.hammerPivot) : null;
      case 'dust': {
        /* a cover over the port: an AR's springs open with the first round and hangs there; a PKM's is pushed open by each
           case as the bolt brings it out, and shuts behind it */
        const D = H.dust; if (!D) return null;
        const o = D.each ? AP ? cam(AP.stroke) : 0 : Math.max(AP ? AP.dust : 0, AP && AP.stroke > .02 || C.boltOpen ? 1 : 0);
        return hinge(X, D.a * o, D.o);
      }
      case 'barrel': return AP && AP.barrel && A ? shift(-A.barrel * AP.barrel) : null;
      /* A belt-fed gun's cover opens on its hinge at the front for the belt, with what is mounted on it. */
      case 'cover': return lid ? hinge(Y, lid, H.cover) : null;
      case 'leaf': case 'optic': case 'scope': case 'lens': return lid && (tag === 'leaf' ? S.leafOn === 'cover' : S.onCover) ? hinge(Y, lid, H.cover) : null;
      case 'venturi': {
        /* the recoilless gun's breech, swung aside on its hinge to load it */
        return H.breech && p > .06 && p < .9 ? hinge(X, H.breech.a * span(p, .06, .16) * (1 - span(p, .78, .88)), H.breech.o) : null;
      }
      case 'bipodL': case 'bipodR': {
        const L = H.legs; if (!L) return null;
        const sd = tag === 'bipodR' ? 1 : -1, o = [L.o[0], L.o[1] * sd, L.o[2]];
        if (C.legs == null) return rattle && loose.legs ? hinge(X, rattle * loose.legs * sd, o) : null;
        /* standing on them: each leg out to its side by L.splay and as far forward as lets its foot down to the ground; the
           turn is the one that takes the leg from where it lay to there (about the line square to both) */
        const z = -Math.min(.985 * Math.cos(L.splay), Math.max(.2, C.legs / L.l)), y = Math.sin(L.splay) * sd, x = Math.sqrt(Math.max(0, 1 - y * y - z * z));
        const f = L.dir, a = [f[1] * z - f[2] * y, f[2] * x - f[0] * z, f[0] * y - f[1] * x], n = Math.hypot(a[0], a[1], a[2]) || 1;
        return hinge([a[0] / n, a[1] / n, a[2] / n], Math.atan2(n, f[0] * x + f[1] * y + f[2] * z), o);
      }
      case 'charge': case 'bolt': case 'slide': case 'pump': case 'boltBody': {
        const manual = A && (A.kind === 'bolt' || A.kind === 'pump'), far = S.travel || A && A.travel || 0;
        let back = 0;
        /* the reload: the handle worked back and let go at the end (a turn-bolt's and a pump's are worked by his hand, below): by the
           hand that draws it where the battle has one on it (C.rack, how much of its way: gl-world.ts rifleSupport) */
        if (!manual && tag !== 'slide') back = C.rack != null ? C.rack * (S.pull || (far || .058) * .95) : drawn(S, p, far);
        if (AP && A) {
          if (A.kind === 'bolt') {
            /* a turn-bolt: the handle lifted on the bolt's own axis and the bolt drawn back, by his hand */
            if (tag === 'bolt') { const M         = []; if (AP.lift) M.push({ M: turn(X, AP.lift * A.lift), o: [0, 0, -S.sightH] }); if (AP.back) M.push({ d: [-AP.back * far, 0, 0] }); return M.length ? M : null; }
            if (tag === 'boltBody') back = AP.back * far;
          } else if (A.kind === 'pump') {
            /* the fore-end racked, and the bolt behind the port with it (a centimetre later: the first of the fore-end's way
               unlocks it) */
            if (tag === 'pump') back = AP.back * far;
            if (tag === 'bolt') back = Math.max(0, AP.back * far - .012);
          } else {
            /* the carrier back on a shot (held back where the gun holds open), and the handle with it where it rides it; an
               open-bolt gun's is held back between bursts */
            /* (and one held open on an empty magazine goes home when its catch is struck, the full magazine in: C.shut) */
            if (tag === 'bolt' || tag === 'slide') back = Math.max(back, (A.kind === 'belt' ? 1 - (AP.shut || 0) : p && C.shut ? 0 : AP.stroke) * far);
            if (tag === 'charge' && A.rides) back = Math.max(back, AP.handle * far);
          }
        }
        /* (The range) the bolt held open on an empty magazine, or locked back by hand (guns.ts): back in the port */
        if (C.boltOpen && (tag === 'bolt' || tag === 'slide')) back = Math.max(back, C.boltOpen);
        if (C.chargeBack && tag === 'charge') back = Math.max(back, C.chargeBack);
        return back ? shift(-back) : null;
      }
    }
    return null;
  }
  /* A pistol's parts, from what pov-control.ts works out of the battle each frame (C.pv). */
  function placePistol(q     , C     , S     )                {
    const tag                     = q.tag, pv = C.pv; if (!pv || !tag) return null;
    const bz = -S.sightH, u = C.u;
    /* the front sight goes with what it stands on: the slide, a barrel, a barrel that tips; one on a frame stays */
    if (tag === 'post') return S.postOn ? placePistol({ ...q, tag: S.postOn }, C, S) : null;
    if (tag === 'slide' || tag === 'bolt') return pv.slide > 0 ? shift(-S.travel * pv.slide) : null;
    /* the hammer back on its pin: about 60 degrees from down to full cock (EST, from the geometry; 7.7.1, from 54) */
    if (tag === 'hammer') return S.hammerPivot && pv.hammer > 0 ? hinge(Y, -1.05 * pv.hammer, S.hammerPivot) : null;
    /* Working parts 7.7.1: the trigger back through its own travel (pistols.js: its single- or double-action figure) */
    if (tag === 'trig') return trigger(q, S, pv.trig);
    if (tag === 'mag') return pv.magHide ? HIDE : pv.mag ? shift(S.magDir[0] * pv.mag, 0, S.magDir[2] * pv.mag) : null;
    /* (One gun 7.375) The barrel is the frame's. It comes back locked to the slide, then is stopped and its breech dropped out
       of the slide: a Browning's lets go between 2.3 and 5.1 mm of the slide's way (a .45 filmed), tilting about where the
       slide's nose carries it, a degree and a half (tilt, brec); a Beretta's and a P38's stays level, a Makarov's does not
       move. A Luger's goes back 13 mm with the toggle shut (quoted). */
    if (S.toggle && (tag === 'barrel' || tag.startsWith('tgl'))) {
      /* The Luger's toggle: the rear link turns up about its pin, the knee rises and the front link draws the breechblock
         back along the receiver: all of it on the barrel's own way back, which comes first. */
      const g = S.toggle, o = Math.max(0, (pv.toggle || 0) - .16) / .84, run = pv.held ? 0 : -(S.brec || .013) * Math.min(1, (pv.toggle || 0) / .24);
      if (tag === 'barrel') return run ? shift(run) : null;
      if (!o && !run) return null;
      const Lr = g.k - g.p0, Lf = g.b - g.k, a = (g.a || 1.05) * o, Kx = g.p0 + Lr * Math.cos(a), Kz = g.z + Lr * Math.sin(a);
      const bb = Math.asin(Math.min(1, (Kz - g.z) / Lf)), Bx = Kx + Lf * Math.cos(bb);
      if (tag === 'tglR') return [{ M: turn(Y, -a), o: [g.p0, 0, g.z], d: [run, 0, 0] }];
      if (tag === 'tglF') return [{ M: turn(Y, bb), o: [g.b, 0, g.z], d: [Bx - g.b + run, 0, 0] }];
      if (tag === 'tglB') return shift(Bx - g.b + run);
      return tag === 'tglK' ? shift(Kx - g.k + run, 0, Kz - g.z) : null;
    }
    if (tag === 'barrel') {
      const d = S.travel * (pv.slide || 0);
      if (!(d > 0) || !(S.brec || S.tilt)) return null;
      const M         = [], back = Math.min(S.brec || 0, d);
      if (S.tilt) M.push({ M: turn(Y, -S.tilt * Math.min(1, Math.max(0, d - .0023) / .0028)), o: [S.s1 - back, 0, bz] });
      M.push({ d: [-back, 0, 0] });
      return M;
    }
    /* the next round at the top of the magazine, seen in the port with the slide back: there while the gun has one */
    if (tag === 'next') return pv.magHide || pv.mag > 0 || u && (u.rounds ?? 1) <= 0 ? HIDE : null;
    /* the slide stop, up in the slide's notch while it holds the slide open on an empty magazine */
    if (tag === 'stop') return pv.held ? shift(0, 0, .002) : null;
    const Cy = S.cyl;
    if (Cy) {
      const rim = tag.startsWith('rim'), nose = tag.startsWith('nose');
      if (rim || nose) {
        const k = +tag.slice(rim ? 3 : 4), cap = S.cap || 6, p = C.reload || 0;
        if (pv.swing || pv.brk || p) { if (!(k < pv.rims) || nose && p < .4) return HIDE; }
        /* shut: a fired chamber keeps its case, and its bullet is gone. The chamber under the hammer is the last one fired,
           and the ones before it round the cylinder the ones before that. */
        else if (nose && u) { const t = Math.round(pv.cyl / (PI / 3)), gone = cap - (u.rounds ?? cap); if ((((t - k) % 6) + 6) % 6 < gone) return HIDE; }
      }
      const M         = [], round = tag === 'cyl' || rim || nose, z = Cy.z != null ? Cy.z : bz;
      if (round) M.push({ M: turn(X, pv.cyl + (pv.pull || 0) * PI / 3), o: [0, 0, z] });
      if (pv.swing && (round || tag === 'crane')) M.push({ M: turn(X, 1.4 * pv.swing), o: [0, Cy.crane[0], Cy.crane[1]] });
      if (pv.brk && S.pf === 'topbreak' && (round || tag === 'brk')) M.push({ M: turn(Y, 1.05 * pv.brk), o: [Cy.hinge[0], 0, Cy.hinge[1]] });
      /* the catch over a Webley's frame: thumbed back to let it open, and snapped over again as it shuts */
      if (tag === 'latch' && S.at && S.at.latch && pv.brk) M.push({ M: turn(Y, -.25 * Math.min(1, pv.brk * 5)), o: S.at.latch });
      return M.length ? M : null;
    }
    return null;
  }
  /* A list of moves done to a point and to a direction; and all of them as one matrix of three rows of four, for the
     graphics card (nothing at all of a part that is not there). */
  const mul = (M          , v          )           => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  function moved(L               , p          )           {
    if (L) for (const T of L) { if (T.M) { const o = T.o            , r = mul(T.M, [p[0] - o[0], p[1] - o[1], p[2] - o[2]]); p = [r[0] + o[0], r[1] + o[1], r[2] + o[2]]; } if (T.d) p = [p[0] + T.d[0], p[1] + T.d[1], p[2] + T.d[2]]; }
    return p;
  }
  const turned = (L               , v          )           => { if (L) for (const T of L) if (T.M) v = mul(T.M, v); return v; };
  function matrix(L               , out                         , at        )       {
    if (L === HIDE) { for (let i = 0; i < 12; i++) out[at + i] = 0; return; }
    const o = moved(L, [0, 0, 0]), x = turned(L, X), y = turned(L, Y), z = turned(L, [0, 0, 1]);
    for (let i = 0; i < 3; i++) { out[at + i * 4] = x[i]; out[at + i * 4 + 1] = y[i]; out[at + i * 4 + 2] = z[i]; out[at + i * 4 + 3] = o[i]; }
  }

  root.CinderActions = { SYSTEMS, systemOf, partsOf, strokeAt, seen, ease, handsOf, pauseOf, BOLT, PUMP, PULL, SETTLE, SWING, HELD, HIDE, place, drawn, moved, turned, matrix };
  if (typeof module !== 'undefined') module.exports = root.CinderActions;
})(typeof globalThis !== 'undefined' ? globalThis : this);

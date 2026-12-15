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
    cyclic: o.cyclic ?? 0,
  });
  /* A self-loader's carrier: out of battery for 0.85 of the gun's cycle at its cyclic rate (EST: the rest is the moment
     in battery and the lock time), three-tenths of it going back (EST from the measured gas guns: an M4 about 20 ms back
     and 45 home; a PKMS 26-29 ms back in an 85-90 ms cycle). */
  const carrier = (cyclic        , o               = {})      => sys('carrier', { cycle: .85 * 60 / cyclic, out: .3, cyclic, ...o });
  const belt = (cyclic        , o               = {})      => sys('belt', { cycle: .85 * 60 / cyclic, out: .3, cyclic, ...o });
  const SYSTEMS                      = {
    /* The ARs: the carrier's flank in the ejection port (the carrier goes back about 94 mm; the drawing moves what shows
       in the port, about 45 mm); the handle stays forward; the bolt held back on an empty magazine. The patrol rifle and
       the M110 fire a round a pull: an AR-15's carrier cycles as an M4's does, an SR-25's a little slower (EST). */
    m4a1: carrier(825, { open: true, travel: .045, trig: .006 }),
    carbineSuppressed: carrier(825, { open: true, travel: .045, trig: .006 }),
    /* (Pristan 7.10) the special forces' suppressed carbine and the .300 Blackout beside it: ARs both, at the battle's
       cyclic rates (marksmanship.js). */
    m4sd: carrier(825, { open: true, travel: .045, trig: .006 }),
    blk300: carrier(850, { open: true, travel: .045, trig: .006 }),
    ar15p: carrier(825, { open: true, travel: .045, trig: .006 }),
    m110: carrier(700, { open: true, travel: .05, trig: .006 }),
    /* The Kalashnikovs: the carrier and the handle on it together, about 100 mm (EST); no hold-open. */
    ak74: carrier(650, { rides: true, travel: .1, trig: .006 }),
    ak103: carrier(600, { rides: true, travel: .1, trig: .006 }),
    akm: carrier(600, { rides: true, travel: .1, trig: .006 }),
    /* The SVD: the reloading handle is on the carrier, and the magazine's follower holds it back after the last round
       (its service manual); a longer cartridge, a longer stroke (EST 120 mm). */
    svd: carrier(650, { rides: true, open: true, travel: .12, trig: .006 }),
    /* Delayed blowback: the bolt in the port, the cocking handle up in its tube and still (hence the HK slap); no
       hold-open. */
    mp5: carrier(800, { travel: .065, trig: .005 }),
    g3: carrier(600, { travel: .1, trig: .005 }),
    /* The op-rod rifles: the operating rod's handle on the right, back on every shot; the bolt held open (the Garand
       throws its clip out as it does). */
    garand: carrier(600, { rides: true, open: true, travel: .11, trig: .006 }),
    m14: carrier(700, { rides: true, open: true, travel: .095, trig: .006 }),
    dmr762: carrier(700, { rides: true, open: true, travel: .095, trig: .006 }),
    /* The M1014: the handle sits in the bolt carrier and rides it; it locks open when fired dry. */
    shotgun: carrier(520, { rides: true, open: true, travel: .095, trig: .006 }),
    /* A 12.7 mm self-loader: a heavy carrier on a slow cycle. */
    amr127: carrier(450, { open: true, travel: .07, trig: .006 }),
    /* Open-bolt guns fed from a magazine. */
    bar: carrier(500, { rides: true, travel: .1, trig: .006 }),
    thompson: carrier(700, { rides: true, travel: .07, trig: .006 }),
    /* The belt-fed guns: the belt pulled across a link a shot (link pitch EST: an M27 link about 12 mm, an M13 15, a
       PKM's belt 18). */
    m249: belt(750, { travel: .05, pitch: .012, trig: .006 }),
    m240b: belt(600, { travel: .06, pitch: .015, trig: .006 }),
    pkm: belt(700, { travel: .06, pitch: .018, trig: .006 }),
    rpd: belt(650, { travel: .06, pitch: .013, trig: .006, rides: true }),
    mg42: belt(1200, { travel: .06, pitch: .015, trig: .006 }),
    m60: belt(550, { travel: .06, pitch: .015, trig: .006 }),
    /* The turn-bolts, by hand: an AI .338's six lugs open in 60 degrees, a Remington 700's or a Mauser's two in 90; the
       throw the cartridge's length and some (EST: .338 Lapua 110 mm, .308 85, 8 mm Mauser 95); a trained man's stroke
       about 0.8 s (EST: an expert 0.4-0.6 s, a recruit 1.5-3). */
    sniper338: sys('bolt', { cycle: .8, lift: 1.05, travel: .11, trig: .003 }),
    hunting308: sys('bolt', { cycle: .8, lift: 1.57, travel: .085, trig: .004 }),
    kar98: sys('bolt', { cycle: .85, lift: 1.57, travel: .095, trig: .005 }),
    /* The pump: about 95 mm of stroke, worked in 0.3-0.5 s by a trained man (EST). */
    r870: sys('pump', { cycle: .4, travel: .095, trig: .006 }),
    /* The RPG-7's hammer; the M107's barrel (25 mm, as quoted), on a cycle of about a tenth of a second (EST). */
    rpg7: sys('rocket', { trig: .006 }),
    m107: sys('recoil', { cycle: .1, out: .3, travel: .025, trig: .005 }),
  };
  const NONE = sys('none');
  /* The pistols of the catalogue (pistols.js) by their own figures: the system from the release, the hammer from the
     trigger (single action and double-then-single show a hammer; a striker or a double-action-only gun has none to see),
     the trigger's travel the catalogue's (its double action's for a revolver and a DA/SA gun's first pull), the slide's
     travel the case's length and some (EST: about 40 mm for a 9 mm, as pov-weapons.js draws it). */
  const PISTOLS = new Map             ();
  function pistolSys(id        , w     )      {
    let s = PISTOLS.get(id);
    if (s) return s;
    const S = root.CinderSim && root.CinderSim.Simulation, G = S && S.pistolCatalogue && S.pistolCatalogue[id];
    const t = G && G.trig || {}, kind = t.kind;
    const rev = !!(G && (G.release === 'swing' || G.release === 'break')), toggle = !!(G && G.action === 'toggle');
    /* The Mark IV's hammer is inside its receiver; the Luger is striker-fired; the LCP is double-action only. */
    const hammer         = rev ? 'da' : toggle || id === 'mk4' ? null : kind === 'SA' ? 'sa' : kind === 'DA/SA' ? 'dasa' : null;
    s = sys(rev ? 'revolver' : toggle ? 'toggle' : 'slide', {
      hammer, travel: pistolTravel(w), open: !rev && id !== 'lcp', cycle: id === 'lcp' ? .032 : .042,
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

  /* A self-loader's stroke `a` seconds after the shot: back to 1 at `out` of its cycle, home at its end. */
  function strokeAt(a        , cycle        , out        )         {
    if (!(a >= 0) || a >= cycle) return 0;
    const t = cycle * out;
    return a < t ? a / t : 1 - (a - t) / (cycle - t);
  }
  /* What a frame drawn at `now`, the last at `prev`, shows of the stroke of a shot at `shot`: fully back if its furthest
     point fell inside the interval, otherwise the more of its two ends. */
  function seen(shot        , prev        , now        , cycle        , out        )         {
    const peak = shot + cycle * out;
    if (prev <= peak && now >= peak && now > shot) return 1;
    return Math.max(strokeAt(now - shot, cycle, out), strokeAt(prev - shot, cycle, out));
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
  /* The belt's swing as the gun shakes it (EST: a damped sway of a few degrees at about 1.7 a second). */
  const SWING = { amp: .07, decay: .5, rate: 10.5 };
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

                                 
                                                                                                     
                                                                                                                 
   
  /* Each man's, by the gun whose parts are drawn (a stand-in can be drawn for his gun in one view and not the other). */
  const STATE = new WeakMap                               ();
  /* A gun's state starts with no shot of its own: the last shot he fired (u.shotAt) may have been another gun's, the one
     he has just put away. */
  function fresh(s     , now        , id        , key        , u         )        {
    return { sys: s, stroke: 0, handle: 0, lift: 0, back: 0, hand: 0, hammer: 0, cyl: 0, shots: 0, trigger: 0, feed: 0,
      swing: 0, lag: 0, shut: 0, thrown: -1e9, now, prev: now, id, seenShot: u.shotAt ?? -1e9, shot: -1e9, hf: handsOf(u), pause: pauseOf(key),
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
        if (s.kind === 'bolt' || s.kind === 'pump' || s.kind === 'revolver') P.hf = handsOf(u);
      }
      P.seenShot = at;
    }
    if (!loading) P.lastRounds = rounds;
    const shot = P.shot, a = now - shot, empty = !loading && rounds <= 0 && !u.noFirearm;
    P.stroke = 0; P.handle = 0; P.lift = 0; P.back = 0; P.hand = 0; P.cyl = 0; P.feed = 0; P.swing = 0; P.hammer = 0; P.lag = 0; P.shut = 0;
    /* the trigger: at the end of its travel for the shot (and through a burst), forward again within a tenth */
    P.trigger = (u.burstRemaining ?? 0) > 0 && a < .2 || a >= 0 && a < TRIG.hold ? 1 : a >= TRIG.hold && a < TRIG.out ? 1 - ease((a - TRIG.hold) / (TRIG.out - TRIG.hold)) : 0;
    switch (s.kind) {
      case 'slide': case 'toggle': case 'carrier': case 'belt': case 'recoil': {
        P.stroke = seen(shot, P.prev, now, s.cycle, s.out);
        /* held back on the last round, and through the reload until the new magazine is in (the AR's catch, a pistol's
           slide stop), where the gun holds open and was empty */
        if (s.open && (empty || loading && P.rlEmpty && rp < .82)) P.stroke = 1;
        P.handle = s.rides ? P.stroke : 0;
        if (s.kind === 'belt') {
          /* the belt is drawn across on the carrier's way back, a link a round */
          P.feed = a >= 0 && a < s.cycle ? Math.min(1, a / (s.cycle * s.out)) : 0;
          P.swing = a >= 0 && a < 3 ? SWING.amp * Math.exp(-a / SWING.decay) * Math.sin(a * SWING.rate) : 0;
          /* (One gun 7.375) The belt is drawn by the battle's count of its rounds, and the count drops a round at the
             shot: `lag` is how far the drawn belt is behind it, a whole pitch as the round goes and none once the belt is
             across. It comes across in two bites, half a pitch on the carrier's way back and half on its way home (the
             feed lever of a MAG or a Minimi takes it so; EST for the rest), so a belt at 750 rounds a minute is moving
             for most of every cycle and stands only for the moment the gun is in battery. */
          if (a >= 0 && a < s.cycle) {
            const tb = s.cycle * s.out, back = Math.min(1, a / tb), home = a < tb ? 0 : (a - tb) / (s.cycle - tb);
            P.lag = 1 - (back + home) / 2;
          }
          /* Its bolt. These guns fire from an open bolt: held back on the sear between rounds, forward as each round
             goes and back again in the first part of the stroke; forward on nothing once the belt is out. */
          P.shut = empty ? 1 : seen(shot, P.prev, now, s.cycle * s.out * 2, .05);
        }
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

  root.CinderActions = { SYSTEMS, systemOf, partsOf, strokeAt, seen, ease, handsOf, pauseOf, BOLT, PUMP, PULL, SETTLE, SWING };
  if (typeof module !== 'undefined') module.exports = root.CinderActions;
})(typeof globalThis !== 'undefined' ? globalThis : this);

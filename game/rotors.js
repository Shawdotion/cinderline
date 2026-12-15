/* GENERATED from src/rotors.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* rotors.ts (Over the river 7.4): helicopters as things in the battle — flown, shot at, hit where they are hit, and
   brought down by what is hit.

   Until now a helicopter in a battle was a dot with hit points: the landings' lifts (landing-fires.js) lost a share of
   them every half second by a die thrown for each man in range, and the recovery aircraft (extraction.js) the same. Here
   an aircraft is a shape in the air made of the parts that matter, and the battle's own rounds find them:

     THE PARTS        cockpit and crew, the cabin and whoever is sitting in it, two engines, the main gearbox, the rotor
                      head, the blades where they are at that instant (five of them turning three times a second: a
                      round through the disc meets one or it does not), the tail boom, the shaft along it to the tail
                      rotor, the tail rotor itself, the fuel tanks. Each is a box in the aircraft's own frame, each takes
                      so much before it fails, and each costs a round so much to go through: a round goes through the
                      skin of the cabin and on into a man, and stops in an engine.
     WHAT FAILS       one engine: it flies on, slower, and goes home. Both: it autorotates down, and how hard it lands
                      is the height and speed it had (the height-velocity diagram). The gearbox or the rotor head: it
                      falls. The tail rotor or its shaft: fast, it is flown on to the ground; slow, it spins in. Both
                      pilots: it goes in. A fuel tank hit by fire or a burst: it burns, and has to be put down at once.
     THE MEN ABOARD   sit along the cabin walls, in the boxes their bodies make, and are hit there; in a crash they take
                      the impact by its speed, as a body does; afterwards they get out, if they can, and are infantry.
     WHO SHOOTS       on the ground: any man who can see one and has it in his weapon's range, aiming where he thinks it
                      will be when the round gets there. Leading a helicopter crossing at fifty metres a second is the
                      whole skill: a recruit aims at it and hits the air behind it; a trained man leads it and is wrong
                      by a fraction; the error is his, by his marksmanship, never a die for the hit. In the air: the
                      transports' door guns (a man at the door with what he can see), the gunships' cannon and rockets,
                      laid by turning the aircraft onto the target.

   Flight is kinematic, not aerodynamic: speeds, accelerations, climb and sink rates, turn rates and the flare are the
   types' published or usual figures, and an aircraft follows its route at them, holding its height over what is under
   it (trees, roofs, poles) and keeping its rotor clear when it puts down.

   Sim.rotorModel.on is the switch; nothing runs without an aircraft in sim.rotors. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const clamp                                              = CS.clamp;
  const segmentBox = CS.segmentBox;
  const DM = root.CinderDMath;
  const TAU = Math.PI * 2;

  const RT = Sim.rotorModel || (Sim.rotorModel = {});
  if (RT.on === undefined) RT.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('rotorModel')) L.push('rotorModel');
  }
  /* (One rotor, the rotor road's second piece) the four older aircraft of the missions (outbreak.js's lifts, aftermath.js's
     casualty helicopter, landing-fires.js's beach lifts, extraction.js's recovery aircraft) sent as aircraft of parts
     (rotorSend): flown in and down by their pilots, hit by the battle's own rounds. (One fleet 7.194) Always: its switch,
     S.oneRotorModel, is gone, and with it each mission's own aircraft of 7.107 (a point that slid and sank, brought down
     by a die thrown for each man in range), a second and thinner model of the one thing. */
  /* (Every man aboard, the rotor road's third piece) a man gets in at a door in his own time (rotorBoardAtDoor), and the
     crew of a wreck come out of it as men in every battle (rotorCrewOut, Pristan's until now). Off: a mission puts a man
     aboard where it finds him, and only Pristan's crews come out. */
  const DOOR = Sim.rotorDoorModel || (Sim.rotorDoorModel = {});
  if (DOOR.on === undefined) DOOR.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('rotorDoorModel')) L.push('rotorDoorModel');
  }
  /* (Go round 7.123) A hover's approach that goes round comes back to its hover (rotor-pilot.ts goRound, rotorArrive),
     its rope or its hoist waiting for it and not given up; never with a man hanging under it. Off: as 7.120, a hover's
     go-around ends as a landing's does and its ropes and its cable are given up. */
  const GR = Sim.goRoundModel || (Sim.goRoundModel = {});
  if (GR.on === undefined) GR.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('goRoundModel')) L.push('goRoundModel');
  }

  /* ---- the types ------------------------------------------------------------------------------------------------- */

  /* A part: its box in the aircraft's frame (x forward, y to starboard, z up from the bottom of the fuselage), what it
     takes before it fails (J), and what a round pays to go through it (J). `armour` is the plate behind the skin where
     there is one, paid by a round coming from the side or below (the AMTSh's cockpit, the Ka-52's whole cabin). */
  /* (The conversion 7.196) `swing`: a part in a tilt-rotor's nacelle, its box given with the nacelle up, which turns with
     it about the nacelle's pivot (nacelleOf) */
                                                                                                                                                                           
  /* `pair`: a weapon carried on both sides that fires from each by turns (the Ka-52's two rocket pods) */
                                                                                                                                                             
                                                                                                                                                                                          
                  
                                                                                                                                            
                                                                                                                          
                                                                    
                    
                                                                                                                           
                                                                                                                          
                              
                                                                                                                         
                                                                           
                                          
                                                                                                                         
                                                              
                                                                                                                            
                                                                                                                    
                                                                                                                                    
                                                  
                                                                                                                         
                                                                                                                        
                                                            
                                     
                                                
                                                                                                                       
                                                                                                                         
                                                                                  
                                                                                                                                     
                                                                 
                                                                         
                  
   

  const TYPES                       = {
    /* Mi-8AMTSh: 18.2 m long, the rotor 21.3 m across at 192 rpm, two TV3-117VM engines, up to 24 troops (a section
       and a half here); a sliding door forward on the starboard side and the clamshell at the back; plates round the
       cockpit; a GShG-7.62 on the door mount (four barrels, 3,500 rounds a minute in this mode). Max 250 km/h, about
       200 low down. */
    /* (The remodel 7.237) TO ITS OWN SIZE AND LAYOUT. 18.42 m from the nose to the tail (Mil's figure for the Mi-17 family);
       the tail rotor's hub 12.75 m behind the mast, where Mil's length with the rotors turning (25.35 m) less the two
       rotors' radii puts it, its disc just clear of the main rotor's (the three-view, scaled by the published wheelbase of
       4.26 m, read 11.8 to 12.1: the main rotor's blades would have cut through it), and so the mast 5.5 m behind the nose.
       Until now the nose stood 7.7 m ahead of the mast and the tail rotor 10.7 m behind it, its disc inside the main
       rotor's, and every man, door and gun in the cabin sat 1 to 2.5 m too far forward. The cabin from the cockpit's
       bulkhead 3.1 m ahead of the mast (2.4 m behind the nose, as the three-view has the door's front edge) back 5.7 m to
       the clamshell (Mil's floor 5.34 m and the clamshell's sill), its floor 0.9 m up, under a roof at 2.9 (EST: the three-view's belly and roof, round a cabin 1.80 m
       high inside); the main wheels 4.51 m apart (Mil's track) and 1.1 m behind the mast, the twin nose wheels 4.26 m ahead
       of them; the tail rotor 3.91 m across, on the port side of its pylon as every Mi-8 has it from the Mi-8MT on, and
       upright (cant 0: drawn where it is struck), its hub 4.25 m up. The parts' boxes are the new shape's (EST). */
    mi8: {
      label: 'Mi-8AMTSh', role: 'transport', len: 18.42, rotorR: 10.65, rotorZ: [4.45], blades: 5, chord: .52, rpm: 192,
      /* (Through the blades 7.193) a Mil rotor turns clockwise seen from above; the tail rotor's blades 0.28 m (EST) */
      hand: [1],
      tail: { x: -12.75, y: -.55, z: 4.25, r: 1.955, blades: 3, rpm: 1124, chord: .28, cant: 0 },
      cruise: 55, max: 69, acc: 2.2, decel: 2.6, climb: 8, sink: 6, turn: .17, low: 18,
      seats: 20, gearH: .75, hull: { w: 18.42, d: 2.5 },
      parts: [
        { name: 'cockpit', x: [3.1, 5.45], y: [-1.25, 1.25], z: [.75, 2.9], hp: 0, cost: 80, armour: 2800, kind: 'crew' },
        /* the cabin and the clamshell's well behind its sill, as far back as the leaves' foot stays under a man's head */
        { name: 'cabin', x: [-4.1, 3.1], y: [-1.25, 1.25], z: [.72, 2.9], hp: 0, cost: 60, kind: 'cabin' },
        { name: 'engineL', x: [.5, 3.05], y: [-.95, -.12], z: [2.9, 3.75], hp: 5000, cost: 9000, kind: 'engine' },
        { name: 'engineR', x: [.5, 3.05], y: [.12, .95], z: [2.9, 3.75], hp: 5000, cost: 9000, kind: 'engine' },
        { name: 'gearbox', x: [-1.4, .5], y: [-.7, .7], z: [2.9, 4], hp: 12000, cost: 14000, kind: 'drive' },
        { name: 'rotorHead', x: [-.45, .45], y: [-.45, .45], z: [4, 4.6], hp: 30000, cost: 14000, kind: 'drive' },
        { name: 'fuelL', x: [-1.6, 1.45], y: [-1.88, -1.22], z: [.78, 1.58], hp: 7000, cost: 3000, kind: 'fuel' },
        { name: 'fuelR', x: [-1.6, 1.45], y: [1.22, 1.88], z: [.78, 1.58], hp: 7000, cost: 3000, kind: 'fuel' },
        /* the boom from the clamshell's sill (its root over the leaves), above a man's head all the way */
        { name: 'tailBoom', x: [-11.55, -2.6], y: [-.45, .45], z: [2.4, 3.3], hp: 15000, cost: 140, kind: 'structure' },
        { name: 'tailShaft', x: [-12.5, -1.4], y: [-.12, .12], z: [3.25, 3.45], hp: 2000, cost: 500, kind: 'tail' },
        /* the pylon, swept back from the boom's end up to the tail rotor's gearbox */
        { name: 'fin', x: [-12.95, -10.65], y: [-.2, .2], z: [2.95, 4.65], hp: 9000, cost: 400, kind: 'tail' },
      ],
      guns: [{ key: 'gshg', at: [2.8, 1.35, 1.85], side: 1, arc: 1.25, rate: 58, ammo: 1800, burst: [.25, .6], speed: 820, mass: .0096, drag: .00094,
        spread: .016, range: 650, round: '7.62x54R' }],
      /* (The remodel 7.237, piece three) a sliding door on each side, as the AMTSh's assault cabin has them (its port one is
         every Mi-8's own), and the clamshell: its men out by the nearest of the three, all at once */
      doors: [{ key: 'door', at: [2.685, 1.3], out: [2.685, 3.6], every: 1.05 }, { key: 'port', at: [2.685, -1.3], out: [2.685, -3.6], every: 1.05 },
        { key: 'clamshell', at: [-2.7, 0], out: [-5.3, 0], every: .8 }],
      /* (Pristan 7.10) a rope from a beam over the door and one over the clamshell's well; the LPG-150 hoist over the door
         (EST places) */
      ropes: [{ key: 'door', at: [2.685, 2.1, 2.65] }, { key: 'clamshell', at: [-3.4, 0, 2.55] }],
      hoist: [2.55, 1.75, 3],
    },
    /* H-60 (Three trades 7.6: the HH-60 Pave Hawk the rescue squadrons fly, the MH-60 the special operations aviators
       fly the Rangers in): 15.3 m of fuselage, a four-bladed rotor 16.4 m across at 258 rpm, the tail rotor canted on the
       port side of the fin; two T700s on top beside the gearbox, behind the infrared suppressors; armoured crew seats;
       a big sliding door each side, eleven aboard (a team and its patients, or a chalk); a minigun in each gunner's
       window, crew chief to starboard and gunner to port (M134, 3,000 rounds a minute, 3,000 rounds a gun). Cruise about
       150 knots, 160 at most. Published figures rounded; the parts' boxes and what they take are estimates (EST). */
    h60: {
      label: 'H-60', role: 'transport', len: 15.3, rotorR: 8.18, rotorZ: [3.35], blades: 4, chord: .53, rpm: 258,
      /* (Through the blades 7.193) an American rotor turns anticlockwise seen from above (until now every type turned the
         Mil's way); the tail rotor's blades 0.25 m */
      hand: [-1],
      /* (The remodel 7.224) on the starboard side of its pylon, as a Black Hawk's is (it was drawn and struck on the port) */
      /* (piece two) its hub 3.58 m up (the overall height of 5.13 m is its disc's top, the tail rotor's clearance of 2.03 m
         its bottom), over the boom: the pylon leans it to port by its cant, 20 degrees, its disc on the pylon's starboard
         face (EST: 0.1 m starboard of the middle) */
      tail: { x: -9.9, y: .1, z: 3.58, r: 1.68, blades: 4, rpm: 1190, chord: .25, cant: 20 * Math.PI / 180 },
      cruise: 58, max: 80, acc: 2.6, decel: 3, climb: 9, sink: 6.5, turn: .21, low: 18,
      seats: 11, gearH: .6, hull: { w: 15.3, d: 2.4 },
      parts: [
        { name: 'cockpit', x: [2.6, 5.2], y: [-1.1, 1.1], z: [.5, 2.3], hp: 0, cost: 80, armour: 2600, kind: 'crew' },
        { name: 'cabin', x: [-1.4, 2.6], y: [-1.15, 1.15], z: [.45, 1.9], hp: 0, cost: 50, kind: 'cabin' },
        /* (The remodel 7.224, piece two) the engines where they are drawn, beside the mast */
        { name: 'engineL', x: [-1.6, .6], y: [-.95, -.3], z: [2.05, 2.75], hp: 4200, cost: 7000, kind: 'engine' },
        { name: 'engineR', x: [-1.6, .6], y: [.3, .95], z: [2.05, 2.75], hp: 4200, cost: 7000, kind: 'engine' },
        { name: 'gearbox', x: [-.6, .8], y: [-.55, .55], z: [2, 2.95], hp: 11000, cost: 12000, kind: 'drive' },
        { name: 'rotorHead', x: [-.35, .35], y: [-.35, .35], z: [2.95, 3.3], hp: 26000, cost: 12000, kind: 'drive' },
        { name: 'fuelL', x: [-2.9, -1.4], y: [-1, -.1], z: [.35, 1.2], hp: 8000, cost: 3000, kind: 'fuel' },
        { name: 'fuelR', x: [-2.9, -1.4], y: [.1, 1], z: [.35, 1.2], hp: 8000, cost: 3000, kind: 'fuel' },
        { name: 'tailBoom', x: [-9.4, -2.9], y: [-.4, .4], z: [1.2, 2.1], hp: 13000, cost: 130, kind: 'structure' },
        { name: 'tailShaft', x: [-9.6, -1.2], y: [-.1, .1], z: [2.1, 2.3], hp: 1800, cost: 450, kind: 'tail' },
        /* (piece two) the pylon as drawn: swept back, its upper part leaning to port by the tail rotor's cant */
        { name: 'fin', x: [-10.4, -8.9], y: [-.6, .2], z: [1.9, 3.95], hp: 8000, cost: 380, kind: 'tail' },
        /* (Solid on the ground 7.229) the stabilator, drawn since The remodel 7.224 and now a part: 4.38 m across at a man's head
           height, struck by rounds and in the way of men walking under the tail (EST: hp a thin surface's) */
        { name: 'stabilator', x: [-9.59, -8.64], y: [-2.19, 2.19], z: [1.6, 1.68], hp: 3000, cost: 300, kind: 'structure' },
      ],
      guns: [
        { key: 'm134r', at: [2.3, 1.2, 1.35], side: 1, arc: 1.3, rate: 50, ammo: 3000, burst: [.3, .8], speed: 853, mass: .0095, drag: .00092,
          spread: .015, range: 700, round: '7.62x51' },
        { key: 'm134l', at: [2.3, -1.2, 1.35], side: -1, arc: 1.3, rate: 50, ammo: 3000, burst: [.3, .8], speed: 853, mass: .0095, drag: .00092,
          spread: .015, range: 700, round: '7.62x51' },
      ],
      doors: [{ key: 'door', at: [1, 1.2], out: [1, 3.3], every: .85 }, { key: 'port', at: [1, -1.2], out: [1, -3.3], every: .85 }],
      /* (Pristan 7.10) the fast-rope bars swung out over each door, a rope at the end of each; the rescue hoist's boom over
         the starboard door (EST places) */
      ropes: [{ key: 'door', at: [1, 2.05, 2.2] }, { key: 'port', at: [1, -2.05, 2.2] }],
      hoist: [1.6, 1.55, 2.6],
    },
    /* Ka-52: 13.5 m, two coaxial rotors 14.5 m across, no tail rotor; the crew side by side behind armour that stops 23 mm;
       the 2A42 30 mm cannon on the starboard side, laid by pointing the aircraft (a few degrees of its own), 460 rounds at
       300 a minute in the low rate; two pods of twenty 80 mm S-8 rockets. Max 300 km/h. */
    /* (The Ka-52, rebuilt 7.257) TO ITS OWN SIZE AND LAYOUT. 13.53 m from the nose to the tail (Kamov's fuselage), its two
       rotors 14.5 m across and 16.0 m long with them turning: so the tail ends 8.75 m behind the mast (16.0 less the rotor's
       radius) and the nose stands 4.78 m ahead of it (13.53 less that). Until now the nose stood 6 m ahead and the fin 7.2 m
       behind, 4.4 m tall, inside the lower rotor's 7.25 m: its blades would have passed through it. Now the fin's leading
       edge, at the lower rotor's height, is 7.85 m behind the mast, 0.6 m beyond their tips. The rotors 3.50 and 4.68 m up
       under the hub's top at 4.93 (Kamov's height; the battle had them at 3.6 and 5.0), from the Ka-50's three-view (US
       Army, scaled by its fuselage at 23 pixels a metre: its blades are drawn short, and it has its wheels up, its belly
       0.94 m over the ground). The Ka-52 is the Ka-50's airframe with a wider nose for two; the three-view's tail, engines
       and wings are its. The parts' boxes are the new shape's (EST); the stabiliser is a part, as the V-22's is. */
    ka52: {
      label: 'Ka-52', role: 'gunship', len: 13.53, rotorR: 7.25, rotorZ: [3.5, 4.68], blades: 3, chord: .55, rpm: 255, tail: null,
      /* (Through the blades 7.193) the two rotors turn against each other, the lower clockwise seen from above (EST: which
         of the pair turns which way is not drawn from a source) */
      hand: [1, -1],
      cruise: 48, max: 83, acc: 3, decel: 3.2, climb: 10, sink: 7, turn: .24, low: 30,
      seats: 0, gearH: .8, hull: { w: 13.53, d: 2.2 },
      parts: [
        /* (The Ka-52, rebuilt 7.257) the crew side by side under the glazing, the radar's nose ahead of them in the same box
           (as the H-60's and the Mi-8's noses are in theirs) */
        { name: 'cockpit', x: [1.3, 4.78], y: [-.9, .9], z: [1, 3], hp: 0, cost: 120, armour: 9000, kind: 'crew' },
        /* the engines and the gearbox behind plate (the Ka-50 family armours its vital parts): a rifle round is stopped on it,
           a machine gun's close in is not. (The Ka-52, rebuilt 7.257) The engines in their nacelles either side of the gearbox,
           their intakes beside the mast and their exhausts 1.9 m behind it; the fuel under them in the middle of the fuselage */
        { name: 'engineL', x: [-1.9, .85], y: [-1.35, -.6], z: [2.05, 2.85], hp: 7000, cost: 9000, armour: 2600, kind: 'engine' },
        { name: 'engineR', x: [-1.9, .85], y: [.6, 1.35], z: [2.05, 2.85], hp: 7000, cost: 9000, armour: 2600, kind: 'engine' },
        { name: 'gearbox', x: [-.65, .65], y: [-.6, .6], z: [2.6, 3.3], hp: 15000, cost: 15000, armour: 2600, kind: 'drive' },
        { name: 'rotorHead', x: [-.3, .3], y: [-.3, .3], z: [3.3, 4.93], hp: 16000, cost: 15000, kind: 'drive' },
        { name: 'fuelL', x: [-1.5, 1.2], y: [-.6, .6], z: [1, 2], hp: 9000, cost: 3500, kind: 'fuel' },
        { name: 'tailBoom', x: [-7.5, -1.9], y: [-.42, .42], z: [1.35, 2.65], hp: 12000, cost: 160, kind: 'structure' },
        { name: 'stabiliser', x: [-6.05, -5], y: [-1.45, 1.45], z: [2.05, 2.55], hp: 6000, cost: 300, kind: 'structure' },
        { name: 'fin', x: [-8.75, -7.45], y: [-.15, .15], z: [2, 4.5], hp: 8000, cost: 400, kind: 'structure' },
      ],
      /* (The Ka-52, rebuilt 7.257) the cannon's muzzle on its mount low on the starboard side, ahead of the wing; the rocket
         pods on the outer pylons, their fronts ahead of the wing's leading edge, 1.5 m up under it (they hung at 0.9) */
      guns: [
        { key: '2a42', at: [1.9, .95, 1.15], side: 0, arc: .06, fixed: true, rate: 5, ammo: 460, burst: [1.2, 2], speed: 960, mass: .39, drag: .00028,
          spread: .004, range: 1600, explosive: true, blastScale: .32, round: '30x165 HE-I' },
        { key: 's8', at: [.6, 2.6, 1.5], side: 0, arc: .05, fixed: true, rate: 8, ammo: 40, burst: [.25, .5], speed: 520, mass: 11.3, drag: .0005,
          spread: .009, range: 2400, explosive: true, blastScale: 1.6, round: 'S-8KO', rocket: true, salvo: 4, pair: true },
      ],
      doors: [],
    },
    /* (One fleet 7.194) The tilt-rotor: the MV-22B's figures, rounded. 17.5 m long, two three-bladed proprotors 11.6 m
       across on nacelles at the tips of a wing 14 m across, 25.8 m from tip to tip turning, so each hub 7.1 m out from
       the centre line; 412 rpm in the hover; two AE 1107Cs of 4,590 kW, one in each nacelle, joined through the wing by
       a cross-shaft so that either drives both proprotors; 24 troops on crash seats down the cabin's walls, the crew door
       forward on the starboard side and the ramp at the back; 21,500 kg with a load of men (EST, the empty 15,000 and
       the vertical take-off's 23,900 kg either side). (The conversion 7.196) Its nacelles tilt from up to forward, and
       it cruises as an aeroplane at 120 m/s (233 kt, EST: the published cruise is some 240 kt), never faster than 150
       (flight.ts ROTOR.v22: its corridor, its crew's way through it); with its nacelles up no faster than 57 m/s, as
       before. Until 7.196 it flew nacelles up only, at 50 m/s. Its sink is held to 4 m/s, the 800 ft a minute its crews keep below 40 kt since the vortex ring state
       killed nineteen men at Marana in 2000. The blades' chord, 0.64 m, from the published solidity (0.105); the hubs'
       height, the parts' boxes and what they take, the proprotors' hands and the ramp gun's place EST. */
    v22: {
      label: 'MV-22B', role: 'transport', len: 17.5, rotorR: 5.8, rotorZ: [5.85, 5.85], blades: 3, chord: .64, rpm: 412,
      hubs: [[.25, -7.09], [.25, 7.09]],
      /* (The conversion 7.196) each nacelle turns about a spindle through the wing's tip, under its hub (x forward and
         z up in its frame, EST: in the wing's box, near its top): its hub swings forward and down about it, 2.25 m out,
         so with the nacelles forward the hubs stand 2.5 m ahead of the middle and level with the wing, their discs
         clear of the sponsons' fronts and of the hull's sides, and every disc 2.25 m ahead of the wing whatever the
         tilt.
         (The V-22, rebuilt 7.261) The hull moved 1.55 m aft under its wing and rotors, which stay where they fly: its nose's
         radome now 6.8 m ahead of the hubs and its fins' trailing edges 10.7 m behind them, as the side and plan views
         of the MV-22's three-view have them (Commons, CC BY 3.0, scaled by the hubs' 14.17 m: its length comes out at the
         published 17.48 m). Its nose had stood 8.35 m ahead of the hubs and its tail 9.15 m behind, so the wing sat 1.6 m
         too far aft on the cabin's roof. The cabin, its door and ramp, the seats, the crew, the ramp gun, the ropes, the
         hoist, the tanks and the tail move with the hull. The three-view swings each hub some 3.3 m forward and 2.1 to 2.7
         m down from the hover to the cruise (an arm of about 3 m, a third of a metre off the nacelle's axis); the battle's
         2.25 m arm is kept, as the conversion is flown by it (flight.ts ROTOR.v22). */
      nacelle: { pivot: [.25, 3.6] },
      /* the two turn against each other, so that the torque of one is the other's (EST: which turns which way) */
      hand: [1, -1],
      tail: null,
      cruise: 120, max: 150, acc: 2.2, decel: 2.6, climb: 8, sink: 4, turn: .15, low: 25,
      seats: 24, gearH: .55, hull: { w: 17.5, d: 2.8 },
      parts: [
        /* (The V-22, rebuilt 7.261) the cockpit from the radome to its bulkhead, the cabin behind it: where the hull now has them */
        { name: 'cockpit', x: [3.45, 7.05], y: [-1.2, 1.2], z: [.7, 2.8], hp: 0, cost: 80, armour: 2600, kind: 'crew' },
        { name: 'cabin', x: [-3.92, 3.45], y: [-1.1, 1.1], z: [.5, 2.5], hp: 0, cost: 60, kind: 'cabin' },
        /* each engine in its nacelle under its proprotor's gearbox, given standing up (they turn with the nacelle) */
        { name: 'engineL', x: [-.6, .9], y: [-7.6, -6.6], z: [3, 5.2], hp: 5000, cost: 9000, kind: 'engine', swing: true },
        { name: 'engineR', x: [-.6, .9], y: [6.6, 7.6], z: [3, 5.2], hp: 5000, cost: 9000, kind: 'engine', swing: true },
        /* the mid-wing gearbox, the cross-shaft along the wing, each proprotor's own gearbox and hub */
        { name: 'gearbox', x: [-.4, .8], y: [-.6, .6], z: [3, 3.8], hp: 12000, cost: 14000, kind: 'drive' },
        { name: 'crossShaft', x: [.05, .25], y: [-6.6, 6.6], z: [3.5, 3.68], hp: 2500, cost: 500, kind: 'drive' },
        { name: 'rotorHeadL', x: [-.45, .95], y: [-7.75, -6.45], z: [5.2, 5.85], hp: 20000, cost: 14000, kind: 'drive', swing: true },
        { name: 'rotorHeadR', x: [-.45, .95], y: [6.45, 7.75], z: [5.2, 5.85], hp: 20000, cost: 14000, kind: 'drive', swing: true },
        { name: 'wing', x: [-1, 1.45], y: [-6.6, 6.6], z: [3.25, 3.72], hp: 20000, cost: 200, kind: 'structure' },
        /* the tanks in the sponsons either side of the cabin's floor */
        /* (The V-22, rebuilt 7.261) the tanks in the sponsons, as long as the sponsons now are (EST) */
        { name: 'fuelL', x: [-3.5, 1.2], y: [-2.25, -1.35], z: [.4, 1.5], hp: 8000, cost: 3000, kind: 'fuel' },
        { name: 'fuelR', x: [-3.5, 1.2], y: [1.35, 2.25], z: [.4, 1.5], hp: 8000, cost: 3000, kind: 'fuel' },
        /* the tail: a stabiliser 5.6 m across with a fin at each end. (The V-22, rebuilt 7.261) As the three-view has them: the
           stabiliser 1.6 m deep, 2.6 m up; each fin swept, from 1.85 m up (below the stabiliser) to 5.42 m (Boeing's height
           at the stabiliser, 5.5 m with the wheels on the ground), 2.55 m deep at its root */
        { name: 'stabiliser', x: [-10.15, -8.55], y: [-2.8, 2.8], z: [2.52, 2.68], hp: 9000, cost: 300, kind: 'structure' },
        { name: 'finL', x: [-10.4, -7.75], y: [-2.88, -2.72], z: [1.85, 5.42], hp: 6000, cost: 250, kind: 'structure' },
        { name: 'finR', x: [-10.4, -7.75], y: [2.72, 2.88], z: [1.85, 5.42], hp: 6000, cost: 250, kind: 'structure' },
      ],
      /* the ramp gun, an M240 on the lowered ramp laid aft, the crew chief at it (EST: some fly a GAU-21 there) */
      guns: [{ key: 'm240', at: [-5.75, 0, 1.05], side: 2, arc: 1, rate: 12, ammo: 800, burst: [.4, .9], speed: 853, mass: .0095, drag: .00092,
        spread: .012, range: 700, round: '7.62x51' }],
      doors: [{ key: 'door', at: [2.975, 1.1], out: [2.975, 3.2], every: 1.1 }, { key: 'clamshell', at: [-4.05, 0], out: [-7.35, 0], every: .6 }],
      /* a fast rope from the ramp's well and one through the hatch in the cabin's floor, under the wing (by the centre of
         gravity, where the cargo hook's hatch is); the rescue hoist over the crew door (EST places) */
      ropes: [{ key: 'clamshell', at: [-5.55, 0, 2.3] }, { key: 'hatch', at: [-.25, 0, .5] }],
      hoist: [2.975, 1.45, 2.6],
    },
  };
  /* The armed H-60 (Pristan 7.10): the MH-60M DAP of the 160th, an H-60 airframe whose cabin carries guns instead of men,
     on stub wings either side of it (r9 §5). Here an M230 30 mm chain gun on the port wing and a 19-shot pod of 70 mm rockets
     on the starboard, both fixed and laid by pointing the aircraft, flown by its two pilots through the gunships' runs
     (rotorGunship) and on the ground's word (rotorCall), as the Ka-52 is. The gun: 625 rounds a minute, the 30x113 mm HEDP
     round at about 805 m/s, its projectile 0.23 kg with a small charge (a fifth of the 2A42's burst, EST); 1,100 rounds (EST,
     the Apache's box holds 1,200). The rockets: the M151 warhead's ten pounds, fired in pairs (EST). Its own crew keeps its
     fire this far from our men, 75 m for the gun and 150 for rockets, unless the man on the ground who called it accepts
     the risk (the call's `dangerClose`): then only the gunships' own limits (GS) hold (EST: danger close as the controllers
     use it, design 6.3). The airframe, its parts and its speeds are the H-60's. */
  TYPES.dap = {
    ...TYPES.h60, label: 'MH-60M DAP', role: 'gunship', seats: 0, low: 25, cruise: 62,
    guns: [
      { key: 'm230', at: [.3, -2.45, 1.45], side: 0, arc: .06, fixed: true, rate: 10.4, ammo: 1100, burst: [.6, 1.2], speed: 805, mass: .233, drag: .00055,
        spread: .005, range: 1500, explosive: true, blastScale: .2, round: '30x113 HEDP' },
      { key: 'hydra', at: [.3, 2.45, 1.4], side: 0, arc: .05, fixed: true, rate: 6, ammo: 19, burst: [.25, .5], speed: 600, mass: 10.4, drag: .0005,
        spread: .008, range: 3000, explosive: true, blastScale: 1.5, round: 'Hydra 70 M151', rocket: true, salvo: 2 },
    ],
    doors: [], ropes: [], hoist: undefined, danger: { rocket: 150, cannon: 75 },
  };
  /* The rescue H-60 that takes fuel in the air (Tankers aloft): the H-60's airframe, its parts and its speeds, with a
     refuelling probe on the right of its nose. The probe telescopes forward until its tip stands clear of the rotor's
     disc (8.18 m ahead of the hub), so the drogue meets it outside the blades' sweep: run out, its tip 8.9 m ahead of the
     hub, 0.92 m right of the centre line and 1.85 m up, rising a little from its root at the nose; stowed, 6.1 m ahead.
     It is a part, a thin tube a round can strike, and lost it ends the aircraft's taking fuel in the air (it goes home,
     as one engine lost sends it). Its line takes some 5 kg/s at most (EST: a helicopter's fuel system is filled through a
     smaller line than a jet's, some 110 US gallons a minute). Its fuel: some 1,100 kg in its own tanks (some 360 US
     gallons) and some 1,400 kg in two external tanks on its stub wings (some 230 gallons each); some 7,900 kg with its
     crew of four, two pararescuemen and their kit and no fuel, 10,000 kg at most (some 22,000 lb). Its crews fly at
     night with goggles, as the rescue squadrons do. It takes fuel at up to some 120 kt indicated (62 m/s equivalent
     airspeed, `vmax`, EST: the top of the 105 to 120 kt helicopters are refuelled at as commonly quoted, where its own
     probe, the drogue's ride on it and the pilot's view of it still allow a contact). All places and figures EST, in the
     band of the HH-60G's as commonly quoted. No battle makes one, so every battle is fought as before; it flies by the
     forces of flight.ts (ROTOR.hh60: the H-60's, with the drag of its stub wings, tanks and probe). */
  TYPES.hh60 = {
    ...TYPES.h60, label: 'HH-60, probe',
    parts: [...TYPES.h60.parts, { name: 'probe', x: [4.6, 8.9], y: [.84, 1.0], z: [1.55, 1.85], hp: 1500, cost: 250, kind: 'probe' }],
    probe: { root: [4.6, .92, 1.6], tip: [8.9, .92, 1.85], stowed: 6.1, rate: 5, d: .09, vmax: 62 },
    fuel: { cap: 1100, ext: 1400, op: 7900, max: 10000 }, nvg: true,
  };
  RT.types = TYPES;
  Object.assign(RT, {
    /* The aircraft's own speeds near the ground (m/s): how fast it creeps to its spot, and the height (m) it starts its
       last descent from. */
    creep: 4, flareFrom: 34,
    /* Clearance: the least height over what is under it (m), and how far ahead it looks for it (m). */
    clear: 9, ahead: 90,
    /* A spot to put down on: clear of anything taller than a man for the rotor's radius and this much more (m). */
    lzMargin: 3.5,
    /* (Flown in) the steepest ground a crew puts down on (rad, EST: 10 degrees, well inside the 14 at which the touchdown
       rule tips it over a wheel) */
    lzSlope: 10 * Math.PI / 180,
    /* A waypoint this near (m) and behind the aircraft is passed: it flies on rather than going round to touch it. */
    passed: 160,
    /* Lifting, it turns in the hover until it is within this of its way out (rad); a flight timed on a copy is given up
       after this many seconds. */
    liftTurn: .5, dryRun: 600,
    /* (the airbase 7.23) seconds for a rotor to come up to its speed once the engines are lit, and to run down with the
       brake on (EST: an H-60's is at speed about three quarters of a minute after the second engine) */
    startS: 45, stopS: 30,
    /* A door gunner holds his fire with one of our aircraft's rotor disc this much more (m) from his line. */
    doorClear: 6,
    /* Hitting it from the ground: how far each kind of weapon is fired at an aircraft (m), the share of his lead a man
       gets wrong at the two ends of the ability spread, and how long he holds a burst on it. */
    groundRange: { MG: 700, RIFLE: 420, MARKSMAN: 600, AT: 300, SCOUT: 420, default: 380 }                          ,
    /* (Hot metal 7.37.8) a rifleman fires at a jet only when it is lower than this over the ground and nearer than this (m,
       EST: a fast jet low and close is the one target a section's rifles are told to fire on) */
    jetLow: 300, jetClose: 450,
    leadErr: [.55, .1],
    leadForget: [.45, 0],
    /* A crash: the vertical speed at the ground (m/s) a man walks away from, is hurt by, is killed by. */
    impact: { safe: 3, hurt: 6.5, kill: 11 },
    stats: { flights: 0, hits: 0, partsLost: 0, downed: 0, crewHit: 0, aboardHit: 0, groundRounds: 0, airRounds: 0 },
  });

  /* ---- an aircraft ------------------------------------------------------------------------------------------------ */

  P.rotorMake = function (kind        , team        , spec     ) {
    const T = TYPES[kind];
    if (!T) return null;
    this.rotors = this.rotors || [];
    /* numbered within the battle: a count kept across battles gave the same raid other ids, other blade phases and other
       break turns after any battle that had run before it in the same page or process */
    const h = makeAircraft(kind, T, team, spec, this.rotors.length + 1);
    this.rotors.push(h);
    RT.stats.flights++;
    /* (Pristan 7.10) the DAP's flares and exhaust are the H-60's, and (Tankers aloft) the probed HH-60's: heat.ts keeps
       them by type and loads after this file, so they are told of it when the first one is made */
    if (kind === 'dap' || kind === 'hh60') {
      const HT = root.CinderHeat;
      if (HT && HT.DISPENSERS && !HT.DISPENSERS[kind]) HT.DISPENSERS[kind] = HT.DISPENSERS.h60;
      if (HT && HT.model && HT.model.exhaust && HT.model.exhaust[kind] == null) HT.model.exhaust[kind] = HT.model.exhaust.h60;
    }
    return h;
  };
  /* (Seen aboard) Where the two pilots sit, by their eyes (inseat.ts meets a man in the seat by height over its pan, his
     eye 0.8 m over it): where the type's cabin has them (the Mi-8's flight deck, the H-60's cockpit), as the cabin draws
     them; a type without a cabin of its own, as before. Every type's had been 1.6 m over the base: the Mi-8's pilots are
     drawn with their eyes at 2.45 m, and a round through a pilot's chest there was met as one through his head. */
  /* (First seat 7.244) This is the one place a type's two pilots sit: the first of the crew (crew[0], the commander, or a
     gunship's pilot) and the second, each by his eye in the airframe (x forward, y to starboard, z up). Everything that
     seats, draws, wounds, aims or looks with a pilot asks the battle's crew record this made (h.crew[i].seat), so he is
     on one side of the aircraft everywhere. Each type by its own practice: the Mi-8's commander on the left, the Ka-52's
     pilot on the left (the operator on his right), the H-60's (the DAP's, the HH-60's) and the MV-22's aircraft
     commander on the right. A type without a cabin of its own has its cockpit's eyes here (the Ka-52's, EST from its
     drawn cockpit, as pilot-look.ts and cockpit.ts had held them; it had sat 0.85 m further forward and 0.65 m lower
     here, so a round through its cockpit met its pilots nearly always in the head); one with neither, the old place. */
  /* (The Ka-52, rebuilt 7.257) under its glazing, 2.3 m behind the nose's tip and 2.45 m up, where they had sat 2.3 m further
     forward over the radar's nose (EST: the two seats' backs 1.1 m ahead of the mast, a K-37's eye 0.8 m over its pan) */
  const COCKPIT_EYE                                   = { ka52: { commander: [2.45, -.42, 2.45], pilot: [2.45, .42, 2.45] } };
  function crewPlace(kind        , i        )                           {
    const C = RT.cabins ? RT.cabins[kind] : null, E = C && C.crewEye ? C.crewEye : COCKPIT_EYE[kind], e = E ? (i ? E.pilot : E.commander) : null;
    return e ? [e[0], e[1], e[2]] : [5.6, i ? .55 : -.55, 1.6];
  }
  RT.crewPlace = crewPlace;
  /* (One rotor) The aircraft itself, made but not yet the battle's: rotorMake adds it, a dry run flies it alone. */
  function makeAircraft(kind        , T      , team        , spec     , serial        ) {
    const h      = {
      id: 'rotor-' + serial, kind, type: T, team, label: spec.label || T.label, callsign: spec.callsign || T.label,
      x: spec.x, y: spec.y, h: spec.h ?? T.low, angle: spec.angle ?? Math.PI, speed: spec.speed ?? T.cruise, vz: 0,
      pitch: 0, roll: 0, yawRate: 0, state: spec.state || 'WAITING', task: null, route: [], lz: null, hold: null, orbit: null,
      men: [], seats: new Array(T.seats).fill(null), crew: [
        { role: T.role === 'gunship' ? 'pilot' : 'commander', hurt: 0, out: false, seat: crewPlace(kind, 0) },
        { role: T.role === 'gunship' ? 'operator' : 'pilot', hurt: 0, out: false, seat: crewPlace(kind, 1) },
        ...(T.role === 'transport' ? [{ role: 'engineer', hurt: 0, out: false, seat: [3.9, 1, 1.5] }] : []),
        /* a second door gun has its own gunner (the H-60's port window, Three trades 7.6) */
        ...(T.role === 'transport' ? T.guns.slice(1).map((g) => ({ role: 'gunner', hurt: 0, out: false, seat: [g.at[0] - .3, g.at[1] * .8, 1.5] })) : []),
      ],
      parts: Object.fromEntries(T.parts.map((p) => [p.name, { hp: p.hp, lost: false, hits: 0 }])),
      guns: T.guns.map((g) => ({ key: g.key, ammo: g.ammo, until: 0, next: 0, target: null, fired: 0, salvoLeft: 0 })),
      rotorPhase: (serial * 1.37) % TAU, tailPhase: 0, power: 1, fire: 0, leak: 0, damaged: false, why: null,
      unloadNext: {}, boardWait: null, log: [], skill: spec.skill ?? .75, shotAt: -1e9, hitsTaken: 0, downAt: null, impactV: 0,
      wantsOut: false, gone: false,
      /* (Tankers aloft) its own mass and the fuel in its tanks (kg), kept only by an aircraft that takes fuel in the air
         (hose.ts: a receiver's mass grows as it fills, and flight.ts flies that mass); every other aircraft flies its
         type's working mass. Declared here so that every aircraft keeps one layout. */
      mass: spec.mass ?? undefined, fuel: spec.fuel ?? undefined,
      /* (The conversion 7.196) a tilt-rotor's nacelles, as its forces turn them (flight.ts: rad from forward, pi/2 up);
         NaN until they first fly it, and on every other type */
      nacelle: NaN,
      /* (Flown in) its pilot's collective hand, the approach he is flying and the go-arounds it has taken, his take-off,
         its hard landings (rotor-pilot.ts) */
      hand: null, ap: null, apRounds: 0, takeoff: null, hardLandings: 0,
      /* (One rotor) a mission's aircraft sent with a delay: when it sets out, and the way and landing it is given then */
      sendAt: null, sendRoute: null, sendOpts: null,
      /* (Every man aboard) until when each door is in use by a man climbing through it */
      doorUse: {},
      /* (Riders 7.113) its motion over the last step, for what a man aboard feels (rotorFelt), and the ride of the man in
         each seat (aboard.ts rideStep: his trunk, his head, his bounce), null for an empty seat */
      felt: null, ride: new Array(T.seats).fill(null),
      /* (Mount up 7.150) its doors (doors.ts: made the first time they are asked for) */
      doors: undefined,
    };
    return h;
  }
  P.rotorById = function (id        ) { return (this.rotors || []).find((h     ) => h.id === id) || null; };
  const live = (h     ) => h.state !== 'GONE' && h.state !== 'DOWN' && h.state !== 'WAITING';
  P.rotorLive = function (h     ) { return !!h && live(h); };
  /* (One fleet 7.194) What its parts have left, 0 to 1: of all its parts that can be worn down (those with a hold of
     their own: the cabin and the cockpit pass their rounds on to the men in them), what they can still take against what
     they could; 0 falling or down. For a mission's panel, where the aircraft of 7.107 showed hit points of its own. */
  P.rotorHealth = function (h     ) {
    if (!h || h.state === 'FALLING' || h.state === 'DOWN') return 0;
    let left = 0, all = 0;
    for (const p of (h.type        ).parts) {
      if (!(p.hp > 0)) continue;
      const st = h.parts[p.name];
      all += p.hp; left += st && !st.lost ? clamp(st.hp, 0, p.hp) : 0;
    }
    return all > 0 ? left / all : 1;
  };
  /* The airbase 7.23: an aircraft had no life on the ground with its engines off; in every state it lived, its rotor
     turned at full speed. Three states for one standing on its pad: PARKED (cold, the rotor still), STARTING (the rotor
     run up from still to its speed: h.spin from 0 to 1) and STOPPING (run down again, then PARKED). `rotorSpin` is the
     share of its speed the rotor has, for whoever draws it, hears it or reads its heat. */
  /* (The rotor's own speed 7.204) flown by its forces, the speed flight.ts turns it at (h.fm.om: a lost engine's drill
     spends it; a crew's route holds it at one); down, run down from where it was */
  const omOf = (h     )         => h.fm && h.fm.owner === h && h.fm.om > 0 ? h.fm.om : 1;
  const spinOf = (sim     , h     )         => h.state === 'PARKED' ? 0 : h.state === 'STARTING' || h.state === 'STOPPING' ? clamp(h.spin || 0, 0, 1)
    : h.state === 'DOWN' ? Math.max(0, omOf(h) - (sim.time - h.downAt) / 12) : omOf(h);
  P.rotorSpin = function (h     ) { return h ? spinOf(this, h) : 0; };
  /* (Through the blades 7.193) The hand the type's k-th main rotor turns (+1 clockwise seen from above, -1 the other way):
     its blades are at k's phase times this, for the strikes below and for every drawing of them (rotor-look.ts). A type
     that gives none turns as every type did before, the lower of a pair against the upper. */
  const handOf = (T      , k        )         => T.hand && T.hand[k] ? T.hand[k] : (k ? -1 : 1);
  /* (One fleet 7.194) Where the type's k-th main rotor's hub is in its frame (m: x forward, y to starboard, z up from the
     bottom of the fuselage): over the middle for a helicopter, a tilt-rotor's at its wing tip. Read by the blade strikes
     and by every drawing (rotor-look.ts rotorsOf). */
  /* (The conversion 7.196) `nac`: a tilt-rotor's nacelle angle (rad from forward, pi/2 up): its hub swung forward and
     down about the nacelle's pivot, on the same arm. Without, or up, where its type stands it. */
  const UP = Math.PI / 2 - 1e-9;
  const hubOf = (T      , k        , nac         )                           => {
    const p = T.hubs && T.hubs[k], N = T.nacelle;
    if (N && nac != null && nac < UP) {
      const L = T.rotorZ[k] - N.pivot[1];
      return [N.pivot[0] + L * DM.cos(nac), p ? p[1] : 0, N.pivot[1] + L * DM.sin(nac)];
    }
    return [p ? p[0] : 0, p ? p[1] : 0, T.rotorZ[k]];
  };
  /* (The conversion 7.196) Its k-th rotor's axis in its frame: up, or a tilt-rotor's turned forward with its nacelles,
     [cos nac, 0, sin nac]. In that disc a blade's angle is read from [sin nac, 0, -cos nac], square to the axis in the
     plane of the nose (which is [1, 0, 0] with the axis up, so every upright disc is drawn and struck as it was). */
  const axisOf = (T      , k        , nac         )                           =>
    T.nacelle && nac != null && nac < UP ? [DM.cos(nac), 0, DM.sin(nac)] : [0, 0, 1];
  /* a tilt-rotor's nacelle angle as the battle has it (flight.ts keeps h.nacelle); up for every other */
  const nacelleOf = (h     )         => h && h.type && (h.type        ).nacelle && h.nacelle >= 0 ? h.nacelle : Math.PI / 2;
  /* The radius about its middle that holds every blade it has (m): its rotor's for a helicopter, the hub's distance out
     and the rotor's for a tilt-rotor (7.1 + 5.8 = 12.9 m). What a crew keeps clear of a tree, a wall or a man when it
     puts down, holds a hover over or lays a door gun past: until 7.194 every hub stood over the middle, and this was
     the rotor's radius. */
  const SWEPT = new WeakMap              ();
  const sweepOf = (T      )         => {
    let r = SWEPT.get(T);
    if (r == null) {
      r = T.rotorR;
      for (let k = 0; k < T.rotorZ.length; k++) { const p = hubOf(T, k); r = Math.max(r, Math.hypot(p[0], p[1]) + T.rotorR); }
      SWEPT.set(T, r);
    }
    return r;
  };
  RT.hubOf = hubOf; RT.sweepOf = sweepOf; RT.axisOf = axisOf; RT.nacelleOf = nacelleOf;
  /* Start a parked one (its rotor comes up; then it is LANDED, turning, ready to lift), and shut down a landed one. */
  P.rotorStart = function (h     ) { if (!h || h.state !== 'PARKED') return false; h.state = 'STARTING'; h.spin = 0; h.startedAt = this.time; return true; };
  P.rotorShut = function (h     ) {
    if (!h || h.state !== 'LANDED' && h.state !== 'STARTING') return false;
    h.spin = h.state === 'STARTING' ? h.spin || 0 : 1; h.state = 'STOPPING'; h.stoppedAt = this.time; return true;
  };
  const say = (sim     , h     , text        ) => {
    h.log.unshift({ t: Math.round(sim.time), text });
    h.log.length = Math.min(h.log.length, 12);
    if (sim.log) sim.log('AIR / ' + h.callsign, text);
  };
  P.rotorSay = function (h     , text        ) { say(this, h, text); };

  /* A man into a seat: off the ground, counted as standing (embark.js), carried with the aircraft. */
  /* (In and out) Where a man stands to climb in at a door: at a side door of a cabin (the Mi-8's door, the H-60's two)
     against it, 0.35 m out from its place in the skin (D.at); else its out point, as before (the Mi-8's clamshell). The
     men had climbed in from the out point, two metres off the skin, where the men going out land. */
  function climbOf(h     , D     )                   {
    const C = RT.cabins ? RT.cabins[h.kind] : null, H = C && C.holes.find((q     ) => q.key === D.key);
    if (!H || H.kind !== 'door' || !D.at) return [D.out[0], D.out[1]];
    return [D.at[0], D.at[1] + (D.at[1] < 0 ? -.35 : .35)];
  }
  /* The seat a man takes coming in: in a cabin whose men use the nearer door (the H-60's), the free seat nearest the door he
     came in by (the lower seat on a tie); else the first free, as before (the Mi-8's benches, filled from the front) */
  function seatFor(h     , key         ) {
    const C = RT.cabins ? RT.cabins[h.kind] : null, D = key && h.type.doors ? h.type.doors.find((q     ) => q.key === key) : null;
    if (!C || C.exits !== 'nearest' || !D || !D.at) return h.seats.indexOf(null);
    let best = -1, bd = Infinity;
    for (let i = 0; i < h.seats.length; i++) {
      if (h.seats[i] != null) continue;
      const s = seatAt(i, h.kind), d = Math.hypot(s[0] - D.at[0], s[1] - D.at[1]);
      if (d < bd - 1e-9) { bd = d; best = i; }
    }
    return best;
  }
  RT.climbOf = climbOf; RT.seatFor = seatFor;
  P.rotorBoard = function (h     , u     , key         ) {
    const i = seatFor(h, key);
    if (i < 0 || !u || u.dead) return false;
    if (this.putAboard) this.putAboard(u, h);
    else Object.assign(u, { alive: false, mounted: true, editorRemoved: true, aboardHost: h });
    u.embarkedUnit = true;u.rotorSeat = i;u.x = h.x;u.y = h.y;
    h.seats[i] = u.id;
    if (!h.men.includes(u.id)) h.men.push(u.id);
    if (CS.menMoved) CS.menMoved();
    return true;
  };
  /* Where a seat is: down the cabin walls, facing in, from the front. */
  /* The bench seats, port and starboard by turns from the front: the first row just aft of the door, 0.58 m apart (EST).
     Till 7.4.4 the first row was at 3.6 m, and its starboard seat sat in the door's after half: the men going out climbed
     over him, and the door gun fired across his knees. */
  /* (Seen aboard) a seated man's half-width and half-depth in the frame (x, y): a row's man faces along the cabin, a bench
     man across it; and the floor of the cabin he sits in (a type without a cabin of its own, the Mi-8's) */
  const HALF_ROW                   = [.3, .24], HALF_BENCH                   = [.24, .3];
  function seatHalf(h     , i        )                   {
    const C = RT.cabins ? RT.cabins[h.kind] : null, r = C && C.rows && C.rows.length ? C.rows[i % C.rows.length] : null;
    return r && Math.abs(r.fx) > Math.abs(r.fy) ? HALF_ROW : HALF_BENCH;
  }
  function floorOf(h     )         { const C = RT.cabins ? RT.cabins[h.kind] : null; return C ? C.floor : .75; }
  function seatAt(i        , kind         )                   {
    /* (Seen aboard) a type with its seats in rows (the H-60's cabin) has them where its rows are */
    const C = kind && RT.cabins ? RT.cabins[kind] : null, Rw = C && C.rows;
    if (Rw && Rw.length) { const r = Rw[i % Rw.length]; return [r.x, r.y]; }
    /* (The remodel 7.237) the Mi-8's benches in its cabin as it now stands: the first row 0.24 m aft of the door, each
       0.48 m behind the last (MI8_CABIN.seat.pitch), the tenth 0.31 m clear of the clamshell's sill */
    const side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
    return [2.03 - row * .48, side * .82];
  }

  /* ---- the frame ---------------------------------------------------------------------------------------------- */

  /* A world point into the aircraft's frame, and back. Pitch and roll are drawn, not hit-tested: a few degrees. */
  function toLocal(h     , gz        , p                                     ) {
    const c = DM.cos(h.angle), s = DM.sin(h.angle), dx = p.x - h.x, dy = p.y - h.y;
    return { x: dx * c + dy * s, y: -dx * s + dy * c, z: p.z - gz };
  }
  function toWorld(h     , gz        , l                          ) {
    const c = DM.cos(h.angle), s = DM.sin(h.angle);
    return { x: h.x + l[0] * c - l[1] * s, y: h.y + l[0] * s + l[1] * c, z: gz + l[2] };
  }
  P.rotorToWorld = function (h     , l                          ) { return toWorld(h, this.rotorBase(h), l); };
  /* The height of the bottom of its fuselage over the datum. */
  P.rotorBase = function (h     ) { return (this.heightAt ? this.heightAt(clamp(h.x, 0, this.map.w), clamp(h.y, 0, this.map.h)) : 0) + h.h; };

  /* ---- (Riders 7.113) what a man aboard feels --------------------------------------------------------------------
     What an accelerometer at a point of the airframe reads over the last battle step: everything that pushes a man there
     but his weight (wings.ts feltAt gives a Wings airframe's, chassis.ts chassisFelt a hull's; aboard.ts rides a man on
     any of the three through P.feltAt):
         f = dv/dt - g + alpha x r + w x (w x r)
     dv/dt the centre of gravity's change of velocity over the step, g gravity's pull (0, 0, -9.81: level and still, f is
     1 g up through the floor), w the airframe's turning, alpha its change over the step, r the point from the centre of
     gravity. A man forward of the centre feels the nose pitch up in the flare as a push up through his seat, one over it
     does not. Read from the aircraft as the battle leaves it at the end of each step. Flown by its forces (flight.ts, its
     h.fm its own and the battle's fields its own), its velocity and its rates are the flight's own state, as wings.ts and
     chassis.ts read theirs: the turning is the three rates about the axes they turn it about (the heading's about the
     vertical, the pitch's about the level axis across it, the bank's about its nose). Moved by anything else (a scripted
     fall, the flight of 7.106 with the flown model off), its velocity is its move over the step and its turning the turn
     between its two attitudes, which is how the flight integrates them (the velocity first, then the place by it), so the
     two readings agree wherever both can be read. (A step the flight is not given leaves its place where it was. Until
     Touchdown 7.120 the step its route ran out was one: rotorArrive turned it to its approach without flying it, its
     velocity unchanged over it, and by its place it stopped dead and started again, 250 g twice; now the next state's
     step is flown in the same battle step, rotorsStep.) Each step's end is the next one's start, kept
     on the aircraft (h.felt). The centre of gravity: under the mast (x 0 in the frame) and cgHub of the hub's height over
     the bottom of the fuselage (EST: a helicopter hangs level in the hover only with its weight under the mast; its
     engines and gearbox are high in it, its fuel and its floor low). A step that moves it further than `jump` (put where
     a mission wants it, not flown there) starts the reckoning again: its weight alone until two steps have been seen. */
  const FELT = RT.felt || (RT.felt = { cgHub: .45, jump: 8, stats: { steps: 0, restarts: 0 } });
  const FW = [0, 0, 0], FR = [0, 0, 0];
  function feltStep(sim     , h     , dt        )       {
    const FL = root.CinderFlight;
    if (!FL || !FL.axes || !(dt > 0)) return;
    const A = FL.axes(h.angle || 0, h.pitch || 0, h.roll || 0), x = h.x, y = h.y, z = sim.rotorBase(h);
    let F = h.felt;
    if (!F) F = h.felt = { t: 0, n: 0, x: 0, y: 0, z: 0, M: [1, 0, 0, 0, 1, 0, 0, 0, 1], vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, ax: 0, ay: 0, az: 0, ex: 0, ey: 0, ez: 0 };
    const M = F.M, on = F.n > 0 && Math.abs(sim.time - dt - F.t) < dt * .5 && Math.hypot(x - F.x, y - F.y, z - F.z) <= FELT.jump;
    if (!on && F.n > 0) FELT.stats.restarts++;
    if (on) {
      let vx        , vy        , vz        , wx        , wy        , wz        ;
      const Fm = h.fm;
      if (Fm && Fm.owner === h && Fm.xW === h.x && Fm.yW === h.y && Fm.hW === h.h && Fm.aW === h.angle && Fm.th === h.pitch && Fm.ph === h.roll) {
        /* the flight's own: its velocity, and its heading's, pitch's and bank's rates about their axes (the vertical; the
           level axis across its heading, (sin, -cos, 0), about which the nose comes up; its nose, about which the right
           side goes down, -F), in the battle's frame */
        vx = Fm.vx; vy = Fm.vy; vz = Fm.vz;
        const cy = DM.cos(Fm.yaw), sy = DM.sin(Fm.yaw);
        wx = Fm.q * sy - Fm.p * A.F[0]; wy = -Fm.q * cy - Fm.p * A.F[1]; wz = Fm.r - Fm.p * A.F[2];
      } else {
        /* its move over the step, and the turn between the attitudes: D = M1 M0^T (the columns forward, right, up) */
        vx = (x - F.x) / dt; vy = (y - F.y) / dt; vz = (z - F.z) / dt;
        const d = (i        , j        ) => A.F[i] * M[j] + A.R[i] * M[3 + j] + A.U[i] * M[6 + j];
        const sx = (d(2, 1) - d(1, 2)) / 2, sy = (d(0, 2) - d(2, 0)) / 2, sz = (d(1, 0) - d(0, 1)) / 2, s = Math.hypot(sx, sy, sz);
        const c = (d(0, 0) + d(1, 1) + d(2, 2) - 1) / 2, th = DM.atan2(s, c), k = s > 1e-12 ? th / s / dt : 1 / dt;
        wx = sx * k; wy = sy * k; wz = sz * k;
      }
      if (F.n > 1) { F.ax = (vx - F.vx) / dt; F.ay = (vy - F.vy) / dt; F.az = (vz - F.vz) / dt; F.ex = (wx - F.wx) / dt; F.ey = (wy - F.wy) / dt; F.ez = (wz - F.wz) / dt; }
      else { F.ax = F.ay = F.az = F.ex = F.ey = F.ez = 0; }
      F.vx = vx; F.vy = vy; F.vz = vz; F.wx = wx; F.wy = wy; F.wz = wz;
      F.n++;
    } else { F.n = 1; F.vx = F.vy = F.vz = F.wx = F.wy = F.wz = F.ax = F.ay = F.az = F.ex = F.ey = F.ez = 0; }
    F.t = sim.time; F.x = x; F.y = y; F.z = z;
    M[0] = A.F[0]; M[1] = A.F[1]; M[2] = A.F[2]; M[3] = A.R[0]; M[4] = A.R[1]; M[5] = A.R[2]; M[6] = A.U[0]; M[7] = A.U[1]; M[8] = A.U[2];
    FELT.stats.steps++;
  }
  RT.feltStep = feltStep;
  /* Its centre of gravity in its frame (m forward of the mast and over the bottom of the fuselage) */
  const cgOf = (h     )         => FELT.cgHub * (h.type && h.type.rotorZ ? h.type.rotorZ[0] : 3.4);
  /* What a man at a point of the airframe feels (its frame: x forward, y to starboard, z up from the bottom of the
     fuselage, as the parts are laid): the specific force there over the last step, in the airframe's axes, forward, right
     and up (m/s^2), as chassisFelt gives a hull's; its turning (rad/s, about its forward, right and up axes). An aircraft
     whose last two steps the battle has not seen together: its weight alone, in its axes. */
  P.rotorFelt = function (           h     , bx        , by        , bz        , out      )      {
    const FL = root.CinderFlight;
    if (!h || !FL || !FL.axes) return null;
    const F = h.felt, o = out || {}, M = F ? F.M : null;
    const A = M ? null : FL.axes(h.angle || 0, h.pitch || 0, h.roll || 0);
    const Fx = M ? M[0] : A.F[0], Fy = M ? M[1] : A.F[1], Fz = M ? M[2] : A.F[2], Rx = M ? M[3] : A.R[0], Ry = M ? M[4] : A.R[1], Rz = M ? M[5] : A.R[2];
    const Ux = M ? M[6] : A.U[0], Uy = M ? M[7] : A.U[1], Uz = M ? M[8] : A.U[2];
    /* the centre's specific force (world), and the turning's at r */
    const live = !!F && F.n > 2;
    let fx = live ? F.ax : 0, fy = live ? F.ay : 0, fz = (live ? F.az : 0) + G;
    const wx = F && F.n > 1 ? F.wx : 0, wy = F && F.n > 1 ? F.wy : 0, wz = F && F.n > 1 ? F.wz : 0;
    if (live) {
      const lx = bx || 0, ly = by || 0, lz = (bz || 0) - cgOf(h);
      FW[0] = Fx * lx + Rx * ly + Ux * lz; FW[1] = Fy * lx + Ry * ly + Uy * lz; FW[2] = Fz * lx + Rz * ly + Uz * lz;
      const rx = FW[0], ry = FW[1], rz = FW[2], ex = F.ex, ey = F.ey, ez = F.ez;
      /* alpha x r */
      fx += ey * rz - ez * ry; fy += ez * rx - ex * rz; fz += ex * ry - ey * rx;
      /* w x (w x r) */
      FR[0] = wy * rz - wz * ry; FR[1] = wz * rx - wx * rz; FR[2] = wx * ry - wy * rx;
      fx += wy * FR[2] - wz * FR[1]; fy += wz * FR[0] - wx * FR[2]; fz += wx * FR[1] - wy * FR[0];
    }
    /* into its axes */
    o.fx = fx * Fx + fy * Fy + fz * Fz; o.fy = fx * Rx + fy * Ry + fz * Rz; o.fz = fx * Ux + fy * Uy + fz * Uz;
    o.f = Math.sqrt(fx * fx + fy * fy + fz * fz); o.g = o.f / G;
    o.wx = wx * Fx + wy * Fy + wz * Fz; o.wy = wx * Rx + wy * Ry + wz * Rz; o.wz = wx * Ux + wy * Uy + wz * Uz;
    o.t = F ? F.t : this.time;
    return o;
  };

  /* ---- the cabin, as it is built (Aboard 7.4.3) ------------------------------------------------------------------- */

  /* One description of the Mi-8's cabin in the frame the parts use: what the page draws round an eye in it and looks out
     of, and, from a later stage, what is struck and walked through. Kept on the model, not on the type, so that nothing
     walking a type's fields meets it; nothing in the battle reads it yet. Mil's cargo cabin for the Mi-8MT is 2.34 m wide
     and 1.80 m high; here it is fitted inside the cabin part's box less a few centimetres of skin, and is 7 m long where
     Mil's floor is 5.34, the rest being the clamshell's well, so that the cabin drawn is the cabin struck. The openings'
     sizes and the seat's are estimates (EST); the window stations are the hull mesh's (river-fx.js). */
                                                                                                                          
                                                                                                       
                                                                                        
                    
  /* a man's body as the line meets it: a box, or a ball (his head) */
                                                                                                                                     
                   
                                                                         
                                                                        
                  
                                      
                                                             
                                                                                      
                                                                                           
                                                                      
                                                                                                                             
                                                                                             
                                                              
                                                                                                                              
                    
                                                                                                                        
                                                                                                                         
                      
                                                                                                                    
                                                                                                                         
                                                                                                                          
                                                                                  
                                                                                                            
                                    
                                                 
                                                                          
                                                                                                               
                                                                  
                                                                                                                              
                                                                                                                     
                   
                                                                                                                           
                                                                                         
                                          
                                                                                                                             
                                                        
                    
   
  /* (The remodel 7.237) the round windows' middles 1.18 m over the cabin's floor, at a seated man's eye */
  const windowAt = (wall                 , n        , x        )       => ({ key: wall + 'Win' + n, kind: 'window', wall, c: [x, 2.08], r: .22 });
  /* (The remodel 7.237) The cabin moved with the hull to where a Mi-8's is (rotors.ts mi8): its bulkhead 3.1 m ahead of the
     mast, the clamshell's sill 2.6 m behind it, its floor 0.9 m up; the door 0.83 m wide (Mil's 0.825) right behind the
     bulkhead; the windows a station each 0.9 m apart behind it (EST); the gun, the crew's eyes, the camera, the panel and
     the flight deck with it. Until now the cabin ran from 4.4 m ahead of the mast to 2.6 behind, 0.15 m lower. */
  const MI8_CABIN        = {
    /* the clear cabin: floor, ceiling, the walls either side, the bulkhead to the flight deck, the clamshell's hinge */
    floor: .9, ceil: 2.7, wall: 1.17, fore: 3.1, aft: -2.6,
    /* the troop seat: the pan over the floor, its cushion, a man's pack between his back and the wall (EST); the seats
       0.48 m apart (seatAt), shoulder to shoulder, as a Mi-8's twenty-four fold-down seats are down its 5.34 m of floor */
    seat: { pan: .4, cushion: .06, pack: .18, pitch: .48 },
    holes: [
      /* the sliding door, forward on the starboard side, open all the way; (piece three) and its fellow on the port side */
      { key: 'door', kind: 'door', wall: 'stbd', x: [2.27, 3.1], z: [.9, 2.3] },
      { key: 'port', kind: 'door', wall: 'port', x: [2.27, 3.1], z: [.9, 2.3] },
      /* the round windows, 0.44 m across, five a side behind the doors (each door has its own in it) */
      ...[1.8, .9, 0, -.9, -1.8].map((x, i) => windowAt('port', i + 2, x)),
      ...[1.8, .9, 0, -.9, -1.8].map((x, i) => windowAt('stbd', i + 2, x)),
      /* the clamshell's leaves, shut in flight; the doorway to the flight deck */
      { key: 'clamshell', kind: 'clamshell', wall: 'aft', y: [-1, 1], z: [.9, 2.6] },
      { key: 'doorway', kind: 'doorway', wall: 'fore', y: [-.3, .3], z: [.9, 2.5] },
    ],
    /* the eye off the pivot of the neck, turning with the head: the default neck model of the Oculus SDK */
    neck: { fwd: .0805, up: .075 },
    /* the GShG's pivot on its mount in the door (the gun's own point, 7.4's, is the round's: 0.9 m on is the muzzle) */
    gun: { pivot: [2.95, 1.1, 1.77], barrel: .9 },
    /* (The remodel 7.237) the pilots 1.3 m behind the nose's tip, their eyes under the windscreen's top (EST) */
    crewEye: { commander: [4.2, -.5, 2.48], pilot: [4.2, .5, 2.48] },
    /* the cabin camera, in the aft port corner, on the door's middle; fovY is 2 atan(12/16), a 16 mm lens */
    camera: { at: [-2.35, -.85, 2.4], look: [2.685, 1.17, 1.6], fovY: 1.287 },
    walks: true,
    /* (The remodel 7.237) the panel under the windscreen's foot; no posts of its own (the cut glazing's frames are seen
       from the flight deck: 7.4's posts stood out in the air ahead of the nose) */
    panel: { x0: 4.6, x1: 4.75, y: .82, z0: 1.9, z1: 2.2 },
    hump: { x0: -1.4, x1: .5, y: .6 },
    deck: { x1: 5.24, gx: 3.74, gz: 1.95, rz: 2.78, yw: 1.0 },
    glazing: { x0: 3.74, x1: 5.29, z0: 1.95, z1: 2.8 },
    leaves: 'hull',
    /* (piece three) each man out by the nearest of its three ways out, and in to the free seat nearest the door he came by */
    exits: 'nearest',
  };
  /* (Seen aboard) The H-60's cabin (EST, from the UH-60's: 3.8 m long, 2.2 m wide, 1.4 m high, its floor half a metre over
     the bottom of the fuselage): both sliding doors open, the gunners' windows at the cabin's forward corners with an M134
     in each, no bulkhead to the cockpit, the pilots side by side under the glazing. Its eleven troop seats in rows across
     the cabin, as an H-60's are: four behind the gunners facing aft, three abreast of the doors facing forward, knees to
     knees with them, and four along the after wall facing forward. */
  const H60_CABIN        = {
    floor: .5, ceil: 1.87, wall: 1.08, fore: 2.6, aft: -1.4,
    seat: { pan: .4, cushion: .05, pack: .12, pitch: .54 },
    holes: [
      { key: 'door', kind: 'door', wall: 'stbd', x: [.25, 1.95], z: [.5, 1.8] },
      { key: 'port', kind: 'door', wall: 'port', x: [.25, 1.95], z: [.5, 1.8] },
      { key: 'stbdGun', kind: 'window', wall: 'stbd', c: [2.3, 1.42], r: .24, open: true },
      { key: 'portGun', kind: 'window', wall: 'port', c: [2.3, 1.42], r: .24, open: true },
      { key: 'doorway', kind: 'doorway', wall: 'fore', y: [-.6, .6], z: [.5, 1.8] },
    ],
    neck: { fwd: .0805, up: .075 },
    gun: { pivot: [2.3, 1.05, 1.35], barrel: .8 },
    gun2: [2.3, -1.05, 1.35],
    /* (First seat 7.244) the pilot in command on the right: the UH-60's operator's manual puts the pilot's seat on the right
       side and the copilot's on the left (TM 1-1520-237-10, crew seats), and the Army's aircraft commanders sit there. He
       had sat on the left here, and on the right in pilot-look.ts, face-cam.ts, ejection.ts and cockpit.ts. */
    crewEye: { commander: [3.95, .55, 1.72], pilot: [3.95, -.55, 1.72] },
    camera: { at: [-1.25, -.85, 1.6], look: [1.6, 1.0, 1.15], fovY: 1.287 },
    rows: [
      ...[-.81, -.27, .27, .81].map((y) => ({ x: 1.75, y, fx: -1, fy: 0 })),
      ...[-.54, 0, .54].map((y) => ({ x: .45, y, fx: 1, fy: 0 })),
      ...[-.81, -.27, .27, .81].map((y) => ({ x: -1.05, y, fx: 1, fy: 0 })),
    ],
    walks: true, exits: 'nearest',
    /* (The remodel 7.224, piece two) under the windscreen's foot, inside the nose it now has */
    panel: { x0: 4.4, x1: 4.55, y: .74, z0: 1.25, z1: 1.52, paint: 'panelUS' },
    /* (piece two) forward to the windscreen's foot, the nose's section at 4.78 m: its lower edge one line across the nose */
    glazing: { x0: 3.4, x1: 4.79, z0: 1.4, z1: 2.15 },
    kneel: .4,
    /* (The remodel 7.224) a Black Hawk's crew chief and gunner sit at their windows on seats facing out, behind the
       pilots, their backs 0.32 m apart across the middle (EST, from the cabin's layout: the forward row's seat backs at
       2.11 m, the gun's grips 0.73 m out from the middle) */
    gunSeat: { x: 2.4, back: .16 },
  };
  /* (One fleet 7.194) The tilt-rotor's cabin (the MV-22B's: 7.37 m long, 1.80 m wide, 1.83 m high, its floor low between
     the sponsons): the crew door forward on the starboard side, the ramp at the back (its opening here a clamshell's,
     so the battle's walks out by it are the Mi-8's), the doorway to the cockpit. Its 24 crash seats down the two walls
     facing in, 0.55 m apart (EST), the starboard row starting aft of the crew door; each man out by the nearer of the
     door and the ramp. The ramp gun's pivot, the cockpit's places and the camera EST. (The V-22, rebuilt 7.261) Moved with its
     hull (rotors.ts v22) to where the three-view has it: the cockpit's bulkhead 3.6 m behind the radome, 3.2 m ahead of
     the hubs, the ramp's hinge 4.17 m behind them (the 7.37 m between, the published length); the crew door just behind
     the bulkhead, 0.75 m wide (it had been 0.85 m behind the glazing); the glazing from the windscreen's foot, 1.5 m
     behind the radome, back to the bulkhead, its sills 1.3 m over the belly, the roof over it; the pilots' eyes 2.7 m
     behind the radome (they had been 1.7, 0.2 m behind the windscreen's foot), the panel ahead of them. The cabin had
     run from 4.35 m ahead of the hubs to 3.02 behind. */
  const V22_CABIN        = {
    floor: .55, ceil: 2.38, wall: .9, fore: 3.45, aft: -3.92,
    seat: { pan: .4, cushion: .05, pack: .12, pitch: .55 },
    holes: [
      { key: 'door', kind: 'door', wall: 'stbd', x: [2.6, 3.35], z: [.55, 2.3] },
      { key: 'clamshell', kind: 'clamshell', wall: 'aft', y: [-.9, .9], z: [.55, 2.3] },
      { key: 'doorway', kind: 'doorway', wall: 'fore', y: [-.35, .35], z: [.55, 2.2] },
    ],
    neck: { fwd: .0805, up: .075 },
    gun: { pivot: [-5.75, 0, 1.1], barrel: .9 },
    /* (First seat 7.244) the MV-22's aircraft commander in the right seat, the copilot in the left, as the Marines' Ospreys
       are flown (the Air Force's CV-22 seats its pilot on the left; this is the MV-22B) */
    crewEye: { commander: [4.35, .55, 2.35], pilot: [4.35, -.55, 2.35] },
    camera: { at: [-3.65, -.7, 2.1], look: [2.975, .9, 1.4], fovY: 1.287 },
    /* port and starboard by turns from the front, each man's middle 0.48 m in from the centre line (the wall's 0.9 less
       his pack and half his depth), facing across; (The V-22, rebuilt 7.261) the starboard row from 0.25 m behind the door, the
       port row from 0.35 m behind the bulkhead, the last man 0.22 m ahead of the ramp's hinge (he had sat on it) */
    rows: Array.from({ length: 24 }, (_, i) => {
      const s = i % 2 ? 1 : -1, r = Math.floor(i / 2);
      return { x: (s > 0 ? 2.35 : 3.1) - r * .55, y: s * .48, fx: 0, fy: -s };
    }),
    walks: true, exits: 'nearest',
    panel: { x0: 5.05, x1: 5.2, y: .9, z0: 1.3, z1: 1.75 },
    glazing: { x0: 3.6, x1: 5.55, z0: 1.65, z1: 2.7 },
  };
  RT.cabins = { mi8: MI8_CABIN, h60: H60_CABIN, dap: H60_CABIN, hh60: H60_CABIN, v22: V22_CABIN };
  /* (The Ka-52, rebuilt 7.257) A type with no cabin, only a cockpit (the Ka-52's two side by side): its pilots' eyes
     (COCKPIT_EYE), its floor under their seats, its instrument panel under the windscreen and its glazing over the sills,
     as a cabin has them, for what draws them: river-fx.ts cuts the glazing near the eye, river-cabin.ts sits the two in
     their seats behind it, face-cam.ts films them through it (EST: the floor 0.17 m over the belly; the roof glazed but for
     its spine, 0.5 m across, the doors' hinges along it) */
  RT.cockpits = {
    ka52: { crewEye: COCKPIT_EYE.ka52, floor: 1.12, panel: { x0: 3.22, x1: 3.42, y: .7, z0: 1.85, z1: 2.15 }, glazing: { x0: 1.45, x1: 3.62, z0: 2.1, z1: 2.975 } },
  }                                                                                                                                            ;
  /* (The umbrella U1) Each type's radar echo (m^2) from ahead, abeam, behind, below and above, and its rotor's hub (the
     hub, the blades' roots and the swashplate, a flash from everywhere while it turns), for radar.ts. EST, from the
     open literature's rounded figures: the Mi-8 a big slab-sided hull, tens of square metres abeam; the H-60 a smaller,
     rounder one (the armed DAP the same); the Ka-52 the smallest from ahead, with two hubs stacked. The blades' own
     Doppler (the flash as each passes square to the beam) is left for later. Kept in a table of its own, not on the
     type, so nothing walking a type's fields meets it. */
  RT.echo = {
    mi8: { nose: 18, beam: 40, tail: 20, below: 35, above: 30, hub: 6 },
    h60: { nose: 7, beam: 20, tail: 10, below: 18, above: 15, hub: 3 },
    dap: { nose: 7, beam: 20, tail: 10, below: 18, above: 15, hub: 3 },
    /* (Tankers aloft) the probed rescue H-60: the H-60's hull with its stub wings, the external tanks under them and the
       probe, which add flat plates and cylinders abeam, below and above (EST: a fifth or so more) */
    hh60: { nose: 8, beam: 24, tail: 11, below: 22, above: 18, hub: 3 },
    ka52: { nose: 6, beam: 15, tail: 8, below: 15, above: 12, hub: 5 },
    /* (One fleet 7.194) the tilt-rotor: a hull the Mi-8's size, a wing and two nacelles standing up at its tips, two hubs
       (EST) */
    v22: { nose: 15, beam: 45, tail: 18, below: 50, above: 45, hub: 8 },
  }                                                                                                           ;

  /* Where a line from a point meets a man's volume: the distance along it (in lengths of `d`), or -1. */
  function volHit(o          , d          , v     )         {
    if (v.box) {
      let lo = 0, hi = Infinity;
      const axes                                       = [[o[0], d[0], v.box.x], [o[1], d[1], v.box.y], [o[2], d[2], v.box.z]];
      for (const [p, q, r] of axes) {
        if (Math.abs(q) < 1e-12) { if (p < r[0] || p > r[1]) return -1; continue; }
        let a = (r[0] - p) / q, b = (r[1] - p) / q;
        if (a > b) { const s = a; a = b; b = s; }
        if (a > lo) lo = a;
        if (b < hi) hi = b;
        if (lo > hi) return -1;
      }
      return lo;
    }
    if (v.c && v.r) {
      const fx = o[0] - v.c[0], fy = o[1] - v.c[1], fz = o[2] - v.c[2];
      const A = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], B = fx * d[0] + fy * d[1] + fz * d[2], Cc = fx * fx + fy * fy + fz * fz - v.r * v.r;
      const D = B * B - A * Cc;
      if (D < 0 || A < 1e-12) return -1;
      const s = (-B - Math.sqrt(D)) / A;
      return s >= 0 ? s : Cc <= 0 ? 0 : -1;
    }
    return -1;
  }
  /* Which opening a line from an eye inside the cabin leaves by, and how far along it (t in lengths of `dir`): the
     planes of the clear cabin, then the holes in the one it meets; the men across it (as volumes) if they are given,
     and the holes named in `shut` (the clamshell in flight) shut. Null when it meets a wall, a shut hole or a man
     first. Pure; headless. */
  RT.cabinView = function (C       , eye          , dir          , men        , shut           )                                     {
    const ex = eye[0], ey = eye[1], ez = eye[2], dx = dir[0], dy = dir[1], dz = dir[2];
    let t = Infinity, wall = '';
    const leave = (o        , d        , lo        , hi        , wlo        , whi        ) => {
      if (d > 1e-12) { const s = (hi - o) / d; if (s < t) { t = s; wall = whi; } }
      else if (d < -1e-12) { const s = (lo - o) / d; if (s < t) { t = s; wall = wlo; } }
    };
    leave(ex, dx, C.aft, C.fore, 'aft', 'fore');
    leave(ey, dy, -C.wall, C.wall, 'port', 'stbd');
    leave(ez, dz, C.floor, C.ceil, 'floor', 'ceil');
    if (!(t < Infinity) || t < 0) return null;
    if (men) for (const v of men) { const s = volHit(eye, dir, v); if (s >= 0 && s < t) return null; }
    const end = wall === 'fore' || wall === 'aft', u = end ? ey + dy * t : ex + dx * t, z = ez + dz * t;
    for (const H of C.holes) {
      if (H.wall !== wall || (shut && shut.includes(H.key))) continue;
      if (H.c && H.r) { const a = u - H.c[0], b = z - H.c[1]; if (a * a + b * b <= H.r * H.r) return { hole: H.key, t }; continue; }
      const r = end ? H.y : H.x;
      if (r && H.z && u >= r[0] && u <= r[1] && z >= H.z[0] && z <= H.z[1]) return { hole: H.key, t };
    }
    return null;
  };
  RT.volHit = volHit;

  /* The segment a→b against a box in the aircraft's frame: the entry fraction, or -1. */
  function slab(a     , b     , X                  , Y                  , Z                  )         {
    let lo = 0, hi = 1;
    const axes                                       = [[a.x, b.x - a.x, X], [a.y, b.y - a.y, Y], [a.z, b.z - a.z, Z]];
    for (const [o, d, r] of axes) {
      if (Math.abs(d) < 1e-9) { if (o < r[0] || o > r[1]) return -1; continue; }
      let t1 = (r[0] - o) / d, t2 = (r[1] - o) / d;
      if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
      if (t1 > lo) lo = t1;
      if (t2 < hi) hi = t2;
      if (lo > hi) return -1;
    }
    return lo;
  }

  /* Everything a straight run from a to b strikes on this aircraft, nearest first: parts, the blades where they are, the
     men in their seats. */
  function strikes(sim     , h     , a     , b     )                                               {
    const T       = h.type, gz = sim.rotorBase(h), A = toLocal(h, gz, a), B = toLocal(h, gz, b), out                                               = [];
    /* (The conversion 7.196) its nacelles as they stand: a part that swings with them is met where the run is in the
       nacelle's own frame, turned back up about its pivot */
    const nac = nacelleOf(h), tilt = !!T.nacelle && nac < UP;
    let As = A, Bs = B;
    if (tilt) {
      const N = T.nacelle                               , dn = Math.PI / 2 - nac, c = DM.cos(dn), s = DM.sin(dn);
      const back = (q                                     ) => { const x = q.x - N.pivot[0], z = q.z - N.pivot[1]; return { x: N.pivot[0] + x * c - z * s, y: q.y, z: N.pivot[1] + x * s + z * c }; };
      As = back(A); Bs = back(B);
    }
    for (const p of T.parts) {
      if (h.parts[p.name] && h.parts[p.name].lost && p.kind !== 'cabin' && p.kind !== 'crew') continue;
      const t = p.swing ? slab(As, Bs, p.x, p.y, p.z) : slab(A, B, p.x, p.y, p.z);
      if (t >= 0) out.push({ t, part: p.name });
    }
    /* the men in the cabin: a seated man's body from his seat up */
    if (T.seats) for (let i = 0; i < h.seats.length; i++) {
      if (h.seats[i] == null) continue;
      /* (Seen aboard) his width across the way he faces and his lap's depth along it (a bench man faces across the cabin, a
         row's man along it), from his own cabin's floor up (the Mi-8's 0.75 m: 0.95 to 1.95 m, as before) */
      const [sx, sy] = seatAt(i, h.kind), hw = seatHalf(h, i), fl = floorOf(h), t = slab(A, B, [sx - hw[0], sx + hw[0]], [sy - hw[1], sy + hw[1]], [fl + .2, fl + 1.2]);
      if (t >= 0) out.push({ t, part: 'seat', seat: i });
    }
    /* the main rotor(s): where the run crosses the disc, is there a blade there now? (One fleet 7.194) Each disc about
       its own hub: a tilt-rotor's 7.1 m out from the middle; until now every disc was taken about the middle */
    for (let k = 0; k < T.rotorZ.length; k++) {
      /* (The conversion 7.196) a tilted disc: where the run crosses its plane, and where in it, along its blade's zero
         (axisOf) and across */
      let t        , cx        , cy        ;
      if (tilt) {
        const hb = hubOf(T, k, nac), ax = axisOf(T, k, nac), d = (B.x - A.x) * ax[0] + (B.y - A.y) * ax[1] + (B.z - A.z) * ax[2];
        if (Math.abs(d) < 1e-9) continue;
        t = ((hb[0] - A.x) * ax[0] + (hb[1] - A.y) * ax[1] + (hb[2] - A.z) * ax[2]) / d;
        if (t < 0 || t > 1) continue;
        const px = A.x + (B.x - A.x) * t - hb[0], py = A.y + (B.y - A.y) * t - hb[1], pz = A.z + (B.z - A.z) * t - hb[2];
        cx = px * ax[2] - pz * ax[0]; cy = py;
      } else {
        const hb = hubOf(T, k), d = B.z - A.z;
        if (Math.abs(d) < 1e-9) continue;
        t = (hb[2] - A.z) / d;
        if (t < 0 || t > 1) continue;
        cx = A.x + (B.x - A.x) * t - hb[0]; cy = A.y + (B.y - A.y) * t - hb[1];
      }
      const r = Math.hypot(cx, cy);
      if (r > T.rotorR || r < .5) continue;
      const phase = handOf(T, k) * h.rotorPhase, ang = DM.atan2(cy, cx) - phase;
      const step = TAU / T.blades, off = ((ang % step) + step) % step, gap = Math.min(off, step - off) * r;
      if (gap < T.chord / 2) out.push({ t, part: 'blade' });
    }
    /* the tail rotor: a disc standing in the plane y = tail.y; (The remodel 7.224) leant by its cant, c: the plane through its
       hub whose normal is n = (0, s cos c, sin c), s its side (the H-60's starboard), and a point in it found by its height
       up the disc, v = -s sin c (y - hub y) + cos c (z - hub z), and how far along, x - hub x. Upright (c 0), as before. */
    if (T.tail && !h.parts.tailRotor?.lost) {
      const c = T.tail.cant || 0, s = T.tail.y < 0 ? -1 : 1, cc = DM.cos(c), sc = DM.sin(c), ny = s * cc, nz = sc;
      const d = (B.y - A.y) * ny + (B.z - A.z) * nz;
      if (Math.abs(d) > 1e-9) {
        const t = ((T.tail.y - A.y) * ny + (T.tail.z - A.z) * nz) / d;
        if (t >= 0 && t <= 1) {
          const py = A.y + (B.y - A.y) * t - T.tail.y, pz = A.z + (B.z - A.z) * t - T.tail.z;
          const cx = A.x + (B.x - A.x) * t - T.tail.x, cz = -s * sc * py + cc * pz, r = Math.hypot(cx, cz);
          if (r <= T.tail.r && r > .15) {
            const step = TAU / T.tail.blades, ang = DM.atan2(cz, cx) - h.tailPhase, off = ((ang % step) + step) % step;
            if (Math.min(off, step - off) * r < .16) out.push({ t, part: 'tailRotor' });
          }
        }
      }
    }
    out.sort((p, q) => p.t - q.t);
    return out;
  }
  RT.strikes = strikes;
  /* (Seen aboard) where a seat is, by its type (a row's, or 7.4's bench down a wall) */
  RT.seatAt = seatAt;

  /* ---- what a strike does ------------------------------------------------------------------------------------------ */

  const PART_LABEL                         = {
    cockpit: 'the cockpit', cabin: 'the cabin', engineL: 'the port engine', engineR: 'the starboard engine', gearbox: 'the main gearbox',
    rotorHead: 'the rotor head', fuelL: 'a fuel tank', fuelR: 'a fuel tank', tailBoom: 'the tail boom', tailShaft: 'the tail rotor shaft',
    fin: 'the tail', stabilator: 'the stabilator', tailRotor: 'the tail rotor', blade: 'a blade', seat: 'a man in the cabin', probe: 'the refuelling probe',
    /* (One fleet 7.194) the tilt-rotor's */
    crossShaft: 'the cross-shaft', rotorHeadL: 'the port proprotor\'s gearbox', rotorHeadR: 'the starboard proprotor\'s gearbox',
    wing: 'the wing', stabiliser: 'the stabiliser', finL: 'the port fin', finR: 'the starboard fin',
  };
  const partOf = (h     , name        )                   => (h.type        ).parts.find((p) => p.name === name);

  /* The hits it has taken in the last `within` seconds. h.recent keeps the times of the last four seconds' hits. (Pristan
     7.10) There it is pruned by time whenever it is read and every step: pruned only when the next hit came, an old hit
     stayed in it and made an aircraft at a pickup look under fire long after (B3's lift timing). */
  function recentHits(sim     , h     , within        )         {
    const R = h.recent;
    if (!R || !R.length) return 0;
    if (pristan(sim)) while (R.length && sim.time - R[0] > 4) R.shift();
    let n = 0;
    for (const t of R) if (sim.time - t < within) n++;
    return n;
  }
  P.rotorRecentHits = function (h     , within         ) { return h ? recentHits(this, h, within ?? 4) : 0; };

  /* A round (or a burst's energy) into a part: what it costs the round to go through (J), with the damage done. */
  P.rotorStrike = function (h     , part        , p     , seat         )         {
    const T       = h.type, E = Math.max(0, p.energy || 0);
    /* the plates are round the sides and under the seats; the windscreen is glass: a round coming at the nose from ahead
       and above it is not stopped by them */
    const c = DM.cos(h.angle), s = DM.sin(h.angle), sp = Math.hypot(p.vx, p.vy, p.vz) || 1;
    const along = (p.vx * c + p.vy * s) / sp, fromBelowOrSide = !(along < -.7 && p.vz <= 0);
    RT.stats.hits++;
    h.hitsTaken++;h.shotAt = this.time;
    /* a gunship's crew that hears rounds coming through the airframe pulls away to look itself over */
    (h.recent || (h.recent = [])).push(this.time);
    while (h.recent.length && this.time - h.recent[0] > 4) h.recent.shift();
    if (T.role === 'gunship' && h.state === 'ATTACK' && h.recent.length >= 3) { this.rotorBreak(h);h.breakUntil = this.time + 16;say(this, h, 'Taking hits: breaking off.'); }
    /* (Pristan 7.10) fired on, a crew is out of its hold: its door guns answer (doorGunOne) */
    if (h.gunsHold && pristan(this)) freeGuns(this, h, 'hit');
    const he = p.kind === 'rocket' || p.kind === 'shell';
    if (part === 'seat') {
      const u = seat != null && h.seats[seat] != null ? this.unitById(h.seats[seat]) : null;
      if (u && !u.dead) {
        RT.stats.aboardHit++;
        const z = p.z - this.rotorBase(h);
        p.hitRegion = z > 1.75 ? 'brain' : z > 1.35 ? 'chest' : z > 1.1 ? 'abdomen' : 'legs';
        if (this.applyProjectileHit) this.applyProjectileHit(u, p);
        if (u.dead || u.incapacitated) say(this, h, 'A man in the cabin is hit' + (u.dead ? ' and killed.' : '.'));
      }
      return E * .6;
    }
    if (part === 'blade') {
      const B = h.parts.blades || (h.parts.blades = { hp: T.role === 'gunship' ? 40000 : 30000, lost: false, hits: 0 });
      B.hits++;B.hp -= he ? 9000 * (p.blastScale || 1) : E * .25;
      if (B.hp <= 0 && !B.lost) { B.lost = true;this.rotorFail(h, 'blade', 'A blade is shot through and the rotor shakes itself apart.'); }
      return 600;
    }
    if (part === 'tailRotor') {
      const R = h.parts.tailRotor || (h.parts.tailRotor = { hp: 3500, lost: false, hits: 0 });
      R.hits++;R.hp -= he ? 99999 : E;
      if (R.hp <= 0 && !R.lost) { R.lost = true;this.rotorFail(h, 'tailRotor', 'The tail rotor is hit and goes.'); }
      return 300;
    }
    const spec = partOf(h, part), st = h.parts[part];
    if (!spec || !st) return 0;
    st.hits++;
    if (spec.kind === 'crew') {
      /* the cockpit: through the glass and skin, then the plates where there are plates (from the side and below), then
         the man in the seat the round is heading for */
      const armour = spec.armour || 0, plated = armour && fromBelowOrSide;
      if (plated && !he && E < armour) return E;
      /* (First seat 7.244) the man in the seat on the round's side, as the battle seats him: it had been the first of the
         crew for a round on the left, so with the H-60's pilot in command on the right a round through his side of the
         glass met the man beside him */
      const local = toLocal(h, this.rotorBase(h), p), s0 = h.crew[0] && h.crew[0].seat, s1 = h.crew[1] && h.crew[1].seat;
      const who = s0 && s1 ? (Math.abs(local.y - s0[1]) <= Math.abs(local.y - s1[1]) ? 0 : 1) : local.y < 0 ? 0 : 1, c = h.crew[who];
      if (c && !c.out) {
        /* (In the seat) the man in the seat, where the round reaches him, by the battle's own rule for a round in a man */
        if (this.rotorWoundCrew && this.rotorWoundCrew(h, who, local, E - (plated ? armour : 0), he, p)) RT.stats.crewHit++;
        else {
          c.hurt += he ? 1.2 * (p.blastScale || 1) : clamp((E - (plated ? armour : 0)) / 1400, .1, 1.4);
          RT.stats.crewHit++;
          if (c.hurt >= 1 && !c.out) { c.out = true;say(this, h, 'The ' + c.role + ' is hit.');this.rotorCrewCheck(h); }
        }
      }
      return spec.cost + (plated ? armour : 0);
    }
    if (spec.kind === 'cabin') return spec.cost;
    /* plate over a part stops what it can: a round with less than the plate takes is stopped on it, and spends itself */
    if (spec.armour && !he && E < spec.armour) return E;
    /* everything else: the energy it takes, or the burst's */
    const dmg = he ? 6000 * (p.blastScale || 1) + E - (spec.armour && !he ? spec.armour : 0) : Math.min(E - (spec.armour || 0), spec.cost);
    st.hp -= dmg;
    if (spec.kind === 'fuel') {
      h.leak = Math.min(1, h.leak + .12);
      /* fire: a burst in or against a tank (not one a few metres off: its fragments hole it, and it leaks), or a tracer's
         burning compound into fuel already pouring out */
      if (he && (p.blastScale || 1) >= .45 || (p.tracer && h.leak > .2)) this.rotorBurn(h, 'A fuel tank is hit and catches.');
    }
    if (st.hp <= 0 && !st.lost) {
      st.lost = true;st.lostAt = this.time;RT.stats.partsLost++;
      this.rotorFail(h, part, PART_LABEL[part] ? (PART_LABEL[part][0].toUpperCase() + PART_LABEL[part].slice(1) + ' is hit and fails.') : 'Hit.');
    }
    if (!h.damaged && st.hp < (spec.hp || 1) * .5) { h.damaged = true;say(this, h, 'Hit: ' + (PART_LABEL[part] || part) + ' damaged.'); }
    return spec.cost;
  };

  /* A part gone: what the aircraft can still do. */
  P.rotorFail = function (h     , part        , text        ) {
    if (h.state === 'DOWN' || h.state === 'GONE') return;
    say(this, h, text);
    h.damaged = true;
    const T       = h.type, P_ = h.parts;
    const engines = ['engineL', 'engineR'].filter((k) => P_[k] && !P_[k].lost).length;
    h.power = engines / 2;
    /* a holed gearbox loses its oil: the crew has a minute or so before it seizes, and puts down at once (it does not fall
       out of the sky at the first holes, which is what it did here until 7.4's trials showed six rounds of a machine gun
       bringing a Mi-8 down from eighteen metres onto everybody in it) */
    if (part === 'gearbox') {
      h.seizeAt = this.time + 55;
      if (h.state !== 'LANDED' && h.state !== 'UNLOADING' && h.state !== 'BOARDING') this.rotorForceDown(h, 'the main gearbox is losing its oil');
      return;
    }
    if (part === 'rotorHead' || part === 'blade' || part === 'tailBoom' && T.role === 'transport') return this.rotorFall(h, 'falls');
    /* (One fleet 7.194) a tilt-rotor's proprotor stopped: its gearbox gone, or an engine lost with the cross-shaft that
       would have turned it from the other already cut. One proprotor lifts on one side only, and nothing it has can hold
       it level: it rolls over and falls */
    if (part === 'rotorHeadL' || part === 'rotorHeadR') return this.rotorFall(h, 'falls');
    if (P_.crossShaft && P_.crossShaft.lost && engines < 2) return this.rotorFall(h, 'falls');
    /* (The rotor's own speed 7.204) both engines gone: its pilot flies it down on what the rotor has and what the air
       gives it (rotor-pilot.ts autorotate), as long as its forces fly it; otherwise by the rule as before */
    if (engines === 0) return this.rotorAutorotate && this.rotorAutorotate(h) ? undefined : this.rotorFall(h, 'autorotates');
    /* (The torque 7.207) the tail rotor gone: the engines' torque turns it until its pilot closes the throttles and
       autorotates (rotor-pilot.ts rotorTailGone); otherwise by the rule as before */
    if (part === 'tailShaft' || part === 'tailRotor' || part === 'fin' && T.tail) return this.rotorTailGone && this.rotorTailGone(h, part) ? undefined : this.rotorFall(h, h.speed > 20 ? 'runs on' : 'spins');
    /* one engine: it flies, slower, and goes home as soon as it has nobody aboard to put down */
    h.wantsOut = true;
  };
  P.rotorCrewCheck = function (h     ) {
    /* (In the seat) with its crew soldiers and its forces flying it, nobody at the controls is the controls' business: it
       goes where they and the air take it (inseat.ts), not out of the sky by rule */
    if (Sim.rotorSeatModel && Sim.rotorSeatModel.on === true && h.fm && h.fm.owner === h && h.crew.some((c     ) => c.unit != null) && this.rotorControls) { this.rotorControls(h); return; }
    const pilots = h.crew.filter((c     ) => c.role !== 'engineer' && !c.out).length;
    if (!pilots) this.rotorFall(h, 'goes in');
  };
  P.rotorBurn = function (h     , text        ) {
    if (h.fire > 0) return;
    h.fire = .3;say(this, h, text);
    /* (not one already coming down without its engines: a burst that stopped both and then lit a tank turned the
       autorotation back into a powered approach) */
    if (h.state !== 'DOWN' && h.state !== 'GONE' && h.state !== 'LANDED' && h.state !== 'UNLOADING' && h.state !== 'BOARDING' && h.state !== 'FALLING') {
      h.forced = true;this.rotorForceDown(h, 'on fire');
    }
  };
  /* Down: how it comes down sets the speed it meets the ground at. */
  /* The speed it meets what is under it at (m/s), by how it comes down, from a height H (m) at a speed v (m/s). */
  function fallOnto(how        , H        , v        )         {
    if (how === 'falls' || how === 'goes in') return Math.sqrt(19.62 * Math.max(0, H) + 9);                         // nothing holding it up
    if (how === 'autorotates') return H > 120 || v > 25 && H > 8 ? 3.4 : Math.sqrt(19.62 * Math.max(0, H) * .55 + 4); // the H-V diagram's two sides
    if (how === 'runs on') return 2.6;
    return Math.max(4.2, Math.sqrt(19.62 * Math.max(0, H) * .35 + 9));                                           // spinning in
  }
  /* (Eyes out) the falls nobody flies: the share of gravity each pulls with (the rotor gone, or nobody to fly it: all of
     it; spinning in on a rotor that still lifts: the 0.35 fallOnto has always given it), the airframe's drag area falling
     belly first (m^2, EST from a Mi-8's plan, 18 x 2.5 m less what is round), and a mass for a type that gives none (kg) */
  const FALL = { g: { falls: 1, 'goes in': 1, spins: .35 }                          , cda: 20, mass: 11000 };
  const G = 9.81;
  P.rotorFall = function (h     , how        ) {
    if (h.state === 'DOWN' || h.state === 'GONE' || h.state === 'FALLING') return;
    const v = h.speed, H = h.h;
    const vz = fallOnto(how, H, v);
    h.impactV = vz;h.fallHow = how;h.state = 'FALLING';h.fallSpeed = how === 'runs on' ? Math.min(v, 30) : how === 'autorotates' ? Math.min(v, 22) : v * .5;
    /* (Pristan 7.10: where it fell from, for a fall that ends on water) */
    h.fallFrom = H;h.fallV = v;
    h.fallSink = H > 0.4 ? Math.max(2, vz * .6) : 1;
    /* (Eyes out) an aircraft with nothing holding it up falls from the speed it was climbing or sinking at, gaining on
       gravity's pull (the whole of it with the rotor gone or nobody flying it; FALL.spin of it spinning in on a rotor that
       still lifts), not at one speed from the instant it fails: v = v0 + a t, and it meets the ground at the speed the
       fall gave it (from rest, sqrt(2 a H): 31 m/s from 50 m, as before, but 3.2 s on the way, not 2.6) */
    h.fallG = FALL.g[how] ?? null; h.vzFall = h.fallG != null ? Math.min(0, h.vz || 0) : null;
    if (how === 'spins') h.yawRate = 2.4;
    say(this, h, how === 'falls' ? 'It falls.' : how === 'autorotates' ? 'Both engines out: it autorotates down.' : how === 'runs on' ? 'No tail rotor: the pilot flies it on to the ground.' : how === 'spins' ? 'No tail rotor: it spins in.' : 'It goes in.');
    RT.stats.downed++;
  };
  /* Put down at once, wherever it can be (fire). (The V-22, rebuilt 7.261) Already rolling out on its wheels (its approach's
     roll), it stops where it rolls to and everyone gets out. It had been sent on to a spot 80 m ahead as if in the air,
     and lifted again to fly there: the beach's lift (seed 4) lost its pilot to a round on the approach, its commander ran
     it on 30 m short, a round set a tank alight as it rolled out at 4 m/s, and it took off burning and dug its nose in. */
  P.rotorForceDown = function (h     , why        ) {
    if (h.state === 'APPROACH' && h.ap && h.ap.phase === 'ROLL') {
      h.task = 'forced';h.unloadAll = true;h.why = why;h.route = [];
      say(this, h, 'Stopping where it is: ' + why + '.');
      return;
    }
    const spot = this.rotorSpot({ x: h.x + DM.cos(h.angle) * 80, y: h.y + DM.sin(h.angle) * 80 }, h.type, 220) || { x: h.x + DM.cos(h.angle) * 60, y: h.y + DM.sin(h.angle) * 60 };
    h.lz = spot;h.state = 'APPROACH';h.task = 'forced';h.unloadAll = true;h.why = why;h.route = [];
    say(this, h, 'Putting down at once: ' + why + '.');
  };

  /* The ground: men aboard take the impact by its speed; then the survivors get out. Deterministic: each man by his seat. */
  P.rotorGround = function (h     ) {
    /* (Pristan 7.10) in a Pristan battle the crew come out of it as men, and over deep water it is a ditching: it met the
       water, its fall that much shorter than to the bed its height was kept over, and everyone in it starts in the water
       where he sat, not on the nearest dry ground */
    const crews = pristan(this) || DOOR.on === true, wet = pristan(this) ? ditchDepth(this, h) : 0;
    if (wet > 0 && h.fallFrom != null && h.fallG == null) h.impactV = fallOnto(h.fallHow, h.fallFrom - wet, h.fallV);
    const vz = h.impactV, I = RT.impact;
    h.state = 'DOWN';h.h = 0;h.speed = 0;h.downAt = this.time;
    const sev = (k        ) => vz <= I.safe ? 0 : vz <= I.hurt ? (vz - I.safe) / (I.hurt - I.safe) * .7 * k : vz <= I.kill ? .7 + (vz - I.hurt) / (I.kill - I.hurt) * .9 * k : 2;
    const men = h.men.map((id        ) => this.unitById(id)).filter((u     ) => u && !u.dead);
    for (const [i, u] of men.entries()) {
      const k = .75 + ((i * 2654435761 >>> 0) % 1000) / 2000, s = sev(k);
      const p = wet > 0 ? seatPoint(this, h, u.rotorSeat ?? i) : this.standable ? this.standable({ x: h.x + (i % 4 - 1.5) * 2.2, y: h.y + (Math.floor(i / 4) - 2) * 2 }) : { x: h.x, y: h.y };
      this.rotorLetOff(h, u, p);
      if (wet > 0) intoWater(this, u);
      if (s >= 1.9) { if (this.incapacitate) this.incapacitate(u, true, 'killed when the helicopter came down'); }
      else if (s > 0 && this.addWound) {
        this.addWound(u, 'legs', s, 'blast', 0, null);
        if (s > .8) this.addWound(u, 'chest', s * .45, 'blast', 0, null);
      }
    }
    const before = crews ? h.crew.map((c     ) => c.hurt) : null;
    for (const c of h.crew) { if (!c.out) c.hurt += sev(1); if (c.hurt >= 1) c.out = true; }
    if (h.leak > .3 || vz > I.hurt || h.fire > 0) h.fire = Math.max(h.fire, .5);
    if (before) this.rotorCrewOut(h, sev, before, wet);
    if (wet > 0) ditch(this, h, wet);
    say(this, h, 'Down at ' + vz.toFixed(1) + ' m/s' + (wet > 0 ? ', in the water.' : h.fire > 0 ? ', and burning.' : '.'));
    if (this.rotorCrashed) this.rotorCrashed(h);
  };
  P.rotorLetOff = function (h     , u     , p                          ) {
    if (this.letOff) this.letOff(u, h);
    else Object.assign(u, { alive: !u.incapacitated, mounted: false, editorRemoved: false, aboardHost: null });
    u.embarkedUnit = false;u.rotorSeat = null;
    if (u.rotorSeatOf != null) u.rotorSeatOf = null;
    const i = h.seats.indexOf(u.id);
    if (i >= 0) h.seats[i] = null;
    h.men = h.men.filter((id        ) => id !== u.id);
    u.x = p.x;u.y = p.y;u.landedAt = this.time;u.heliborne = true;
    if (CS.menMoved) CS.menMoved();
  };

  /* ---- where it can put down ------------------------------------------------------------------------------------- */

  /* The tallest thing within r of a point (m over the ground), from a coarse grid made once: trees, roofs, poles, parked
     aircraft. What a pilot keeps above, and keeps his rotor clear of. */
  function heights(sim     ) {
    if (sim._rotorGrid && sim._rotorGrid.v === (sim.gridVersion || 0) + ':' + sim.objects.length) return sim._rotorGrid;
    const C = 10, gw = Math.ceil(sim.map.w / C) + 1, gh = Math.ceil(sim.map.h / C) + 1, top = new Float32Array(gw * gh);
    const put = (x0        , y0        , x1        , y1        , z        ) => {
      const i0 = clamp(Math.floor(x0 / C), 0, gw - 1), i1 = clamp(Math.floor(x1 / C), 0, gw - 1), j0 = clamp(Math.floor(y0 / C), 0, gh - 1), j1 = clamp(Math.floor(y1 / C), 0, gh - 1);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (top[j * gw + i] < z) top[j * gw + i] = z;
    };
    for (const o of sim.objects) { if (o.hp <= 0 || o.editorRemoved) continue; const z = (o.z || 0) + (o.h || 0); if (z > 1.3) put(o.x - o.w / 2, o.y - o.d / 2, o.x + o.w / 2, o.y + o.d / 2, z); }
    for (const t of sim.trees || []) if (!t.felled) put(t.x - (t.crownR || 1), t.y - (t.crownR || 1), t.x + (t.crownR || 1), t.y + (t.crownR || 1), t.h || 10);
    sim._rotorGrid = { v: (sim.gridVersion || 0) + ':' + sim.objects.length, C, gw, gh, top };
    return sim._rotorGrid;
  }
  /* (Towers 7.190) and the towers, in the window and beyond it: a mast's top, and each guy's height along its run, that
     no grid of the window's objects holds (towers.ts topNear) */
  P.rotorTopNear = function (x        , y        , r        ) {
    const G = heights(this), i0 = clamp(Math.floor((x - r) / G.C), 0, G.gw - 1), i1 = clamp(Math.floor((x + r) / G.C), 0, G.gw - 1);
    const j0 = clamp(Math.floor((y - r) / G.C), 0, G.gh - 1), j1 = clamp(Math.floor((y + r) / G.C), 0, G.gh - 1);
    let m = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) m = Math.max(m, G.top[j * G.gw + i]);
    const TW = root.CinderTowers;
    if (TW && TW.topNear && this.towers && this.towers.length) m = Math.max(m, TW.topNear(this, x, y, r));
    return m;
  };
  /* A spot near `at` where this type's rotor is clear of everything standing, the ground level, no water: the nearest such
     on rings out to `within`. Null if none. */
  /* The ground's steepest slope at a point (rad), from its heights 2 m either way along and across. */
  function slopeAt(sim     , x        , y        )         {
    if (!sim.heightAt) return 0;
    const gx = (sim.heightAt(x + 2, y) - sim.heightAt(x - 2, y)) / 4, gy = (sim.heightAt(x, y + 2) - sim.heightAt(x, y - 2)) / 4;
    return DM.atan(Math.sqrt(gx * gx + gy * gy));
  }
  const flownOn = ()          => { const F = Sim.rotorFlownModel; return !!F && F.on === true; };
  P.rotorSpot = function (at                          , T      , within        , avoid                             ) {
    const R = sweepOf(T) + RT.lzMargin;
    for (let rr = 0; rr <= within; rr += 6) {
      const n = rr ? Math.max(6, Math.round(rr * TAU / 6)) : 1;
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU, x = at.x + DM.cos(a) * rr, y = at.y + DM.sin(a) * rr;
        if (x < R || y < R || x > this.map.w - R || y > this.map.h - R) continue;
        if (this.waterDepth && this.waterDepth(x, y) > 0) continue;
        if (avoid && avoid.some((p) => Math.hypot(p.x - x, p.y - y) < R * 2)) continue;
        if (!this.rotorClear(x, y, R)) continue;
        /* (Flown in) nor where the ground slopes more than it can sit on: a pilot puts down where his gear will stand,
           and the touchdown rule tips one over a wheel at 14 degrees of roll (rotor-pilot.ts judge). RT.lzSlope, a crew's
           own limit well inside that (EST) */
        if (flownOn() && slopeAt(this, x, y) > RT.lzSlope) continue;
        return { x, y };
      }
    }
    return null;
  };
  /* Nothing taller than a man under the disc: what the coarse grid says, then each thing near it; (Towers 7.190) and no
     mast nor guy over it (a guy runs 40 m and more over the ground it crosses: a disc put down under one meets it) */
  P.rotorClear = function (x        , y        , R        ) {
    if (this.rotorTopNear(x, y, R) > 1.3) {
      for (const o of this.objects) {
        if (o.hp <= 0 || o.editorRemoved) continue;
        if ((o.z || 0) + (o.h || 0) <= 1.3) continue;
        const dx = Math.max(0, Math.abs(o.x - x) - o.w / 2), dy = Math.max(0, Math.abs(o.y - y) - o.d / 2);
        if (dx * dx + dy * dy < R * R) return false;
      }
      for (const t of this.trees || []) if (!t.felled && Math.hypot(t.x - x, t.y - y) < R + (t.crownR || 1)) return false;
      const TW = root.CinderTowers;
      if (TW && TW.topNear && this.towers && this.towers.length && TW.topNear(this, x, y, R) > 1.3) return false;
    }
    for (const w of this.rotors || []) if (w.state === 'DOWN' && Math.hypot(w.x - x, w.y - y) < R + 9) return false;
    return true;
  };

  /* ---- orders -------------------------------------------------------------------------------------------------- */

  /* Fly a route (a list of points, each {x, y, h?}); `then`: 'land' at h.lz, 'hold' at h.hold, 'orbit', 'out'. True when
     it flies it. (Pristan 7.10) Never an aircraft that is down, falling or gone: the route set any of them ENROUTE, and
     a wreck flew again, or one gone came back from beyond the map's edge with whoever had left in it; and an aircraft sent
     to put men down there holds its door guns (holdGuns) until it is fired on or told otherwise. */
  P.rotorFly = function (h     , route       , then        , opts      ) {
    if (pristan(this)) {
      if (!h || h.state === 'DOWN' || h.state === 'GONE' || h.state === 'FALLING') return false;
      if (h.gunsHold == null && h.men.length && opts && (opts.unload || opts.task === 'insert')) holdGuns(this, h, 'putting men down');
    }
    h.route = route.map((p     ) => ({ x: p.x, y: p.y, h: p.h, v: p.v }));
    h.then = then;h.state = 'ENROUTE';h.task = opts && opts.task || then;
    /* (Flown in: a new order is a new approach, with its own go-arounds) */
    h.ap = null;h.apRounds = 0;h.takeoff = null;
    if (opts && opts.lz) h.lz = opts.lz;
    if (opts && opts.hold) h.hold = opts.hold;
    if (opts && opts.orbit) h.orbit = opts.orbit;
    if (opts && opts.unload != null) h.unload = opts.unload;
    return true;
  };

  /* ---- the step -------------------------------------------------------------------------------------------------- */

  const angleTo = (a        , b        ) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };

  /* Steer toward a point at a speed, holding a height over the ground and what stands on it. Returns the distance left. */
  function fly(sim     , h     , to                          , want        , dt        , wantH         , alt         )         {
    /* a break (heat.ts): for its few seconds the aircraft turns toward the missile, which puts the hot back of its engines
       away from the seeker, and goes down to the least height it may fly at; then it takes up where it was going */
    if (h.evade) {
      if (sim.time < h.evade.until) { to = h.evade.at;want = Math.max(want, h.speed);wantH = Math.max(h.type.low * .6, sim.rotorTopNear(h.x, h.y, 20) + RT.clear); }
      else h.evade = null;
    }
    /* (In hot 7.12) an aircraft flown by the forces on it (flight.ts): the same wish, given to its pilot's hands; with the
       model off nothing asks, and the flight below is the flight it always was */
    const PH = RT.physics;
    if (PH && PH.wants(sim, h)) return PH.fly(sim, h, to, want, dt, wantH);
    /* (Flown in 7.107) every other aircraft of parts flown by its forces too, its pilot's hands on them
       (rotor-pilot.ts); with S.rotorFlownModel off, the flight below */
    const PF = RT.flown;
    if (PF && PF.wants(sim, h)) return PF.fly(sim, h, to, want, dt, wantH, alt);
    const T       = h.type, dx = to.x - h.x, dy = to.y - h.y, d = Math.hypot(dx, dy);
    const maxV = (h.power < 1 ? .6 : 1) * T.max;
    want = Math.min(want, maxV);
    /* the turn: its rate falls off with speed (a banked turn at a fixed bank); slow, it pedal-turns */
    const goal = d > .5 ? DM.atan2(dy, dx) : h.angle, err = angleTo(h.angle, goal);
    const rate = h.speed < 12 ? .55 : T.turn * Math.min(1.6, 50 / Math.max(20, h.speed));
    const turn = clamp(err, -rate * dt, rate * dt);
    h.angle += turn + (h.yawRate || 0) * dt;
    h.roll = clamp(turn / dt * h.speed / 9.81, -.6, .6);
    /* along: accelerate or brake, slower in a hard turn */
    const corner = Math.abs(err) > .9 ? .45 : 1, target = want * corner;
    const was = h.speed;
    if (h.speed < target) h.speed = Math.min(target, h.speed + T.acc * dt);
    else h.speed = Math.max(target, h.speed - T.decel * dt);
    h.pitch = clamp(-(h.speed - was) / dt / 9.81 * 1.2 + h.speed * .002, -.35, .3);
    const step = h.speed * dt;
    h.x += DM.cos(h.angle) * step;h.y += DM.sin(h.angle) * step;
    /* height: what is under it and ahead of it, or the height asked for */
    let want_h = wantH != null ? wantH : Math.max(T.low, sim.rotorTopNear(h.x + DM.cos(h.angle) * RT.ahead * .5, h.y + DM.sin(h.angle) * RT.ahead * .5, RT.ahead * .5) + RT.clear);
    if (wantH == null) want_h = Math.max(want_h, sim.rotorTopNear(h.x, h.y, 14) + RT.clear);
    const dz = want_h - h.h, vz = clamp(dz * 1.2, -T.sink, T.climb);
    h.vz = vz;h.h = Math.max(0, h.h + vz * dt);
    return d;
  }

  /* One step along a route: to the next waypoint at the speed it asks for (the last of an approach is flown slower, so
     the aircraft can stop at its spot); reached, or swung past. A pilot who has turned wide of a waypoint takes it as
     passed and flies on to the next, where an aircraft that had to touch it went round and round it at the radius of its
     turn for the rest of the battle (a route with a sharp turn soon after a fast leg). */
  function enrouteStep(sim     , h     , dt        ) {
    const T       = h.type, wp = h.route[0];
    const d = fly(sim, h, wp, wp.v || h.cruise || T.cruise, dt, wp.h);
    const behind = (wp.x - h.x) * DM.cos(h.angle) + (wp.y - h.y) * DM.sin(h.angle) < 0;
    if (d < Math.max(30, h.speed * 1.4) || behind && d < RT.passed) h.route.shift();
  }
  /* One step of the last of it: brake to arrive with nothing left, come down from the flare height, keep the nose on.
     True when it is on the ground. */
  function approachStep(sim     , h     , dt        ) {
    const T       = h.type, lz = h.lz, d = Math.hypot(lz.x - h.x, lz.y - h.y);
    const brake = Math.sqrt(2 * T.decel * .85 * Math.max(0, d - 6)), want = Math.max(RT.creep, Math.min(T.cruise, brake));
    const groundTop = sim.rotorTopNear(h.x, h.y, 16);
    /* over its spot (chosen with the rotor clear) it comes straight down; short of it, it keeps over what is near */
    const wantH = d > 260 ? undefined : d < 22 ? 0 : Math.max(groundTop + (d > 60 ? RT.clear : 2), RT.flareFrom * Math.min(1, d / 260));
    fly(sim, h, lz, d < 4 ? 0 : want, dt, wantH);
    return d < 4 && h.speed < 2.5 && h.h < .6;
  }
  /* How long an aircraft would take from where it is to wheels down at its landing, flying its route as laid: the same
     steps flown on a copy of it, nothing else in the battle touched. For timing landings a few seconds apart.
     (The Mi-8, rebuilt 7.237) A plan's time, its approach flown in as planned and never round again (rotor-pilot.ts
     flightTime's plan): every caller plans by it, the river's raid and a lift their take-offs, a mission its landing to
     an hour (rotorSendTime). */
  P.rotorFlightTime = function (h     , dt         ) {
    /* (Flown in) a copy flown by the same forces and hands */
    if (RT.flown && RT.flown.wants(this, h)) return RT.flown.flightTime(this, h, dt || .1, enrouteStep, RT.dryRun, undefined, true);
    const step = dt || .1, c      = { ...h, route: h.route.map((p     ) => ({ ...p })) };
    for (let t = 0; t < RT.dryRun; t += step) {
      if (c.route.length) { enrouteStep(this, c, step); continue; }
      if (!c.lz) return t;
      if (approachStep(this, c, step)) return t;
    }
    return RT.dryRun;
  };
  /* (Flown in) When an aircraft on its approach will be on its wheels, and when it will be within 22 m of its spot (battle
     time): the flight flown ahead on a copy by the same forces and hands at the battle's step (rotor-pilot.ts flightTime),
     on the step itself unless something in the battle comes between. Null if it cannot say. Read by the cabin's view. */
  P.rotorTouchdownAhead = function (h     ) {
    if (!h || h.state !== 'APPROACH' || !h.lz || !RT.flown || !RT.flown.wants(this, h)) return null;
    const dt = this.stepSeconds || 1 / 60, out      = { desc: null }, t = RT.flown.flightTime(this, h, dt, enrouteStep, RT.dryRun, out);
    return t >= RT.dryRun ? null : { t: this.time + t, desc: out.desc != null ? this.time + out.desc : null };
  };
  P.rotorsStep = function (dt        ) {
    const L = this.rotors;
    if (!L || !L.length) return;
    heights(this);
    const pr = pristan(this);
    for (const h of L) {
      const T       = h.type;
      /* (Every man aboard) whoever is through a door is in */
      if (h.doorUse) doorsDone(this, h);
      /* (One rotor) one sent with a delay sets out when its time comes (rotorSend) */
      if (h.state === 'WAITING' && h.sendAt != null && this.time >= h.sendAt) { h.sendAt = null; this.rotorFly(h, h.sendRoute || [], 'land', h.sendOpts); }
      if (h.state === 'GONE' || h.state === 'WAITING') continue;
      /* (Pristan 7.10) its recent hits kept to the last four seconds, for whoever reads them (recentHits) */
      if (pr && h.recent && h.recent.length) recentHits(this, h, 4);
      /* the rotors turn while it lives; a downed one's run down */
      const spin = spinOf(this, h);
      h.rotorPhase = (h.rotorPhase + T.rpm / 60 * TAU * dt * spin) % TAU;
      if (T.tail && !(h.parts.tailRotor && h.parts.tailRotor.lost)) h.tailPhase = (h.tailPhase + T.tail.rpm / 60 * TAU * dt * spin) % TAU;
      if (h.fire > 0) h.fire = Math.min(1, h.fire + dt * .02);
      /* a gearbox run dry seizes, wherever the aircraft is */
      if (h.seizeAt != null && this.time >= h.seizeAt && h.state !== 'DOWN' && h.state !== 'FALLING') {
        h.seizeAt = null;
        /* on the ground it will not fly again: whoever is aboard gets out of it */
        if (h.h > .5) this.rotorFall(h, 'falls');else { say(this, h, 'The gearbox has seized: it will not fly again.');h.impactV = 0;this.rotorGround(h); }
      }
      if (h.leak > 0 && h.state !== 'DOWN') h.leak = Math.min(1, h.leak + dt * .002);
      /* (In the seat) nobody at its controls: flown by nobody, it goes where its speed, its power and the air take it */
      /* (Touchdown) A state that hands it on to the next without flying it (its route run out, a go-around called, its
         take-off done) has the next state's step flown in the same battle step, so its speed and its place carry on: the
         step its route ran out it had stood still in the air, where it was, with the speed it had, and gone on from there
         the step after (its riders felt it stop dead and start again, 250 g twice). Twice at most: a hand-over to a state
         that hands it on again is flown there. */
      if (!(h.handsOff && this.rotorUnflown && this.rotorUnflown(h, dt))) for (let pass = 0, again = true; again && pass < 3; pass++) { again = false; switch (h.state) {
        case 'ENROUTE': {
          if (!h.route[0]) { this.rotorArrive(h); again = true; break; }
          enrouteStep(this, h, dt);
          break;
        }
        case 'APPROACH': {
          /* (Flown in) flown down by its pilot: 'down' on its wheels and stopped, 'round' on a go-around's route, 'crash'
             already on the ground as a wreck (rotorGround) */
          const PF = RT.flown, flown = !!PF && PF.wants(this, h), r = flown ? PF.land(this, h, dt) : approachStep(this, h, dt) ? 'down' : 'flying';
          if (r === 'down') {
            if (!flown) { h.h = 0;h.speed = 0; }
            h.state = 'LANDED';h.landedAt = this.time;
            say(this, h, h.task === 'forced' ? 'Down: forced landing.' : 'Wheels down.');
            if (this.rotorLanded) this.rotorLanded(h);
          }
          /* (Touchdown) a go-around is called before the step is flown: its route's first step is this one */
          if (r === 'round') again = true;
          break;
        }
        case 'LANDED': case 'UNLOADING': case 'BOARDING': {
          if (RT.flown && RT.flown.wants(this, h)) RT.flown.sit(this, h, dt);
          else { h.speed = 0;h.h = 0;h.pitch *= .9;h.roll *= .9; }
          if (h.state === 'LANDED' && (h.unload || h.unloadAll) && h.men.length) { h.state = 'UNLOADING';h.unloadNext = {}; }
          if (h.state === 'UNLOADING') this.rotorUnloadStep(h);
          if (h.state === 'LANDED' && h.task === 'forced' && !h.men.length) { /* stays: a forced landing is where it stays */ }
          break;
        }
        /* (the airbase 7.23) cold on its pad; its rotor run up; its rotor run down */
        case 'PARKED': { if (RT.flown && RT.flown.wants(this, h)) RT.flown.sit(this, h, dt); else { h.speed = 0;h.h = 0;h.pitch *= .9;h.roll *= .9; } break; }
        case 'STARTING': {
          if (RT.flown && RT.flown.wants(this, h)) RT.flown.sit(this, h, dt); else { h.speed = 0;h.h = 0; }
          h.spin = Math.min(1, (h.spin || 0) + dt / RT.startS);
          if (h.spin >= 1) { h.state = 'LANDED';h.landedAt = this.time;say(this, h, 'Rotor at speed.');if (this.rotorStarted) this.rotorStarted(h); }
          break;
        }
        case 'STOPPING': {
          if (RT.flown && RT.flown.wants(this, h)) RT.flown.sit(this, h, dt); else { h.speed = 0;h.h = 0;h.pitch *= .9;h.roll *= .9; }
          h.spin = Math.max(0, (h.spin ?? 1) - dt / RT.stopS);
          if (h.spin <= 0) { h.state = 'PARKED';say(this, h, 'Shut down.');if (this.rotorStopped) this.rotorStopped(h); }
          break;
        }
        case 'LIFTING': {
          /* (Flown in) the take-off by hand: up into the hover, a check, turned onto the way out, away */
          /* (Touchdown: its take-off is done before the step is flown, so its way out's first step is this one) */
          if (RT.flown && RT.flown.wants(this, h)) { if (RT.flown.lift(this, h, dt)) { h.state = 'ENROUTE'; again = true; } break; }
          /* up, turning in the hover onto the way out before it moves off: one that landed nose-in beside the mall flew
             on toward it while it climbed, and only then turned round, over the doors */
          h.h = Math.min(T.low, h.h + T.climb * .7 * dt);
          const wp = h.route && h.route[0], err = wp ? angleTo(h.angle, DM.atan2(wp.y - h.y, wp.x - h.x)) : 0;
          if (Math.abs(err) > RT.liftTurn) { h.angle += clamp(err, -.55 * dt, .55 * dt);h.speed = Math.max(0, h.speed - 2 * dt); }
          else h.speed = Math.min(12, h.speed + 2 * dt);
          h.x += DM.cos(h.angle) * h.speed * dt;h.y += DM.sin(h.angle) * h.speed * dt;
          if (h.h >= T.low - .5 && Math.abs(err) <= RT.liftTurn) { h.state = 'ENROUTE'; }
          break;
        }
        case 'ORBIT': {
          const O = h.orbit;
          if (!O) { h.state = 'HOLDING';again = true;break; }
          /* a gunship's orbit is a stand-off it runs in from; a transport's (the rescue's high bird, Three trades 7.6) is
             a circle its door guns work from */
          if (this.rotorGunship && T.role === 'gunship') this.rotorGunship(h, dt);
          if (h.state !== 'ORBIT') break;
          const a = DM.atan2(h.y - O.y, h.x - O.x) + (O.dir || 1) * .35, p = { x: O.x + DM.cos(a) * O.r, y: O.y + DM.sin(a) * O.r };
          fly(this, h, p, O.speed || 38, dt, O.h);
          break;
        }
        case 'ATTACK': {
          if (this.rotorGunship) this.rotorGunship(h, dt);
          break;
        }
        case 'HOLDING': {
          /* a slow circle round its holding point, low, out of the fight */
          const O = h.hold;
          if (!O) { fly(this, h, h, 0, dt);break; }
          const a = DM.atan2(h.y - O.y, h.x - O.x) + .5, p = { x: O.x + DM.cos(a) * (O.r || 220), y: O.y + DM.sin(a) * (O.r || 220) };
          /* (Flown in) a crew holding flies one altitude over the highest of the ground and what stands on it round its
             circle, not every clearing and tree line under it; with the model off, the height over what is under it */
          if (RT.flown && RT.flown.wants(this, h)) fly(this, h, p, 24, dt, undefined, holdZ(this, h, O));
          else fly(this, h, p, 24, dt);
          break;
        }
        case 'FALLING': {
          /* (The rotor's own speed 7.204) flown down on its forces: its crew's drill, or nobody's hands */
          if (h.fallFlown && this.rotorFlyDown && this.rotorFlyDown(h, dt)) break;
          if (h.fallG != null) {
            /* gravity's share, and the air's drag on the falling airframe (its CdA, so a long fall has a top speed) */
            const FR = root.CinderFlight && root.CinderFlight.ROTOR && root.CinderFlight.ROTOR[h.kind], k = .5 * 1.225 * FALL.cda / (FR && FR.mass || FALL.mass);
            h.vzFall += (-G * h.fallG + k * h.vzFall * h.vzFall) * dt;
            h.h = Math.max(0, h.h + h.vzFall * dt); h.impactV = -h.vzFall;
          } else h.h = Math.max(0, h.h - Math.max(h.fallSink, 1) * dt);
          h.speed = Math.max(0, h.speed - 3 * dt);
          h.x += DM.cos(h.angle) * Math.min(h.speed, h.fallSpeed) * dt;h.y += DM.sin(h.angle) * Math.min(h.speed, h.fallSpeed) * dt;
          h.angle += (h.yawRate || 0) * dt;h.roll = clamp(h.roll + (h.fallHow === 'falls' ? .4 : .05) * dt, -1.2, 1.2);
          /* (Pristan 7.10: over deep water it meets the water, not the bed under it) */
          if (h.h <= 0 || waterImpact(this, h)) this.rotorGround(h);
          break;
        }
        case 'DOWN': {
          /* (a ditched one turns over as it sinks: its roll is the water's, Pristan 7.10) */
          if (!h.sink) h.roll *= .98;
          if (h.fire > 0 && this.rotorWreckFire) this.rotorWreckFire(h);
          break;
        }
        case 'HOVER': {
          /* (Pristan 7.10) held over a point, for a rope, a hoist or a look */
          hoverStep(this, h, dt);
          /* (Go round 7.123) a go-around is called before the step is flown: its route's first step is this one */
          if (h.state === 'ENROUTE' && GR.on) again = true;
          break;
        }
      } }
      /* the men aboard go where it goes */
      if (h.men.length && h.state !== 'DOWN') for (const id of h.men) { const u = this.unitById(id); if (u) { u.x = clamp(h.x, 1, this.map.w - 1);u.y = clamp(h.y, 1, this.map.h - 1); } }
      /* off the map on the way out: gone, with whoever is aboard */
      if (h.state === 'ENROUTE' && h.then === 'out' && (h.x < -150 || h.y < -150 || h.x > this.map.w + 150 || h.y > this.map.h + 150)) {
        h.state = 'GONE';say(this, h, 'Out, with ' + h.men.length + ' aboard.');
        if (this.rotorOut) this.rotorOut(h);
      }
      /* the door gun */
      if (T.role === 'transport' && live(h)) this.rotorDoorGun(h, dt);
    }
    this.rotorGroundFire(dt);
  };

  /* (Flown in) The altitude a hold is flown at (over the datum): its type's least height over the highest of the ground
     and what stands on it at sixteen points round the circle, worked out once a hold (and again for a new one). */
  function holdZ(sim     , h     , O     )         {
    if (O._z != null && O._zx === O.x && O._zy === O.y && O._zr === (O.r || 220)) return O._z;
    const r = O.r || 220, T       = h.type;
    let z = -1e9;
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * TAU, x = O.x + DM.cos(a) * r, y = O.y + DM.sin(a) * r;
      z = Math.max(z, groundAt(sim, x, y) + Math.max(T.low, sim.rotorTopNear(x, y, 40) + RT.clear));
    }
    O._z = z; O._zx = O.x; O._zy = O.y; O._zr = r;
    return z;
  }
  /* At the end of its route. */
  P.rotorArrive = function (h     ) {
    if (h.then === 'land' && h.lz) { h.state = 'APPROACH'; }
    else if (h.then === 'hold') { h.state = 'HOLDING'; }
    else if (h.then === 'orbit') { h.state = 'ORBIT'; }
    /* (Go round 7.123) back from a go-around to the hover it went round from, approached afresh */
    else if (h.then === 'hover' && h.hover) { h.state = 'HOVER'; h.hover.near = null; h.hover.held = null; }
    else if (h.then === 'out') { h.route = [{ x: h.x + DM.cos(h.angle) * 400, y: h.y + DM.sin(h.angle) * 400 }]; }
    else h.state = 'HOLDING';
  };

  /* (In and out) The man who goes out at door D next, of those aboard (`men`): in a cabin whose men go out by the nearer
     door (the H-60's), the one whose seat is nearest it (its distance from the door's place inside, D.at; the lower seat
     on a tie); else the first door the first man aboard and the other the last, as before (the Mi-8's door and clamshell,
     its men seated from the front). Read by cabin.ts's plan of the going out, so the drawn order is the battle's. */
  function nextOut(h     , D     , men          ) {
    const C = RT.cabins ? RT.cabins[h.kind] : null;
    if (!C || C.exits !== 'nearest' || !D.at) return D.key === 'door' ? men[0] : men[men.length - 1];
    let best = men[0], bd = Infinity, bi = Infinity;
    for (const id of men) {
      const i = h.seats.indexOf(id);
      if (i < 0) continue;
      const s = seatAt(i, h.kind), d = Math.hypot(s[0] - D.at[0], s[1] - D.at[1]);
      if (d < bd - 1e-9 || Math.abs(d - bd) <= 1e-9 && i < bi) { bd = d; bi = i; best = id; }
    }
    return best;
  }
  RT.nextOut = nextOut;
  /* Men out of the doors, one at a time at each, and away from the aircraft a few metres; then it goes. */
  P.rotorUnloadStep = function (h     ) {
    const T       = h.type;
    for (const D of T.doors) {
      if (!h.men.length) break;
      if (this.time < (h.unloadNext[D.key] || 0)) continue;
      /* (Mount up 7.150) out by a door its crew chief has run back, each man down off its floor in his own time */
      if (this.wayRotorDoorOpen && !this.wayRotorDoorOpen(h, D.key)) continue;
      const id = nextOut(h, D, h.men), u = this.unitById(id);
      const Cn = RT.cabins ? RT.cabins[h.kind] : null;
      h.unloadNext[D.key] = this.time + (u && this.wayClimbTime && Cn && Cn.exits === 'nearest' ? this.wayClimbTime(u, h, 'out') + 0.25 : D.every);
      if (!u) { h.men = h.men.filter((x        ) => x !== id);continue; }
      const gz = this.rotorBase(h), out = toWorld(h, gz, [D.out[0], D.out[1], 0]);
      const p = this.standable ? this.standable({ x: out.x, y: out.y }) : out;
      this.rotorLetOff(h, u, p);
      if (u.alive) {
        u.posture = 'crouch';u.path = [];u.goal = null;u.reactionUntil = this.time + .6;
        u.intent = 'Out of the helicopter: clear of the rotor';
        /* clear of the disc, away from the door, then whatever his section is doing. (The remodel 7.237) Out of a side door,
           away on that door's own side (a port door's men had been sent to either side at random, half of them round the
           aircraft); out of a clamshell or a ramp, back and to either side, as before */
        const ds = Math.sign(D.out[1]), away = toWorld(h, gz, [ds ? D.out[0] + 2 : D.out[0] - 6, ds ? ds * 12 : (u.id % 2 ? 9 : -9), 0]);
        const g = this.standable ? this.standable(away) : away;
        u.goal = g;u.path = this.pathTo ? this.pathTo(u, g) : [];u.paceOrder = 'sprint';u.commitUntil = this.time + 3;
        if (this.rotorManOut) this.rotorManOut(h, u);
      }
    }
    if (!h.men.length) {
      h.state = 'LANDED';h.unload = false;h.unloadAll = false;
      say(this, h, 'Empty.');
      if (this.rotorEmpty) this.rotorEmpty(h);
    }
  };
  /* Lift and fly a route out (or to a hold). */
  P.rotorLift = function (h     , route       , then        , opts      ) {
    if (h.state === 'DOWN' || h.state === 'GONE' || h.state === 'FALLING') return;
    /* (The V-22, rebuilt 7.261) a forced landing is where it stays (rotorsStep, LANDED): put down for a fire, a gearbox losing its
       oil or a drive shot through, it is not lifted again by whoever sends it on. The beach's lift, set alight as it rolled
       out and stopped where it was, had been sent out again burning by the landing's own order once its men were out, as
       every mode's order sent any aircraft empty on the ground */
    if (h.task === 'forced' && (h.state === 'LANDED' || h.state === 'UNLOADING' || h.state === 'BOARDING')) return;
    h.route = route.map((p     ) => ({ x: p.x, y: p.y, h: p.h, v: p.v }));
    h.then = then;h.task = opts && opts.task || then;
    if (opts && opts.hold) h.hold = opts.hold;
    if (opts && opts.lz) h.lz = opts.lz;
    h.ap = null;h.apRounds = 0;h.takeoff = null;
    h.state = 'LIFTING';
    say(this, h, then === 'out' ? 'Lifting, on the way out.' : 'Lifting.');
  };

  /* ---- the way in (Every man aboard) ------------------------------------------------------------------------------ */

  /* Each door's man whose time in it is up is aboard, whether or not his mission asks after him again, and the door is
     free for the next. */
  function doorsDone(sim     , h     ) {
    const U = h.doorUse;
    if (!U) return;
    for (const k in U) {
      const o = U[k];
      if (!o || sim.time < o.until) continue;
      const p = sim.unitById(o.id);
      if (p && p.loadingInto === h) {
        p.loadingInto = null; p.loadingUntil = null;
        if (!p.dead || p.draggedBy == null) { sim.rotorBoard(h, p, p.doorIn ? p.doorIn.key : undefined); if (p.doorIn) p.doorIn.at = sim.time; }
      }
      U[k] = null;
    }
  }
  /* (Solid on the ground 7.229) AN AIRCRAFT ON THE GROUND STANDS IN A MAN'S WAY, as a vehicle's hull does (operations.js
     blockedByVehicle, which every step a man takes and both route searches ask). Until now nothing of a helicopter stood
     in the way of a man on foot: men let off at its door walked on through its cabin, and one crouched under its belly
     (the gallery's hull clip, The remodel 7.224). Its body is its parts as the battle has them (the boxes its rounds
     strike), each one that reaches below a man's head where it stands, hovers or lies (1.8 m over the ground under it, the
     battle's own rule: a lintel over a window does not stop him), a box in its own frame turned with its heading, grown
     by his breadth. A tilt-rotor's swinging parts are its nacelles, high on its wing: left out. A vehicle's route is its
     own matter (operations.js: it meets only the hulls it is planning round), as before. Off (Sim.rotorSolidModel.on
     false): men walk through aircraft, as before. */
  const SOLID = Sim.rotorSolidModel || (Sim.rotorSolidModel = {});
  if (SOLID.on === undefined) SOLID.on = true;
  if (SOLID.head === undefined) SOLID.head = 1.8;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('rotorSolidModel')) L.push('rotorSolidModel');
  }
  /* a type's body: its parts' boxes [x0, x1, y0, y1, z0, z1], and the reach of its farthest corner from its middle */
  const BODY = new Map                                           ();
  function bodyOf(T     ) {
    let B = BODY.get(T);
    if (!B) {
      const parts = (T.parts || []).filter((p     ) => !p.swing).map((p     ) => [p.x[0], p.x[1], p.y[0], p.y[1], p.z[0], p.z[1]]);
      let reach = 0;
      for (const p of parts) reach = Math.max(reach, Math.hypot(Math.max(Math.abs(p[0]), Math.abs(p[1])), Math.max(Math.abs(p[2]), Math.abs(p[3]))));
      B = { parts, reach };
      BODY.set(T, B);
    }
    return B;
  }
  /* (Solid on the ground 7.229) AND NOBODY WALKS INTO ITS TAIL ROTOR: while it turns, the ground under its disc and a pace round
     it (SOLID.tailPace, 1 m, EST) is no way for a man on foot, as the drill teaches every man who goes near one (in and out
     at the sides and round the nose, in the pilot's sight; never round the tail). An H-60's disc sweeps down to 2.0 m over
     the ground, a Mi-8's to 2.15: a hand's breadth over a standing man's helmet, under his raised rifle, lower still where
     the ground rises. Its ground in the aircraft's frame: along it the disc's breadth and on behind the tail (SOLID.behind,
     12 m, EST), across it the disc's lean (its cant) and its hub's place: a man does not pass behind it at all, he goes
     round its nose (with a pace's margin only, he walked round 2.7 m behind the tail rotor's hub). Only a disc whose foot
     comes within 3 m of the ground (EST: a man's reach with his rifle up and a margin); a stopped rotor, or one shot away,
     cuts nobody. */
  if (SOLID.tailPace === undefined) SOLID.tailPace = 1;
  if (SOLID.behind === undefined) SOLID.behind = 12;
  /* a type's tail rotor's ground: [x0, x1, y0, y1] in its frame, the foot of its disc over its datum, its reach */
  const TAILG = new Map                                                            ();
  function tailGround(T     ) {
    if (TAILG.has(T)) return TAILG.get(T) ;
    const t = T.tail;
    let g                                                        = null;
    if (t) {
      const c = t.cant || 0, m = SOLID.tailPace, lean = t.r * Math.sin(c);
      const box = [t.x - t.r - m - SOLID.behind, t.x + t.r + m, t.y - lean - m, t.y + lean + m];
      g = { box, foot: t.z - t.r * Math.cos(c), reach: Math.hypot(Math.max(Math.abs(box[0]), Math.abs(box[1])), Math.max(Math.abs(box[2]), Math.abs(box[3]))) };
    }
    TAILG.set(T, g);
    return g;
  }
  /* whether a man of breadth r at (x, y) would stand in an aircraft's body, or under its turning tail rotor */
  function inBody(sim     , x        , y        , r        )          {
    const H = sim.rotors;
    if (!H || !H.length) return false;
    for (let i = 0; i < H.length; i++) {
      const h = H[i];
      if (h.state === 'GONE' || !h.type) continue;
      const lo = h.h || 0, B = bodyOf(h.type), tg = tailGround(h.type);
      const cuts = !!tg && lo + tg.foot < 3 && !(h.parts && h.parts.tailRotor && h.parts.tailRotor.lost) && spinOf(sim, h) > .05;
      if (!(lo < SOLID.head) && !cuts) continue;
      const R = Math.max(B.reach, cuts ? tg .reach : 0) + r, dx = x - h.x, dy = y - h.y;
      if (dx > R || dx < -R || dy > R || dy < -R) continue;
      const a = h.angle || 0, c = DM.cos(a), s = DM.sin(a), ax = dx * c + dy * s, ay = -dx * s + dy * c;
      if (lo < SOLID.head) for (const p of B.parts) {
        if (lo + p[4] >= SOLID.head || lo + p[5] <= 0) continue;
        if (ax > p[0] - r && ax < p[1] + r && ay > p[2] - r && ay < p[3] + r) return true;
      }
      if (cuts) { const q = tg .box; if (ax > q[0] - r && ax < q[1] + r && ay > q[2] - r && ay < q[3] + r) return true; }
    }
    return false;
  }
  RT.inBody = inBody;
  /* The same body as boxes for a route-finder to go round: each part inBody would stop a man at, and the tail rotor's
     ground while it cuts, as [middle x, middle y, heading, half-length, half-breadth] in the battle's frame. Taken from
     the same parts and the same rules as inBody, so a way found clear of these is a way the man's own steps allow: the
     airbase's walkers were routed by a box of their own (7.23), the stabilator stood outside it (7.229), and a crewman
     sent under the tail stood against it all day. */
  RT.bodyBoxes = function (sim     , h     )             {
    const out             = [];
    if (SOLID.on !== true || !h || h.state === 'GONE' || !h.type) return out;
    const lo = h.h || 0, B = bodyOf(h.type), tg = tailGround(h.type), a = h.angle || 0, c = DM.cos(a), s = DM.sin(a);
    const cuts = !!tg && lo + tg.foot < 3 && !(h.parts && h.parts.tailRotor && h.parts.tailRotor.lost) && spinOf(sim, h) > .05;
    const box = (x0        , x1        , y0        , y1        ) => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      out.push([h.x + mx * c - my * s, h.y + mx * s + my * c, a, (x1 - x0) / 2, (y1 - y0) / 2]);
    };
    if (lo < SOLID.head) for (const p of B.parts) if (!(lo + p[4] >= SOLID.head || lo + p[5] <= 0)) box(p[0], p[1], p[2], p[3]);
    if (cuts) { const q = tg .box; box(q[0], q[1], q[2], q[3]); }
    return out;
  };
  {
    const vb = P.blockedByVehicle;
    if (vb) {
      const solid      = function (           x        , y        , r        , vehicle     ) {
        return vb.call(this, x, y, r, vehicle) || (!vehicle && SOLID.on === true && inBody(this, x, y, r));
      };
      /* where its hulls could block at all (Engine 6.0, THE CONTRACT): a square round each aircraft low enough */
      solid.boxes = function (           r        , vehicle     , out     ) {
        if (!vb.boxes || !vb.boxes.call(this, r, vehicle, out)) return false;
        if (!vehicle && SOLID.on === true) for (const h of this.rotors || []) {
          if (h.state === 'GONE' || !h.type) continue;
          const tg = tailGround(h.type), R = Math.max(bodyOf(h.type).reach, tg ? tg.reach : 0) + r;
          out.push(h.x, h.y, R, R);
        }
        return true;
      };
      P.blockedByVehicle = solid;
    }
  }
  /* The nearer of its doors to a man: where he stands to climb in (its out point, in the battle's frame), and its key. */
  P.rotorDoorFor = function (h     , u     ) {
    let best      = null;
    for (const D of h.type.doors) {
      const c = climbOf(h, D), p = this.rotorToWorld(h, [c[0], c[1], 0]), d = Math.hypot(u.x - p.x, u.y - p.y);
      if (!best || d < best.d) best = { key: D.key, x: p.x, y: p.y, d };
    }
    return best;
  };
  /* A man into an aircraft the way men get into one. To the nearer of its doors on his own feet (a man who is carried is
     brought there by whoever has him), clear of a door another is climbing through, up through it in his own time
     (boarding.js: an aircraft's door, 1.1-1.7 s, slower hurt or tired; a casualty lifted in by the men with him, 4-6.5 s),
     and only then aboard (rotorBoard). Until 7.107 a mission put a man aboard the step he came within a few metres of it
     (and the Pristan rescue's men from 40 m off). Called by a mission each step for each man it is putting aboard:
     'aboard', 'climbing', 'waiting' (his door in use), 'going' (on his way to it) or 'no' (it cannot take him: full,
     not on the ground). `opts.pace`: how he goes to it (a sprint by default); `opts.go` false: he is not sent until he
     is within 8 m (the mission moves him itself). A casualty (not on his feet) is lifted in once he is brought within
     4 m of the door. */
  /* Where a mission sends its men to get in: the aircraft's own main door (its type's first, where a man stands to climb
     in), not a point of the mission's own. Each mission had one for one type (the Mi-8's door 3.8 m aft and 3.2 m out, the
     H-60's 1 m aft and 3.1 to 3.3 m out), and a man sent to the other type's stood nearly three metres from its door.
     Off: the mission's own point, as before. */
  P.rotorDoorPoint = function (h     , own          ) {
    const D = DOOR.on === true && h.type.doors && h.type.doors[0];
    if (!D) return this.rotorToWorld(h, own);
    const c = climbOf(h, D);
    return this.rotorToWorld(h, [c[0], c[1], 0]);
  };
  P.rotorBoardAtDoor = function (h     , u     , opts      ) {
    const o = opts || {};
    if (!h || !u || u.dead && u.draggedBy == null && u.carriedBy == null) return 'no';
    if (u.aboardHost === h) return 'aboard';
    /* (off: aboard where he is, as before) */
    if (DOOR.on !== true) {
      if (u.draggedBy != null) { const d = this.unitById(u.draggedBy); if (d) d.dragging = null; u.draggedBy = null; }
      return h.seats.some((s     ) => s == null) && this.rotorBoard(h, u) ? 'aboard' : 'no';
    }
    const casualty = !u.alive;
    if (u.loadingInto === h && u.loadingUntil != null) {
      if (this.time < u.loadingUntil) return 'climbing';
      u.loadingInto = null; u.loadingUntil = null;
      if (!this.rotorBoard(h, u, u.doorIn ? u.doorIn.key : undefined)) return 'no';
      if (u.doorIn) u.doorIn.at = this.time;
      return 'aboard';
    }
    if (h.state !== 'LANDED' && h.state !== 'BOARDING' && h.state !== 'UNLOADING' || !h.seats.some((s     ) => s == null)) return 'no';
    const D = this.rotorDoorFor(h, u);
    if (D.d > (casualty ? 4 : 1.5)) {
      /* (the last few metres are his own whoever sent him: a mission's own door point may be a pace or two off the door) */
      if (!casualty && (o.go !== false || D.d < 8) && this.time >= (u.toDoorAt || 0)) {
        u.toDoorAt = this.time + 1.5;
        const g = this.standable ? this.standable({ x: D.x, y: D.y }) : { x: D.x, y: D.y };
        /* (a man walked by hand, as a rescue walks its own, is given the way itself) */
        if (this.assignTactical && !u.manual) this.assignTactical(u, g, 'To the aircraft: in at the door');
        else { u.goal = g; u.path = this.pathTo ? this.pathTo(u, g) : []; u.intent = 'To the aircraft: in at the door'; }
        u.paceOrder = o.pace || 'sprint'; u.commitUntil = this.time + 2;
      }
      return 'going';
    }
    const U = h.doorUse || (h.doorUse = {});
    doorsDone(this, h);
    if (U[D.key]) return 'waiting';
    /* (an aircraft's door by boarding.js's kind; his own state makes it slower) */
    /* (Mount up 7.150) up onto its floor in his body's own time (doorway.ts), its door run back first */
    if (this.wayRotorDoorOpen && !this.wayRotorDoorOpen(h, D.key)) return 'waiting';
    const t = !casualty && this.wayClimbTime ? this.wayClimbTime(u, h, 'in') : this.boardingTime ? this.boardingTime({ aircraftHost: true }, 'in', u, casualty ? 'casualty' : null) : casualty ? 5 : 1.4;
    U[D.key] = { until: this.time + t, id: u.id }; u.loadingInto = h; u.loadingUntil = this.time + t;
    /* (In and out) by which door, from when; and, once aboard, when (at): the drawing climbs him in through it and walks him
       to his seat */
    u.doorIn = { key: D.key, from: this.time, at: null };
    if (u.draggedBy != null) { const d = this.unitById(u.draggedBy); if (d) d.dragging = null; u.draggedBy = null; }
    u.path = []; u.goal = null; u.x = D.x; u.y = D.y;
    u.intent = casualty ? 'Being lifted in at the door' : 'Climbing in at the door';
    if (CS.menMoved) CS.menMoved();
    return 'climbing';
  };

  /* ---- an aircraft sent for a mission (One rotor) ------------------------------------------------------------------- */

  /* Each side's transport of parts, by its faction (as side-gunships.js picks its gunship): the H-60 the rescue squadrons and
     the special operations aviators fly, the Mi-8 the Federation's. */
  RT.transport = { coalition: 'h60', federation: 'mi8', legion: 'h60', baseline: 'h60' }                          ;
  P.rotorTransportFor = function (team        ) {
    const key = this.factionKey ? this.factionKey(team) : 'baseline';
    return RT.transport[key] || 'h60';
  };
  /* An aircraft of parts sent in for a mission (the outbreak's lifts, the casualty helicopter, the beach's lifts, the
     recovery aircraft): its side's transport (or `kind`), from beyond the map's edge nearest its spot (or `from`), at its
     type's low height and cruising speed, at least a kilometre out, to land on a spot clear for its rotor near `at`
     (rotorSpot within `within`, 60 m; else `at` itself), in along a line from 400 m out. `men`: soldiers boarded before it sets out; `unload`: they get out
     when it is down; `delay` (s): it waits off the map that long before it sets out; `task`, `callsign`, `skill`. The
     mission reads the aircraft's own state from then on (rotors.ts and rotor-pilot.ts fly it). */
  function sendPlan(sim     , team        , at                          , o     ) {
    const kind = o.kind || sim.rotorTransportFor(team), T       = TYPES[kind];
    if (!T) return null;
    /* (nowhere near enough that its gear will stand on: further out, before the point it was given whatever the ground) */
    const lz = sim.rotorSpot(at, T, o.within ?? 60) || sim.rotorSpot(at, T, 200) || { x: at.x, y: at.y };
    /* (from at least 1 km out along the line in: room to fly the last of it slowing for the spot, sqrt(2 a d), not to arrive
       at it at its cruising speed and have to go round) */
    let from = o.from || { x: lz.x < sim.map.w / 2 ? -300 : sim.map.w + 300, y: lz.y };
    const d0 = Math.hypot(lz.x - from.x, lz.y - from.y) || 1, ux = (lz.x - from.x) / d0, uy = (lz.y - from.y) / d0;
    if (!o.from && d0 < 1000) from = { x: lz.x - ux * 1000, y: lz.y - uy * 1000 };
    const d = Math.hypot(lz.x - from.x, lz.y - from.y);
    const route = d > 450 ? [{ x: lz.x - ux * 400, y: lz.y - uy * 400 }] : [];
    /* (The conversion 7.196) a tilt-rotor sent in nearer than it takes to slow from its cruise comes in already slowing,
       at the speed its crew would have there (and its nacelles where they fly them at it: flight.ts) */
    const run = runIn(T), speed = run > 0 && d < run ? Math.min(T.cruise, stopAt(T, d)) : T.cruise;
    const spec = { x: from.x, y: from.y, h: T.low, angle: DM.atan2(uy, ux), speed, state: 'WAITING', callsign: o.callsign, skill: o.skill };
    return { kind, T, lz, route, spec, fly: { lz, task: o.task || 'insert', unload: !!o.unload } };
  }
  /* (The conversion 7.196) How far out a tilt-rotor's crew must be to come down from their cruise to the spot, slowing as
     hard as its corridor lets them at each speed and as a tactical landing plans (rotor-pilot.ts decelOf: 0.2 g for its
     usual pilot): some 5 km from 120 m/s, where a helicopter's 50 m/s takes 1. 0 for a helicopter (its missions keep
     their own kilometre). And the speed it may have d (m) out. */
  const DECEL_IN = 9.81 * .2 * (.85 + .15 * .75);
  function runIn(T      )         {
    const FL = root.CinderFlight, S = FL && FL.ROTOR ? FL.ROTOR[Object.keys(TYPES).find((k) => TYPES[k] === T)          ] : null;
    const C = S && T.nacelle && FL.corridorOf ? FL.corridorOf(S, T) : null;
    if (!C) return 0;
    let lo = 0, hi = 20000;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (FL.stopSpeed(C, mid, DECEL_IN) < T.cruise) lo = mid; else hi = mid; }
    return hi;
  }
  function stopAt(T      , d        )         {
    const FL = root.CinderFlight, S = FL.ROTOR[Object.keys(TYPES).find((k) => TYPES[k] === T)          ];
    return FL.stopSpeed(FL.corridorOf(S, T), d, DECEL_IN);
  }
  P.rotorRunIn = function (kind        ) { return TYPES[kind] ? runIn(TYPES[kind]) : 0; };
  P.rotorSend = function (team        , at                          , opts      ) {
    const o = opts || {}, S = sendPlan(this, team, at, o);
    if (!S) return null;
    const h = this.rotorMake(S.kind, team, S.spec);
    for (const u of o.men || []) this.rotorBoard(h, u);
    /* (its landing known from the moment it is sent, waiting or not) */
    h.lz = S.lz; h.then = 'land'; h.task = S.fly.task;
    if (o.delay > 0) { h.sendAt = this.time + o.delay; h.sendRoute = S.route; h.sendOpts = S.fly; }
    else this.rotorFly(h, S.route, 'land', S.fly);
    return h;
  };
  /* How long the aircraft rotorSend would send would take to be on its wheels (s): the same aircraft, made but not the
     battle's, flown ahead on its own (rotorFlightTime). For a mission that times a landing to an hour. */
  P.rotorSendTime = function (team        , at                          , opts      ) {
    const o = opts || {}, S = sendPlan(this, team, at, o);
    if (!S) return 0;
    const h = makeAircraft(S.kind, S.T, team, S.spec, (this.rotors || []).length + 1);
    Object.assign(h, { route: S.route.map((p     ) => ({ ...p })), then: 'land', lz: S.lz, task: S.fly.task, state: 'ENROUTE' });
    return this.rotorFlightTime(h, .1);
  };

  /* ---- sight from the air, and the door gun ------------------------------------------------------------------------ */

  /* A clear straight line between two points in the air or on the ground: no solid across it (the battle's own grid of
     things), no roof over a man who is indoors. */
  P.rotorLine = function (a     , b     ) {
    const cands = this.collisionCandidates ? this.collisionCandidates(a, b) : this.solids();
    for (const o of cands) {
      if (o.rotorMark || o.leaf && o.open) continue;
      const box = this.worldBox ? this.worldBox(o) : o;
      if (segmentBox(a, b, box)) return false;
    }
    return true;
  };
  P.rotorSees = function (h     , u     , from      ) {
    if (!u || !u.alive && !u.incapacitated) return false;
    const gz = this.rotorBase(h), a = from || { x: h.x, y: h.y, z: gz + 1.6 };
    const g = this.heightAt ? this.heightAt(u.x, u.y) : 0, top = u.posture === 'prone' ? .35 : u.posture === 'crouch' ? 1 : 1.5;
    /* under a roof he is seen only at an opening in its outer wall that faces the aircraft: a man firing from a window or
       a doorway, the line to him through that opening */
    /* (The air aloft 7.38) and no cloud across the line thick enough to lose a man against the ground (clouds.ts: from a
       gunship over a deck, or through fog, he is not seen; a line under the cloud's base costs one comparison) */
    if (this.indoors && this.indoors(u)) {
      const o = this.rotorOpening(u, a);
      if (!o) return false;
      const w = { x: o.x, y: o.y, z: g + Math.min(top, o.head - .2) };
      return this.rotorLine(a, w) && (!this.cloudClear || this.cloudClear(a, w, CLOUD_GROUND));
    }
    const p = { x: u.x, y: u.y, z: g + top };
    return this.rotorLine(a, p) && (!this.cloudClear || this.cloudClear(a, p, CLOUD_GROUND));
  };
  /* a man's or a lorry's contrast against the ground, seen from above (clouds.ts C_GROUND, EST) */
  const CLOUD_GROUND = 0.3;
  /* The outer opening a man indoors is at (within 2.5 m of it), facing a point outside: the window or door, or null. */
  P.rotorOpening = function (u     , eye     ) {
    for (const b of this.buildings || []) {
      if (Math.abs(u.x - b.x) > b.w / 2 + 1 || Math.abs(u.y - b.y) > b.d / 2 + 1) continue;
      const list = (b.windows || []).map((w     ) => ({ x: w.x, y: w.y, axis: w.axis, head: w.head || 2.1 }))
        .concat((b.doors || []).filter((d     ) => d.exterior).map((d     ) => ({ x: d.x, y: d.y, axis: d.axis, head: 2.1 })));
      for (const o of list) {
        if (Math.hypot(o.x - u.x, o.y - u.y) > 2.5) continue;
        /* the outward side of the wall: away from the building's middle */
        const nx = o.axis === 'v' ? Math.sign(o.x - b.x) : 0, ny = o.axis === 'h' ? Math.sign(o.y - b.y) : 0;
        const ex = eye.x - o.x, ey = eye.y - o.y, l = Math.hypot(ex, ey) || 1;
        if ((ex * nx + ey * ny) / l > .25) return o;
      }
      return null;
    }
    return null;
  };

  /* The names its own parts are struck under (collisionCandidates: rh:<aircraft>:<part>, a seat with its number): a round
     out of its own gun passes them all. The round used to be told to pass the aircraft's bare id, which named none of
     them, so a gunship's own 30 mm shells met its nose a metre and three quarters out of the muzzle and burst there: every
     run on a target ended with the escort hit by its own fragments, breaking off. */
  function ownMarks(h     )           {
    const n = h.seats ? h.seats.length : 0;
    if (h._marks && h._marks.n === n) return h._marks.ids;
    const base = 'rh:' + h.id + ':', ids = (h.type        ).parts.map(p => base + p.name).concat([base + 'blade', base + 'tailRotor']);
    for (let i = 0; i < n; i++) ids.push(base + 'seat' + i);
    h._marks = { n, ids };
    return ids;
  }
  /* A round out of an aircraft's gun. */
  function round(sim     , h     , g     , from     , to     , spread        ) {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, d = Math.hypot(dx, dy, dz) || 1;
    const tof = g.drag ? (DM.exp(g.drag * d) - 1) / (g.drag * g.speed) : d / g.speed;
    const ex = (sim.random() - .5) * 2 * spread, ey = (sim.random() - .5) * 2 * spread;
    /* laid for the drop over the time of flight, as a gunner's sight lays it */
    const yaw = DM.atan2(dy, dx) + ex, pitch = DM.atan2(dz, Math.hypot(dx, dy)) + ey + 4.905 * tof * tof / d;
    const vx = DM.cos(yaw) * DM.cos(pitch) * g.speed, vy = DM.sin(yaw) * DM.cos(pitch) * g.speed, vz = DM.sin(pitch) * g.speed;
    const energy = .5 * g.mass * g.speed * g.speed;
    const p      = { x: from.x, y: from.y, z: from.z, px: from.x, py: from.y, pz: from.z, vx, vy, vz, team: h.team, owner: null, rotor: h.id,
      kind: g.explosive ? 'rocket' : 'bullet', energy: g.explosive ? Math.max(300, energy * .01) : energy, mass: g.mass, drag: g.drag, penetration: 0,
      round: g.round || null, blastScale: g.blastScale || 1, muzzle: g.speed, life: 6, ignored: new Set(ownMarks(h)), bounces: 0 };
    sim.projectiles.push(p);
    RT.stats.airRounds++;
    return p;
  }
  RT.round = round;
  /* (In hot 7.12) the names a round out of this aircraft passes (its own parts), for the fire control's rounds */
  RT.ownMarks = ownMarks;

  /* One of our aircraft across a door gunner's line: its rotor disc and a few metres more, from his muzzle out to the
     target, where it is now and a second on. A gunner sees his own formation; the escorts' wider rule (rotorFriendsInFire,
     forty metres either side of the whole line) held every door gun silent at a pickup, where the aircraft sit thirty
     metres apart. */
  function doorLineFoul(sim     , h     , from     , u     ) {
    const dx = u.x - from.x, dy = u.y - from.y, l2 = dx * dx + dy * dy || 1;
    for (const w of sim.rotors || []) {
      if (w === h || w.team !== h.team || w.state === 'GONE' || w.state === 'DOWN' || w.state === 'WAITING') continue;
      for (const k of [0, 1]) {
        const x = w.x + DM.cos(w.angle) * w.speed * k, y = w.y + DM.sin(w.angle) * w.speed * k;
        const t = ((x - from.x) * dx + (y - from.y) * dy) / l2;
        if (t <= 0 || t > 1) continue;
        if (Math.hypot(from.x + dx * t - x, from.y + dy * t - y) < sweepOf(w.type) + RT.doorClear) return true;
      }
    }
    return false;
  }
  /* A held gun's burst is over: he waits before the next. */
  function holdFire(sim     , G     ) { G.until = Math.min(G.until || 0, sim.time);G.next = sim.time + .3; }
  /* (Pristan 7.10) THE DOOR GUNS' HOLD. An aircraft putting men down in the dark keeps its door guns silent: a burst tells
     the whole place where it is and what it is doing (in B3's Ranger raid the door guns opened up as the aircraft set
     off, and the garrison stood to on the firing half a second later). h.gunsHold: true while it holds, false once it is
     lifted; set when a Pristan battle orders it to put men down (rotorFly with men to unload, rotorRope), lifted when it
     is fired on (a hit, or a man seen firing at it: doorGunOne) or by an order (rotorGuns). While it holds, and under the
     controllers' weapons tight (h.jtacTight, jtac.js), a door gunner fires only at a man firing at his aircraft. */
  function holdGuns(sim     , h     , why        ) { h.gunsHold = true;h.gunsWhy = why;say(sim, h, 'Door guns: hold (' + why + ').'); }
  function freeGuns(sim     , h     , why        ) { h.gunsHold = false;h.gunsWhy = why;say(sim, h, 'Door guns free: ' + why + '.'); }
  P.rotorGuns = function (h     , hold         , why         ) {
    if (!h) return null;
    if (hold) holdGuns(this, h, why || 'ordered');else freeGuns(this, h, why || 'ordered');
    return h.gunsHold;
  };
  /* (Pristan 7.10) Nobody's target from the air: a townsman, armed or not, and the unarmed man in a townsman's clothes, by
     the rules the missions keep on the ground (life.js's selectTarget, mode-trades.js's pump man). */
  const noTarget = (u     ) => !!(u.civilian || u.tradeCivilian);
  /* One of ours on the ground near the line from the gun to its man, low enough to be hit (2.5 m, EST): a door gunner holds
     while his own are in front of the gun, as the men just out of the door are. How wide a lane he keeps clear is his
     training: a metre for a novice crew, two for the best (EST). Fired over them, the 7.4.3 gunner shot across the men
     going out of his own door. */
  function ownOnLine(sim     , h     , from     , u     ) {
    const dx = u.x - from.x, dy = u.y - from.y, l2 = dx * dx + dy * dy, w = 1 + (h.skill || 0);
    if (l2 < 1) return false;
    const az = (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + .9;
    for (const m of sim.units) {
      if (!m.alive || m.team !== h.team || m.editorRemoved || m.aboardHost) continue;
      const t = ((m.x - from.x) * dx + (m.y - from.y) * dy) / l2;
      if (t <= 0 || t >= 1) continue;
      if (from.z + (az - from.z) * t - (sim.heightAt ? sim.heightAt(m.x, m.y) : 0) > 2.5) continue;
      if (Math.hypot(from.x + dx * t - m.x, from.y + dy * t - m.y) < w) return true;
    }
    return false;
  }
  /* The man at the door: whoever of theirs he can see on his side, the man shooting at the aircraft first; short bursts,
     never with one of ours near the line; the aircraft's own motion in his spread. */
  /* Each door gun by its own gunner: the engineer on the first, a gunner on each other (the H-60's two windows). */
  P.rotorDoorGun = function (h     , dt        ) {
    const n = h.type.guns.length;
    for (let i = 0; i < n; i++) doorGunOne.call(this, h, dt, i);
  };
  const doorGunOne = function (           h     , dt        , gi        ) {
    const T       = h.type, g = T.guns[gi], G = h.guns[gi], eng = h.crew[2 + gi];
    if (!g || !G || !eng || eng.out || G.ammo <= 0) return;
    if (h.state === 'FALLING') return;
    /* (Pristan 7.10) one of ours on a rope or the hoist's cable on his side: he does not fire past him */
    if ((h.rope || h.hoist) && hungOnSide(this, h, g.side)) { holdFire(this, G); return; }
    /* between bursts he waits (G.next); within one (G.until) he fires on. Waiting on G.next within a burst too, the gun
       fired one step's rounds a burst and then sat out the rest of it: one round a burst at sixty steps a second. */
    if (this.time >= (G.until || 0) && this.time < G.next) return;
    const gz = this.rotorBase(h), from = toWorld(h, gz, g.at);
    /* (Pristan 7.10) never a townsman; held, or weapons tight, only a man firing at this aircraft (holdGuns) */
    const pr = pristan(this);
    /* choose, a few times a second */
    if (!G.target || this.time >= (G.choose || 0)) {
      G.choose = this.time + .45;G.target = null;
      let best      = null, score = -1e9;
      const held = pr && !!(h.gunsHold || h.jtacTight);
      for (const u of this.units) {
        if (!u.alive || u.team === h.team || u.editorRemoved || u.pw || u.zombie || u.surrendered) continue;
        if (pr && (noTarget(u) || held && u.rotorAim !== h.id)) continue;
        const dx = u.x - h.x, dy = u.y - h.y, d = Math.hypot(dx, dy);
        if (d > g.range || d < 4) continue;
        const bearing = angleTo(h.angle, DM.atan2(dy, dx)), side = g.side * Math.PI / 2;
        if (Math.abs(angleTo(side, bearing)) > g.arc) continue;
        if (!this.rotorSees(h, u, from)) continue;
        const shooting = this.time - (u.shotAt || -1e9) < 3 ? 120 : 0, atUs = u.rotorAim === h.id ? 200 : 0;
        const s = atUs + shooting - d * .3;
        if (s > score) { score = s;best = u; }
      }
      G.target = best ? best.id : null;
      if (best && !G.said) { G.said = true;say(this, h, 'Door gun firing.'); }
      /* (a man seen firing at it: the hold is off) */
      if (best && pr && h.gunsHold) freeGuns(this, h, 'fired on');
    }
    const u = G.target != null ? this.unitById(G.target) : null;
    if (!u || !u.alive) { G.target = null;return; }
    if (pr) {
      /* (Pristan 7.10) and still by the rules: under a hold only a man still firing at it (one chosen before the hold
         was set is let be), and no burst where a townsman stands by the man it is meant for */
      if ((h.gunsHold || h.jtacTight) && u.rotorAim !== h.id) { G.target = null;holdFire(this, G);return; }
      if (this.units.some((m     ) => m.alive && noTarget(m) && Math.hypot(m.x - u.x, m.y - u.y) < 6)) { holdFire(this, G);return; }
    }
    /* none of ours within six metres of where the burst goes, and none of our aircraft across the line of it: four
       aircraft coming in together, the door gunners of the second and third shot the first out of the formation */
    if (this.units.some((m     ) => m.alive && m.team === h.team && Math.hypot(m.x - u.x, m.y - u.y) < 6)) { holdFire(this, G);return; }
    if (doorLineFoul(this, h, from, u)) { holdFire(this, G);return; }
    if (ownOnLine(this, h, from, u)) { RT.stats.doorHeld = (RT.stats.doorHeld || 0) + 1;holdFire(this, G);return; }
    if (this.time >= G.until) {
      G.until = this.time + g.burst[0] + this.random() * (g.burst[1] - g.burst[0]);
      G.next = G.until + .7 + this.random() * .8;
      G.burstFrom = this.time;
    }
    const ground = this.heightAt ? this.heightAt(u.x, u.y) : 0;
    const aim = { x: u.x, y: u.y, z: ground + (u.posture === 'prone' ? .25 : .9) };
    const spread = g.spread * (1.6 - h.skill * .8) + h.speed * .00035 + (h.hitsTaken && this.time - h.shotAt < 3 ? .006 : 0);
    const n = Math.max(1, Math.round(g.rate * dt));
    for (let k = 0; k < n && G.ammo > 0; k++) {
      const p = round(this, h, g, from, aim, spread);
      G.ammo--;G.fired++;
      if (G.fired % 4 === 0) p.tracer = true;
    }
    if (this.effects) this.effects.push({ x: from.x, y: from.y, z: from.z, type: 'muzzle', life: .05, max: .05, team: h.team, scale: 1.2, owner: null });
    if (this.sound) this.sound('mg', { x: from.x, y: from.y, team: h.team });
  };

  /* ---- fire from the ground at an aircraft --------------------------------------------------------------------- */

  /* Every man of the other side who can see one in his weapon's range and has nothing nearer to deal with fires at it,
     laying off the lead he judges it needs: his marksmanship is how far wrong that judgement is (and, at the bottom of the
     spread, whether he leads it at all). A machine gunner and a man with a launcher go for an aircraft first; a rifleman
     goes for one that is landing, landed, or low and close.
     (Hot metal 7.37.8) The jets are in the same list, each as its body (airframe.ts sight) gives it: its middle and its
     velocity from its flight state. A machine gunner fires at one in his reach (the slant to it, a jet being high); a
     rifleman at one low and close; nobody puts a rocket launcher's round up at a jet. The lead for a jet crossing at 180
     m/s with the round 0.8 s in the air is 140 m, and most men get it badly wrong: that is the same judgement. */
  /* how a man on the ground sees a helicopter to shoot at it: its middle, its velocity, its height, whether it is slow */
  function sightOf(sim     , h     )      {
    const hs = h.speed || 0;
    return { c: h, id: h.id, team: h.team, jet: false, mid: { x: h.x, y: h.y, z: sim.rotorBase(h) + 1.6 }, aim: { x: h.x, y: h.y, z: sim.rotorBase(h) + 1.8 },
      v: [DM.cos(h.angle) * hs, DM.sin(h.angle) * hs, h.vz || 0], speed: hs, h: h.h, slow: hs < 15 || h.h < 6 };
  }
  P.rotorGroundFire = function (dt        ) {
    if (this.time < (this._rotorFireAt || 0)) return;
    const air = (this.rotors || []).filter((h     ) => live(h) || h.state === 'FALLING').map((h     ) => sightOf(this, h));
    const AFm = root.CinderAirframe;
    if (AFm && AFm.on && AFm.on()) for (const p of this.aircraft || []) { const s = AFm.sight(this, p); if (s) air.push(s); }
    /* (Brought down 7.363) and the transports of a drop, each as its body of Wings gives it (wings-struck.ts sight): taken
       as a jet is, for it is one to a man on the ground, high, fast and crossing */
    const WSm = root.CinderWingsStruck;
    if (WSm && WSm.sight && this.airborne && this.airborne.aircraft) for (const ac of this.airborne.aircraft) { const s = WSm.sight(this, ac); if (s) air.push(s); }
    if (!air.length) return;
    this._rotorFireAt = this.time + .1;
    const pr = pristan(this);
    for (const u of this.units) {
      if (!u.alive || u.editorRemoved || u.pw || u.zombie || u.surrendered || u.dead || u.incapacitated || u.vehicle) continue;
      if (u.cooldown > 0 || u.rounds <= 0 || this.time < (u.reactionUntil || 0)) continue;
      if (u.melee && u.melee.with != null || u.treating != null || u.dragging != null || u.cuffing || u.manual && u.order === 'hold-fire') continue;
      if (u.aa && u.aa.busy) continue;
      /* (Pristan 7.10) a man told to hold his fire holds it at an aircraft as at anything else (ai-soldier.js). A garrison
         two or three kilometres behind the front hears its own side's helicopters and the enemy's all night, and a sentry
         does not shoot at one he cannot tell: in B3's Ranger raid the road post's sentry, held, fired on the raid's
         helicopters from 12.7 s, his own side heard it as firing, and the garrison stood to at 16.5 s on the helicopters
         alone. Life frees its men's fire with the alarm or a fight (life.js). */
      if (pr && u.roe === 'hold') continue;
      const role = u.weapon || u.role;
      const range = RT.groundRange[role] ?? RT.groundRange.default;
      let best      = null, bd = 1e9;
      for (const s of air) {
        if (s.team === u.team) continue;
        if (s.jet) {
          /* a jet: the slant to it; a launcher never; a rifleman only when it is low and close */
          const g = this.heightAt ? this.heightAt(u.x, u.y) : 0, d = Math.hypot(s.mid.x - u.x, s.mid.y - u.y, s.mid.z - g - 1.4);
          if (d > range || role === 'AT') continue;
          /* (no further than his own weapon reaches either: a pistol does not) */
          const wj = this.ensureWeapon ? this.ensureWeapon(u) : null;
          if (wj && wj.range && d > wj.range) continue;
          if (role !== 'MG' && !(s.h < RT.jetLow && d < RT.jetClose)) continue;
          /* (Brought down 7.363) a transport is over him for as long as its drop takes, not the seconds of a jet's pass,
             and it is putting men down round him: a rifleman with men of theirs in his sight (the jumpers under their
             canopies among them) deals with them first; a machine gunner goes for the aircraft, as he goes for any */
          if (s.wings && role !== 'MG' && u.seen && u.seen.length) continue;
          if (d < bd) { bd = d;best = s; }
          continue;
        }
        const d = Math.hypot(s.mid.x - u.x, s.mid.y - u.y);
        if (d > range) continue;
        /* a rifleman fires at it when it is slow, low and near, or when nothing of theirs is nearer than it */
        if (role !== 'MG' && role !== 'AT' && !(s.slow && d < 300) && (u.seen && u.seen.length && d > 150)) continue;
        if (role === 'AT' && !(s.slow || d < 120)) continue;
        if (d < bd) { bd = d;best = s; }
      }
      if (!best) { if (u.rotorAim) u.rotorAim = null;continue; }
      /* he has to see it: from his eye to the middle of it */
      if (this.time >= (u.rotorLookAt || 0)) {
        u.rotorLookAt = this.time + .4 + (u.id % 5) * .05;
        const eye = this.eyeAt(u, { x: 0, y: 0, z: 0 });   // his eye (operations.js eyeAt; lying, at his head)
        /* (7.38: nor through cloud: an aircraft in or over a deck is not seen from under it, a helicopter or a jet) */
        u.rotorSeen = this.indoors && this.indoors(u) && best.h > 6 ? false : this.rotorLine(eye, best.mid) && (!this.cloudClear || this.cloudClear(eye, best.mid)) ? best.id : null;
      }
      if (u.rotorSeen !== best.id) continue;
      this.rotorShootAt(u, best.c, best);
    }
  };
  /* One shot (or the man's burst, which the fire modes deal out) at an aircraft, with his lead. */
  P.rotorShootAt = function (u     , h     , seen      ) {
    const s = seen || sightOf(this, h);
    const spec = this.weaponSpec ? this.weaponSpec(u) : null, speed = spec && spec.speed || 800;
    const ms = this.skill ? this.skill(u, 'marksmanship') : .5, ev = clamp((ms - .3) / .6, 0, 1);
    const mid = s.aim || s.mid;
    const d = Math.hypot(mid.x - u.x, mid.y - u.y, mid.z - (this.heightAt ? this.heightAt(u.x, u.y) : 0) - 1.4);
    const tof = spec && spec.drag ? (DM.exp(spec.drag * d) - 1) / (spec.drag * speed) : d / speed;
    /* the lead: what he lays off ahead of it, and how wrong; a man at the bottom of the spread, now and then not at all */
    const forget = RT.leadForget[0] + (RT.leadForget[1] - RT.leadForget[0]) * ev, err = RT.leadErr[0] + (RT.leadErr[1] - RT.leadErr[0]) * ev;
    /* (Hot metal 7.37.8) at a jet he judges his lead when he takes it on and holds it as he swings with it, for that jet
       and up to eight seconds (EST: a pass across his front is over in less), then judges it again; a lead judged afresh
       every half second jumped the aim tens of metres either way, and a man never had his weapon on it long enough to
       fire */
    let hash        ;
    if (s.jet) {
      const J = u.jetLead;
      if (J && J.id === h.id && this.time < J.until) hash = J.hash;
      else { hash = ((u.id * 2654435761) ^ Math.floor(this.time * 2)) >>> 0; u.jetLead = { id: h.id, hash, until: this.time + 8 }; }
    } else hash = ((u.id * 2654435761) ^ Math.floor(this.time * 2)) >>> 0;
    const leads = (hash % 1000) / 1000 >= forget;
    const k = leads ? 1 + (((hash >>> 10) % 1000) / 1000 - .5) * 2 * err : 0;
    const [vx, vy, vz] = s.v;
    /* not a vehicle to the shooting rules (a vehicle is for the launcher alone): a point in the air, laid at its height */
    /* (Hot metal 7.37.8) an aim at a jet carries the jet as its name: a man swinging with it keeps it in his sight picture
       (weapons.js holds a sight picture on the same name), where an aim point with no name, eighteen metres on from the
       last every tenth of a second, was a new target each time and he was forever acquiring it: of 1,400 shots laid at
       jets in a battle, eleven left a muzzle. (An aim at a helicopter stays nameless, as it was: its rules are its own.) */
    const aim      = { x: mid.x + vx * tof * k, y: mid.y + vy * tof * k, aimZ: mid.z + vz * tof * k, rotor: h.id };
    if (s.jet) aim.id = 'air:' + h.id;
    u.rotorAim = h.id;u.intent = s.wings ? 'Firing at the transport' : s.jet ? 'Firing at the jet' : 'Firing at the helicopter';
    u.angle = DM.atan2(aim.y - u.y, aim.x - u.x);
    /* counted as shots laid: a burst's rounds go out over the next steps (fire-modes.js) */
    if (s.wings) { const WSm = root.CinderWingsStruck; if (WSm) WSm.model.stats.groundRounds++; }
    else if (s.jet) { const AS = root.CinderAirframe && root.CinderAirframe.stats; if (AS) AS.groundRounds++; }
    else RT.stats.groundRounds++;
    /* (Hot metal 7.37.8) fire at a jet is the section's air drill, on the word: the rule that keeps a disciplined man
       from a marginal shot at a man beyond the range he trusts (experience.js) does not hold him from it, any more than
       an order to fire would. He must still swing his weapon onto where he lays it (senses.js shotGate). */
    if (s.jet) { u.jetUntil = this.time + 1.2; const was = u.fireOrder; u.fireOrder = 'air'; try { this.shoot(u, aim); } finally { u.fireOrder = was; } }
    else this.shoot(u, aim);
  };

  /* ---- the rounds: where they meet an aircraft ----------------------------------------------------------------- */

  /* Each stretch a round flies is asked for what it meets. An aircraft near it is asked, part by part in its own frame,
     and each part the stretch passes through is handed back as a small mark at the point it is struck, under a name of
     its own (a round never strikes the same part twice: ballistics.js keeps what each round has passed). The round
     loop then meets the nearest as it meets anything; what it costs the round, and what the round does, is
     rotorStrike's (materialResistance, below). */
  const baseCandidates = P.collisionCandidates;
  /* Whether a stretch passes near enough an aircraft to be asked about its parts: in the air or on the ground, and its
     nearest approach to the aircraft's middle within the rotor and 8 m. The wrapper and its quiet test (below) ask the
     same question here, so the two cannot drift apart. */
  function rotorNear(sim     , h     , a     , b     )          {
    if (h.state === 'GONE' || h.state === 'WAITING') return false;
    const T       = h.type, R = sweepOf(T) + 1;
    /* nearest approach of the stretch to the aircraft's middle */
    const gz = sim.rotorBase(h), cx = h.x, cy = h.y, cz = gz + 2.4;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1;
    const t = clamp(((cx - a.x) * dx + (cy - a.y) * dy + (cz - a.z) * dz) / l2, 0, 1);
    const px = a.x + dx * t - cx, py = a.y + dy * t - cy, pz = a.z + dz * t - cz;
    return !(px * px + py * py + pz * pz > R * R + 64);
  }
  P.collisionCandidates = function (a     , b     ) {
    const out = baseCandidates.call(this, a, b);
    const L = this.rotors;
    if (!RT.on || !L || !L.length || a.z == null || b.z == null) return out;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    for (const h of L) {
      if (!rotorNear(this, h, a, b)) continue;
      for (const s of strikes(this, h, a, b)) {
        const x = a.x + dx * s.t, y = a.y + dy * s.t, z = a.z + dz * s.t;
        const id = 'rh:' + h.id + ':' + s.part + (s.seat != null ? s.seat : '');
        const ground = this.heightAt ? this.heightAt(clamp(x, 0, this.map.w), clamp(y, 0, this.map.h)) : 0;
        out.push({ id, x, y, z: z - ground - .06, w: .12, d: .12, h: .12, material: 'alloy', hp: 1e9, rotorMark: true, rotor: h, part: s.part, seat: s.seat });
      }
    }
    return out;
  };
  /* Clear sight 7.37.21 (sim-fastpath.js plainCandidates): with no aircraft near the stretch this layer hands back the
     list it was given, and says so, so a line of sight in a battle with no aircraft near it is walked the fast way. */
  (P.collisionCandidates       ).inner = baseCandidates;
  (P.collisionCandidates       ).quiet = function (           a     , b     )          {
    const L = this.rotors;
    if (!RT.on || !L || !L.length || a.z == null || b.z == null) return true;
    for (const h of L) if (rotorNear(this, h, a, b)) return false;
    return true;
  };
  const baseResistance = P.materialResistance;
  P.materialResistance = function (o     , p     , hit     ) {
    if (o && o.rotorMark) {
      if (p.rotor === o.rotor.id) return 0;
      /* A man asking whether a round would carry (operations.js shotCarries, the aim's check) asks this too, with a round
         that is only a question: it is told what the part would cost, and nothing is done to the part or to the man in
         his seat. Until this was told apart every look along a line through an aircraft struck it: a landing took 691
         hits and its cabins 90 wounds from rounds nobody had fired. */
      if (!(p.ignored instanceof Set)) return rotorCost(o.rotor, o.part, p);
      return this.rotorStrike(o.rotor, o.part, p, o.seat);
    }
    return baseResistance.call(this, o, p, hit);
  };
  /* What a part costs a round to go through, without its doing anything. */
  function rotorCost(h     , part        , p     )         {
    const E = Math.max(0, p.energy || 0);
    if (part === 'seat') return E * .6;
    if (part === 'blade') return 600;
    if (part === 'tailRotor') return 300;
    const spec = partOf(h, part);
    if (!spec) return 0;
    return spec.cost + (spec.armour || 0);
  }
  /* A burst near one (a rocket, a shell, a 30 mm round) does what its blast does to whatever parts are inside it. */
  const baseBlast = P.blast;
  P.blast = function (p     ) {
    const r = baseBlast.apply(this, arguments);
    burstOn(this, p);
    return r;
  };
  /* What a burst does to the aircraft near it: on its own for a burst high in the air (heat.ts), where the ground's own
     blast has nothing to do. */
  function burstOn(sim     , p     ) {
    const L = sim.rotors;
    if (RT.on && L && L.length && p && p.x != null) {
      /* the reach of a burst against an airframe: a few metres for a shaped charge or a light shell, more for a rocket's
         fragmentation head; what it does falls off with the square of the distance */
      const scale = p.blastScale || 1, reach = 1.5 + 2.5 * scale;
      for (const h of L) {
        if (h.state === 'GONE' || h.state === 'WAITING') continue;
        if (p.rotor === h.id) continue;
        const gz = sim.rotorBase(h), l = toLocal(h, gz, { x: p.x, y: p.y, z: p.z || gz });
        if (Math.abs(l.x) > h.type.len / 2 + reach || Math.abs(l.y) > reach + 2 || l.z < -reach || l.z > 5 + reach) continue;
        for (const part of (h.type        ).parts) {
          const cx = clamp(l.x, part.x[0], part.x[1]), cy = clamp(l.y, part.y[0], part.y[1]), cz = clamp(l.z, part.z[0], part.z[1]);
          const d = Math.hypot(l.x - cx, l.y - cy, l.z - cz);
          if (d > reach) continue;
          const k = 1 - d / reach;
          sim.rotorStrike(h, part.name, { ...p, kind: 'rocket', energy: 0, blastScale: scale * k * k }, undefined);
        }
        if (h.seats) for (let i = 0; i < h.seats.length; i++) {
          if (h.seats[i] == null) continue;
          const [sx, sy] = seatAt(i, h.kind), d = Math.hypot(l.x - sx, l.y - sy, l.z - (floorOf(h) + .55));
          if (d < reach) { const u = sim.unitById(h.seats[i]); if (u && !u.dead && sim.addWound) sim.addWound(u, d < reach * .4 ? 'chest' : 'legs', (1 - d / reach) * 1.4 * scale, 'blast', 0, null); }
        }
      }
    }
  }

  /* Laid on a wreck as a fire, the fuel's: the battle's fires model (fire.js) burns it and the smoke field takes its smoke. */
  P.rotorWreckFire = function (h     ) {
    if (h.wreckFire || !this.startFire) return;
    const f = this.startFire(h.x, h.y, null, 'a helicopter\'s fuel');
    if (f) { f.fuel = 900;f.intensity = .5;f.smokeKind = 'fuelFire';f.r = 4;h.wreckFire = f.id; }
    else h.wreckFire = 'none';
  };

  /* ---- the gunships -------------------------------------------------------------------------------------------- */

  /* A gunship lays its weapons by pointing itself: it leaves its orbit for a target, runs in nose on and a little
     down, fires when the target is in front of it and in range (a salvo of rockets at a lorry or a knot of men, the
     cannon at a man or a gun), and breaks away before it is over the target, back to its orbit for the next. What it
     can fire at is what its crew can see from where it is, the men shooting at the aircraft first, and the targets it
     was given before it took off (h.plan: the posts the raid's intelligence found), until each has been struck.
     Never within the danger distance of its own side's men. */
  const GS = { look: 1.6, minRange: 430, breakFor: 7, danger: { rocket: 70, cannon: 28 }, attackH: [45, 22], callPasses: 2, callLife: 90 };
  RT.gunship = GS;
  P.rotorGunship = function (h     , dt        ) {
    const T       = h.type;
    if (h.crew[0].out && h.crew[1].out) return;
    const gz = this.rotorBase(h);
    /* choose */
    if (h.state === 'ORBIT' && this.time >= (h.lookAt || 0) && this.time >= (h.breakUntil || 0)) {
      h.lookAt = this.time + GS.look;
      const pick = this.rotorGunshipTarget(h);
      if (pick) { h.attack = pick;h.state = 'ATTACK';say(this, h, 'Running in on ' + pick.label + '.'); }
    }
    if (h.state !== 'ATTACK') return;
    const A = h.attack;
    /* a man target moves: follow him while he is seen */
    if (A.unit != null) { const u = this.unitById(A.unit); if (u && u.alive) { A.x = u.x;A.y = u.y; } else if (!A.fired) { h.state = 'ORBIT';h.attack = null;return; } }
    if (A.transport) { const t = (this.transports || []).find((q     ) => q.id === A.transport); if (t && t.hp > 0) { A.x = t.x;A.y = t.y; } }
    const d = Math.hypot(A.x - h.x, A.y - h.y);
    const wantH = d > 1200 ? GS.attackH[0] : GS.attackH[1] + (GS.attackH[0] - GS.attackH[1]) * clamp((d - 500) / 700, 0, 1);
    fly(this, h, A, T.cruise * .9, dt, Math.max(wantH, this.rotorTopNear(h.x, h.y, 30) + RT.clear));
    const err = Math.abs(angleTo(h.angle, DM.atan2(A.y - h.y, A.x - h.x)));
    const gi = A.weapon === 'rocket' ? 1 : 0, g = T.guns[gi], G = h.guns[gi];
    const ground = this.heightAt ? this.heightAt(A.x, A.y) : 0, aim = { x: A.x, y: A.y, z: ground + (A.unit != null ? .9 : 1.2) };
    /* danger close: its own side's men on the ground, and its own side's aircraft near the burst or across the line of
       fire, where they are and where they will be in the next few seconds (the escort checks its fire while the transports
       are coming in: a rocket's burst throws fragments a hundred metres and more) */
    const near = (m        ) => this.units.some((u     ) => u.alive && u.team === h.team && !u.editorRemoved && Math.hypot(u.x - A.x, u.y - A.y) < m) ||
      this.rotorFriendsInFire(h, A, A.weapon === 'rocket' ? 170 : 70);
    if (G && G.ammo > 0 && d < g.range && d > GS.minRange && err < g.arc + .02 && !near(dangerOf(h, A, A.weapon))) {
      if (this.time >= G.next) {
        const side = (G.fired % 2 ? 1 : -1);
        const from = toWorld(h, gz, [g.at[0], g.at[1] * (g.pair ? side : 1), g.at[2]]);
        const spread = g.spread + h.speed * .00012 + (this.time - h.shotAt < 3 ? .004 : 0);
        round(this, h, g, from, aim, spread);
        G.ammo--;G.fired++;A.fired = (A.fired || 0) + 1;
        G.next = this.time + 1 / g.rate;
        if (this.effects) this.effects.push({ x: from.x, y: from.y, z: from.z, type: 'muzzle', life: .07, max: .07, team: h.team, scale: g.rocket ? 2.4 : 1.6, owner: null });
        if (this.sound) this.sound(g.rocket ? 'rocket' : 'cannon', { x: from.x, y: from.y, team: h.team });
        const enough = A.weapon === 'rocket' ? (A.fired >= (g.salvo || 2)) : (A.fired >= 8);
        if (enough) { if (A.plan) A.plan.struck = (A.plan.struck || 0) + 1;this.rotorBreak(h); }
      }
    }
    if (d < GS.minRange || this.time - (A.since || (A.since = this.time)) > 40) this.rotorBreak(h);
  };
  /* Its own side's aircraft (other than itself) within `burst` of the target, or within 40 m of the line from it to the
     target, now or five seconds on. */
  P.rotorFriendsInFire = function (h     , A                          , burst        ) {
    for (const w of this.rotors || []) {
      if (w === h || w.team !== h.team || w.state === 'GONE' || w.state === 'DOWN' || w.state === 'WAITING') continue;
      for (const k of [0, 2.5, 5]) {
        const x = w.x + DM.cos(w.angle) * w.speed * k, y = w.y + DM.sin(w.angle) * w.speed * k;
        if (Math.hypot(x - A.x, y - A.y) < burst + sweepOf(w.type)) return true;
        const dx = A.x - h.x, dy = A.y - h.y, l2 = dx * dx + dy * dy || 1, t = clamp(((x - h.x) * dx + (y - h.y) * dy) / l2, 0, 1);
        if (Math.hypot(h.x + dx * t - x, h.y + dy * t - y) < 40 + sweepOf(w.type)) return true;
      }
    }
    return false;
  };
  P.rotorBreak = function (h     ) {
    /* a run on a call counts against it however it ended (fired, hit and broken off, or nothing to fire at): a gunship
       that never retired a call it could not answer ran in on it again and again under the same fire */
    if (h.attack && h.attack.call) h.attack.call.passes++;
    h.state = 'ORBIT';h.attack = null;h.breakUntil = this.time + GS.breakFor;
    h.angle += (h.id.charCodeAt(h.id.length - 1) % 2 ? 1 : -1) * .9;
  };
  /* What it can see and is worth a pass: a lorry on the road, the men shooting at the aircraft, a gun, a knot of men, the
     posts it was briefed on. */
  P.rotorGunshipTarget = function (h     ) {
    const T       = h.type, gz = this.rotorBase(h), eye = { x: h.x, y: h.y, z: gz + 1.6 }, pr = pristan(this);
    const rockets = h.guns[1] && h.guns[1].ammo > 0, cannon = h.guns[0] && h.guns[0].ammo > 0;
    let best      = null, score = -1e9;
    /* not a target its own transports are coming down near: that run would have to be checked anyway */
    /* (In hot 7.12: nor one its crew has set aside, having found no line to it from its side: runs.ts rotorSkip) */
    const consider = (c     , s        ) => { if (s > score && !(this.rotorSkip && this.rotorSkip(h, c)) && !this.rotorFriendsInFire(h, c, c.weapon === 'rocket' ? 170 : 70)) { score = s;best = c; } };
    for (const t of this.transports || []) {
      if (t.team === h.team || t.hp <= 0 || t.departed) continue;
      const d = Math.hypot(t.x - h.x, t.y - h.y);
      if (d > T.guns[1].range || d < GS.minRange) continue;
      { const tp = { x: t.x, y: t.y, z: (this.heightAt ? this.heightAt(t.x, t.y) : 0) + 1.6 }; if (!this.rotorLine(eye, tp) || this.cloudClear && !this.cloudClear(eye, tp, CLOUD_GROUND)) continue; }
      consider({ x: t.x, y: t.y, transport: t.id, weapon: rockets ? 'rocket' : 'cannon', label: 'a lorry on the road' }, 400 + (t.roles ? t.roles.length * 20 : 0) - d * .05);
    }
    for (const u of this.units) {
      if (!u.alive || u.team === h.team || u.editorRemoved || u.pw || u.surrendered) continue;
      /* (Pristan 7.10) a townsman is not a man to run in on, nor one of a knot of men (noTarget) */
      if (pr && noTarget(u)) continue;
      const d = Math.hypot(u.x - h.x, u.y - h.y);
      if (d > T.guns[0].range || d < GS.minRange) continue;
      if (!this.rotorSees(h, u, eye)) continue;
      const atAir = u.rotorAim ? 260 : 0, gun = u.weapon === 'MG' || u.weapon === 'AT' ? 90 : 0;
      const knot = this.units.filter((v     ) => v.alive && v.team === u.team && !(pr && noTarget(v)) && Math.hypot(v.x - u.x, v.y - u.y) < 14).length;
      const weapon = rockets && knot >= 3 ? 'rocket' : cannon ? 'cannon' : rockets ? 'rocket' : null;
      if (!weapon) continue;
      consider({ x: u.x, y: u.y, unit: u.id, weapon, label: atAir ? 'a man firing at the aircraft' : knot >= 3 ? 'a group of men' : u.weapon === 'MG' ? 'a machine gun' : 'a man' },
        atAir + gun + knot * 25 - d * .06);
    }
    for (const p of h.plan || []) {
      if ((p.struck || 0) >= (p.passes || 1)) continue;
      const d = Math.hypot(p.x - h.x, p.y - h.y);
      if (d > T.guns[1].range || d < GS.minRange) continue;
      consider({ x: p.x, y: p.y, plan: p, weapon: rockets ? 'rocket' : 'cannon', label: p.label || 'a briefed target' }, 150 - d * .05);
    }
    /* what the men on the ground have called it onto: the cannon, on the word of the caller, until it has made its passes */
    /* (not while it is being hit itself: then the men shooting at it come first; and not where our own men have since
       closed on the spot: it could run in, but never fire) */
    const hit = recentHits(this, h, 4) >= 2;
    for (const c of h.calls || []) {
      /* (Pristan 7.10) a caller may ask for the rockets, and name the lorry or the man the run is to follow; the danger
         distance is the crew's own for this type, or the gunships' where the caller has accepted the risk */
      const weapon = c.weapon === 'rocket' && rockets ? 'rocket' : 'cannon', g = T.guns[weapon === 'rocket' ? 1 : 0];
      if (weapon === 'cannon' && !cannon || hit || c.passes >= GS.callPasses || this.time - c.at > GS.callLife) continue;
      const d = Math.hypot(c.x - h.x, c.y - h.y);
      if (d > g.range || d < GS.minRange) continue;
      const keep = dangerOf(h, { call: c }, weapon);
      if (this.units.some((m     ) => m.alive && m.team === h.team && !m.aboardHost && Math.hypot(m.x - c.x, m.y - c.y) < keep)) continue;
      const pick      = { x: c.x, y: c.y, call: c, weapon, label: c.label };
      if (c.transport != null) pick.transport = c.transport;
      if (c.unit != null) pick.unit = c.unit;
      consider(pick, 520 - d * .05);
    }
    return best;
  };
  /* How near our own men a gunship's crew will fire this weapon (m): the type's own rule (the DAP's danger close) unless
     the caller has accepted the risk, then the gunships' (GS). The Ka-52 has no rule of its own. */
  function dangerOf(h     , A     , weapon        )         {
    const own = (h.type        ).danger, D = own && !(A && A.call && A.call.dangerClose) ? own : GS.danger;
    return weapon === 'rocket' ? D.rocket : D.cannon;
  }
  /* A call from the ground: where the caller says the fire is coming from (mode files make them: river-plan.js). */
  P.rotorCall = function (h     , c     ) {
    (h.calls || (h.calls = [])).push({ ...c, at: this.time, passes: 0 });
    if (h.calls.length > 6) h.calls.shift();
    say(this, h, 'Copy: ' + c.label + '.');
  };

  /* ---- the aircraft as a relay -------------------------------------------------------------------------------------- */

  /* A set on the ground that cannot reach another through the walls between them can still reach an aircraft of its own
     side in the air, with nothing between them but air (and, for a man indoors, the roof over him); the crew pass the
     traffic on, as an air assault's helicopters do. Only for men on their feet with a working set: the net's own rules
     (ai-net.js) first, and this only where they find no link at all. */
  RT.relay = { range: 3000, roof: .45, above: 8 };
  const baseLink = P.radioLink;
  if (baseLink) P.radioLink = function (from     , to     ) {
    const link = baseLink.call(this, from, to);
    if (link || !RT.on || !this.rotors || !this.rotors.length || !from || !to || from === to || from.team !== to.team) return link;
    if (!from.alive || !to.alive || !from.radio || !to.radio || (from.radioBattery ?? 1) < .1 || (to.radioBattery ?? 1) < .1) return link;
    if (this.time < (from.radioDeadUntil || 0) || this.time < (to.radioDeadUntil || 0)) return link;
    const roof = (u     ) => (this.indoors && this.indoors(u) ? RT.relay.roof : 1);
    /* (The sky wave 7.41: with radio-net.ts on, the aircraft's VHF aloft is a station the two men's sets reach by links,
       radio.ts's over the ground between; the range and the roof's share are the rule only with it off.) */
    const model = this.radioNetOn && this.radioNetOn();
    let best      = null;
    for (const h of this.rotors) {
      if (h.team !== from.team || !live(h) || h.h < RT.relay.above || (h.crew[0].out && h.crew[1].out)) continue;
      const a = Math.hypot(h.x - from.x, h.y - from.y), b = Math.hypot(h.x - to.x, h.y - to.y);
      if (model) {
        if (best && a + b >= best.d) continue;
        const via = this.radioNetVia(from, to, { id: 'h' + h.id, x: h.x, y: h.y, alt: h.h, set: 'harrier' });
        if (via) best = { h, d: a + b, via };
        continue;
      }
      if (a < RT.relay.range * roof(from) && b < RT.relay.range * roof(to) && (!best || a + b < best.d)) best = { h, d: a + b };
    }
    if (!best) return link;
    RT.stats.relayed = (RT.stats.relayed || 0) + 1;
    if (best.via) return { ...best.via, via: best.h.id, delay: 1.8 + best.d / 400 + best.via.again };
    return { kind: 'relay', via: best.h.id, delay: 1.8 + best.d / 400 };
  };
  /* Orbit a point: a gunship over the fight, at a height, at a radius. */
  P.rotorOrbit = function (h     , at                          , r        , hh        , dir         ) {
    h.orbit = { x: at.x, y: at.y, r, h: hh, dir: dir || 1, speed: 38 };
    if (h.state === 'ENROUTE' || h.state === 'HOLDING') { h.route = [];h.state = 'ORBIT'; }
  };

  /* ==== Pristan 7.10: the hover, the fast rope, the hoist, and what comes out of an aircraft that is down =================

     THE HOVER        held over a point, its fuselage so high over the ground or the water there, and its blades kept clear of
                      the tallest thing under the disc. A pilot holds it as still as his hands are good: it wanders about
                      its point by a metre or two, less for the best (EST), its nose held. A crew with men hanging under it
                      holds the hover whatever comes at it (Super 68 held its hover with an RPG through its rotor until the
                      last man was off the ropes, r9 §4.4); without, it breaks for a missile as anywhere else. The launchers'
                      gunners see it slow and working hard (manpads.ts), and its door guns work.
     THE FAST ROPE    a rope from a bar over each door (two on an H-60), short or long by how high it has to hold; the crew
                      chief throws them, and the men go, a man every two or three seconds on each (by his hands), no more
                      than two on a rope (EST), sliding at four to six metres a second (EST). On the rope a man is a man in
                      the battle at a height over the ground under him: seen and shot at as high as he is (bodyK and
                      bodyVolumes), unable to fire, think or walk. At the bottom he crouches and gets clear of it. Now and
                      then a man misses the rope or loses it (PFC Blackburn fell about 70 ft from Super 67, r9 §4.4), by his
                      hands, his nerve under fire and the dark; a fall hurts by its height. The aircraft holds until the
                      last man is down, the ropes go, and it leaves.
     THE HOIST        the rescue's: the aircraft over a man, up to 60 m (the cable 75 m), a pararescueman riding the hook
                      down at about a metre a second, hooking him on (30 to 60 s by his hands, longer in the water), both up
                      at the hoist's speed for their weight (the Army's figures: 250 ft a minute at 300 lb, 125 at 600 lb,
                      r9 §2.3), and swung in at the door (10 to 20 s); a forest penetrator takes three at a time. A man who
                      cannot hold himself, or who has been more than half an hour in cold water, goes up flat in a litter,
                      slower: lifted upright after that long in the cold a man's heart can stop (circum-rescue collapse).
     DOWN IN PRISTAN  a downed aircraft's crew are men where they sat, with the impact's injuries by their seats; over deep
                      water it is a ditching: an H-60 has no flotation, and with its engines and gearbox on top it turns
                      over and is gone within a minute, to lie on the bed with little showing; what floats out of it drifts
                      on the current (records, not objects: a swimmer can hold on to them).

     Nothing here runs in a battle that does not order a hover, a rope or a hoist, or that is not a Pristan battle
     (Simulation.ropeModel.on is the switch). */
  const RM = Sim.ropeModel || (Sim.ropeModel = {});
  if (RM.on === undefined) RM.on = true;
  {
    const L = Sim.pristanSwitches || (Sim.pristanSwitches = []);
    if (!L.includes('ropeModel')) L.push('ropeModel');
  }
  Object.assign(RM, {
    /* the hover: its height over the ground or water (m), the blades' clearance over what is under the disc (m), how near
       and slow it must be to take up the hover (m, m/s), how far a pilot's hover wanders at its worst and best (m, by his
       skill: EST), how fast it is moved about in it (m/s), its pedal turn (rad/s), how often it looks again under itself (s) */
    hover: { height: 15, clear: 3, settle: 14, settleV: 4, wander: [1.8, .35], wanderZ: [.8, .15], pace: 2.2, turn: .4, every: .5 },
    /* the fast rope: its lengths (60 and 90 ft), the hover asked for (m), rope to spare on the ground (m), men on a rope at
       once and the space kept above the man below (m), seconds between men at the door (worst, best), the slide (m/s,
       worst, best), a gunner's or a launcher man's heavier slide, the time to throw the ropes (s); a fall: its chance a
       descent (worst, best: EST), more for a man afraid under fire, more at night (EST); how far a man goes to clear it (m) */
    rope: { len: [18.3, 27.4], hover: 15, spare: 1, perRope: 2, space: 3.5, swing: [3, 2], slide: [4, 6], heavy: .85, deploy: 2.5,
      fall: [.03, .002], fear: 1.5, night: 1.5, clear: [4, 7] },
    /* the hoist: the cable (m), the hover asked for and the highest (m), the cable down with a man (m/s), the hook-up (s,
       worst, best) and in the water (x), the litter's (s, worst, best) and in the water (x), the hoist's speed for its load
       ([kg, m/s] at the two published points), a man's weight and the rider's with his kit (kg), a litter's, the litter
       slower up (x), the swing in at the door (s, worst crew, best) and a litter's more (s), seats on a penetrator, how far
       a second man may be to go up on it (m), the time in cold water after which a man goes up flat (s), and how far under
       his hands a man hangs (m) */
    hoist: { cable: 75, hover: 30, top: 60, down: 1, hook: [60, 30], wet: 1.6, litter: [240, 120], litterWet: 1.25,
      lift: [[136, 1.27], [272, .64]], man: 100, rider: 110, litterKg: 15, litterUp: .85, inDoor: [20, 10], litterIn: 10,
      seats: 3, reach: 4, litterAfter: 1800, hang: 1.6 },
    /* the crew's seats against the impact: the pilots' stroking seats take some of it (EST) */
    crew: { seat: .8 },
    /* a ditching: water this deep under it (m) is a ditching; it floats this deep at first (m); it turns over in this long
       and is on the bed in this long (s, EST: an H-60 has no flotation and is gone within a minute) */
    sink: { depth: 1.2, draught: .9, roll: 14, bed: 55 },
    /* what floats out: pieces at the impact (and one more for each so much impact speed), when it turns over and when it
       settles; how much of the current a piece takes (EST), and of the wind; water this shallow grounds it (m) */
    debris: { first: 3, per: 3, turned: 2, bed: 2, drift: .85, wind: .03, aground: .3 },
    /* how loud each type is at 1 m (dB, EST: an H-60 128 dB, design 5.4), working hard in the hover or the lift, idling on
       the ground */
    sound: { h60: 128, dap: 128, mi8: 131, ka52: 127, default: 128, hover: 2, ground: -6 }                          ,
    stats: { hovers: 0, ropes: 0, roped: 0, falls: 0, hoists: 0, lifted: 0, crews: 0, ditched: 0, debris: 0 },
  });
  const pristan = (sim     ) => RM.on === true && sim.scenario === 'pristan';
  const groundAt = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0);
  const wetAt = (sim     , x        , y        ) => (sim.waterDepth ? sim.waterDepth(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0);
  const lerp = (a        , b        , t        ) => a + (b - a) * t;
  const smooth = (t        ) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
  const skillOf = (sim     , u     , k        ) => (sim.skill ? sim.skill(u, k) : .5);
  const serialOf = (h     ) => +String(h.id).replace(/\D/g, '') || 1;
  /* A draw of the man's or the aircraft's own, from what it is about: never the battle's dice. */
  function hash01(...n          )         {
    let x = 0x811c9dc5;
    for (const v of n) { x = Math.imul(x ^ (Math.round(v * 1000) | 0), 16777619) >>> 0; x ^= x >>> 15; }
    x = Math.imul(x ^ (x >>> 13), 2246822519) >>> 0;
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }
  /* The jobs going on (aircraft with a rope or a hoist out), by id. */
  function addJob(sim     , h     ) { const J = sim.rotorJobs || (sim.rotorJobs = []); if (!J.includes(h.id)) J.push(h.id); }

  /* ---- the hover ------------------------------------------------------------------------------------------------- */

  /* Where the bottom of its fuselage is held over a point (over the datum): `height` over the ground or the water there,
     and its blades RM.hover.clear over the highest ground, water or thing standing under the disc. */
  function hoverZ(sim     , h     , x        , y        , height        )         {
    const T       = h.type, R = sweepOf(T), low = groundAt(sim, x, y) + wetAt(sim, x, y);
    let top = low;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      for (const f of [.5, 1]) { const px = x + DM.cos(a) * R * f, py = y + DM.sin(a) * R * f; top = Math.max(top, groundAt(sim, px, py) + wetAt(sim, px, py)); }
    }
    top += sim.rotorTopNear(x, y, R);
    return Math.max(low + height, top + RM.hover.clear - T.rotorZ[0]);
  }
  /* Anyone hanging under it, on a rope or the cable. */
  function hangingUnder(h     )          {
    return !!(h.rope && h.rope.ropes.some((r     ) => r.men.length) || h.hoist && h.hoist.hung.length);
  }
  /* One of ours on a rope or the cable on this side of it (1 starboard, -1 port). */
  function hungOnSide(sim     , h     , side        )          {
    if (h.rope) for (const r of h.rope.ropes) if (r.men.length && Math.sign(r.at[1]) === Math.sign(side || 1)) return true;
    if (h.hoist && h.hoist.hung.length && h.type.hoist && Math.sign(h.type.hoist[1]) === Math.sign(side || 1)) return true;
    return false;
  }
  /* Hold over a point. `at` {x, y}; `height` over the ground or water there (m); opts: heading (rad, the nose held there:
     by default the way it came in), track (a man's id: the point goes with him), offset ([forward, starboard] in its frame:
     the part of it to hold over him, the hoist's boom), task. False if it cannot. */
  P.rotorHover = function (h     , at                          , height         , opts      ) {
    if (!RM.on || !h || !at || h.state === 'DOWN' || h.state === 'GONE' || h.state === 'FALLING' || h.state === 'WAITING') return false;
    const o = opts || {};
    h.hover = { at: { x: at.x, y: at.y }, height: height ?? RM.hover.height, heading: o.heading ?? null, track: o.track ?? null, offset: o.offset || null,
      since: this.time, near: null, held: null, z: null, zAt: 0, zx: 0, zy: 0 };
    h.route = [];h.state = 'HOVER';h.task = o.task || 'hover';
    /* (Go round 7.123) a hover of its own: its go-arounds counted afresh */
    if (GR.on) h.apRounds = 0;
    say(this, h, 'To the hover over ' + Math.round(at.x) + ', ' + Math.round(at.y) + ', ' + Math.round(h.hover.height) + ' m.');
    return true;
  };
  function hoverStep(sim     , h     , dt        ) {
    const H = h.hover, T       = h.type;
    if (!H) { h.state = 'HOLDING'; return; }
    /* over a man the point goes with him, the engineer talking the pilot onto him */
    if (H.track != null) {
      const u = sim.unitById(H.track);
      if (u && !u.aboardHost) {
        const off = H.offset || [0, 0], a = H.heading ?? h.angle, c = DM.cos(a), s = DM.sin(a);
        H.at = { x: u.x - (off[0] * c - off[1] * s), y: u.y - (off[0] * s + off[1] * c) };
      }
    }
    if (H.z == null || sim.time >= H.zAt || Math.hypot(H.at.x - H.zx, H.at.y - H.zy) > 2) {
      H.z = hoverZ(sim, h, H.at.x, H.at.y, H.height);H.zAt = sim.time + RM.hover.every;H.zx = H.at.x;H.zy = H.at.y;
    }
    /* with men hanging under it the crew holds whatever comes at it */
    if (hangingUnder(h)) h.evade = null;
    const breaking = !!(h.evade && sim.time < h.evade.until);
    const d = Math.hypot(H.at.x - h.x, H.at.y - h.y), want = H.z - groundAt(sim, h.x, h.y);
    /* (Flown in) flown to it and held over it by its pilot's hands (rotor-pilot.ts): its drift his and the air's, no
       wander laid on it */
    if (RT.flown && RT.flown.wants(sim, h) && !breaking) {
      const settled = RT.flown.hoverAt(sim, h, H.at, H.z - groundAt(sim, H.at.x, H.at.y), H.heading ?? null, dt);
      if (settled && !H.near) { H.near = sim.time; if (H.heading == null) H.heading = h.angle; }
      if (!settled && H.near && d > 2.5 * RM.hover.settle) { H.near = null;H.held = null; }
      /* (held where the crew judge it: within a metre of the height asked, or a tenth of it) */
      if (settled && !H.held && d < 1.5 && Math.abs(h.h - want) < Math.max(1, .1 * want) && h.speed < 1) {
        H.held = sim.time;RM.stats.hovers++;
        say(sim, h, 'In the hover, ' + Math.round(h.h - wetAt(sim, h.x, h.y)) + ' m.');
      }
      return;
    }
    if (H.near && (breaking || d > 2.5 * RM.hover.settle)) { H.near = null;H.held = null; }
    if (!H.near) {
      if (breaking || d > RM.hover.settle || h.speed > RM.hover.settleV) {
        /* coming in: braking to arrive with nothing left, down to the hover's height over what it passes */
        const brake = Math.sqrt(2 * T.decel * .85 * Math.max(0, d - 4)), v = Math.max(RT.creep, Math.min(T.cruise, brake));
        const wantH = d > 260 ? undefined : Math.max(want, sim.rotorTopNear(h.x, h.y, 16) + (d > 60 ? RT.clear : 2), Math.min(T.low, RT.flareFrom * d / 260));
        fly(sim, h, H.at, v, dt, wantH);
        return;
      }
      H.near = sim.time;
      if (H.heading == null) H.heading = h.angle;
    }
    /* in it: moved about at a hover's pace, sideways if need be, the nose held; once established, its own small wander,
       by the pilot's hands */
    const sk = clamp(h.skill ?? .75, 0, 1), ph = hash01(serialOf(h), 3) * TAU, t = sim.time;
    const A = H.held ? lerp(RM.hover.wander[0], RM.hover.wander[1], sk) : 0, Az = H.held ? lerp(RM.hover.wanderZ[0], RM.hover.wanderZ[1], sk) : 0;
    const px = H.at.x + A * (.7 * DM.sin(t * .31 + ph) + .3 * DM.sin(t * .83 + 2 * ph)), py = H.at.y + A * (.7 * DM.sin(t * .37 + 3 * ph) + .3 * DM.sin(t * .71 + ph));
    const ex = px - h.x, ey = py - h.y, e = Math.hypot(ex, ey), v = Math.min(Math.max(RM.hover.pace, h.speed - T.decel * dt), e * .9);
    if (e > 1e-6) { h.x += ex / e * v * dt;h.y += ey / e * v * dt; }
    h.speed = v;
    h.angle += clamp(angleTo(h.angle, H.heading), -RM.hover.turn * dt, RM.hover.turn * dt);
    const wz = want + Az * DM.sin(t * .23 + 5 * ph);
    h.vz = clamp((wz - h.h) * 1.2, -T.sink * .6, T.climb * .6);h.h = Math.max(0, h.h + h.vz * dt);
    h.pitch *= .95;h.roll *= .95;
    if (!H.held && d < 1.5 && Math.abs(h.h - want) < 1 && h.speed < 1 && Math.abs(angleTo(h.angle, H.heading)) < .15) {
      H.held = sim.time;RM.stats.hovers++;
      say(sim, h, 'In the hover, ' + Math.round(h.h - wetAt(sim, h.x, h.y)) + ' m.');
    }
  }
  /* Away when its job is done: the route it was given, or up and round in a wide circle over where it was. */
  function leave(sim     , h     , after     ) {
    h.hover = null;
    if (h.state === 'DOWN' || h.state === 'GONE' || h.state === 'FALLING') return;
    const T       = h.type, route = after && after.route ? after.route : [{ x: h.x + DM.cos(h.angle) * 300, y: h.y + DM.sin(h.angle) * 300 }];
    const then = after && after.then || 'hold', opts = after && after.opts || { hold: { x: h.x, y: h.y, r: 450 } };
    /* (already above its low height it flies straight off: the lift would take it down to that height first) */
    if (h.h >= T.low - .5) { sim.rotorFly(h, route, then, opts);say(sim, h, 'Clear, on the way.'); }
    else sim.rotorLift(h, route, then, opts);
  }

  /* ---- a man off the ground: on a rope, on the cable, falling ------------------------------------------------------- */

  /* His height over the ground under him (m) while he hangs or falls, or 0. */
  const hung = (u     )         => { const r = u && (u.onRope || u.onCable); return r && r.z > 0 ? r.z : 0; };
  const hanging = (u     ) => !!(u && (u.onRope || u.onCable));
  /* The chest a shooter aims at, where he is (sim.js reads a target's aimZ before its posture): his height over the ground
     and his own build's chest (1.2 of the standard man's factor, physique.js). */
  const baseK = P.bodyK;
  function aimAt(sim     , u     , g        , z        ) { u.aimZ = g + z + 1.2 * (baseK ? baseK.call(sim, u) : 1); }
  /* Seen as high as he is: every eye, muzzle and aim point is his posture's height times bodyK (operations.js, sim.js), so
     his height goes in as a share of the factor. 1.2 is the chest the aim lays on: the round goes where he is, and the eye
     and the point others look at come out a little over him (EST; traverse.js's lift for a wall is the same idea, for
     the first two metres). */
  P.bodyK = function (u     ) {
    const k = baseK ? baseK.apply(this, arguments) : 1, z = hung(u);
    return z > 0 ? k + z / 1.2 : k;
  };
  const baseVol = P.bodyVolumes;
  if (baseVol) P.bodyVolumes = function (u     ) {
    const boxes = baseVol.apply(this, arguments), z = hung(u);
    if (!(z > 0)) return boxes;
    return boxes.map((b     ) => ({ ...b, z: (b.z || 0) + z }));
  };
  /* On a rope or the cable he does not fire, decide or walk: he looks about him, and holds on (as paratroopers.js holds a
     man under his canopy). */
  const baseThink = P.thinkUnit;
  P.thinkUnit = function (u     ) {
    if (hanging(u) && !u.dead) { u.path = []; if (this.perceive) this.perceive(u); return; }
    return baseThink.apply(this, arguments);
  };
  const baseShoot = P.shoot;
  P.shoot = function (u     , target      ) {
    if (hanging(u) && !u.vehicle) return;
    /* (Hot metal 7.37.8) a man who has taken a jet on keeps his weapon on it for its pass: his own fight's shots at men on
       the ground wait (a man alternating between the two, a tenth of a second each, swung back and forth between them
       and fired at neither) */
    if (u && u.jetUntil > this.time && !(target && target.rotor)) return;
    if (!(target && target.rotor && target.aimZ != null)) return baseShoot.apply(this, arguments);
    /* (Hot metal 7.37.8) a shot laid up at an aircraft leaves the muzzle at the muzzle's speed. The lay (sim.js
       laySolution) is a flat-fire lay: its speed along the ground and its rise over that, which for a man on a hillside
       is nearly the round's speed; laid at a jet 150 m up and 60 m on, the rise was 2.5 times the speed along the ground
       and the round left at 2,400 m/s. Kept in the direction it was laid, at the speed it was given along the ground. */
    const n0 = this.projectiles.length;
    const r = baseShoot.apply(this, arguments);
    for (let i = n0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (p.owner !== u.id) continue;
      p.air = true;
      const vh = Math.hypot(p.vx, p.vy), v = Math.hypot(p.vx, p.vy, p.vz);
      if (v > vh * 1.0001 && vh > 0) { const k = vh / v; p.vx *= k; p.vy *= k; p.vz *= k; }
    }
    return r;
  };
  const baseMove = P.movementFactor;
  P.movementFactor = function (u     ) {
    if (hanging(u)) return 0;
    return baseMove.apply(this, arguments);
  };
  /* A fall onto the ground hurts by how fast he meets it (blunt, as a hard landing does: paratroopers.js); into deep water
     less (EST: a fifth of the speed's harm below 15 m/s). Under 5 m/s (about 1.3 m) he lands on his feet.
     (Off his feet 7.78) This is the battle's one law for a body meeting the ground or a wall flat, so it is kept where the
     others read it (S.fallModel): the flight's landings (blast-throw.js), a body thrown or run into a wall (contact.ts).
     first: the part that meets it first, (s - 4) / 6; next and head: what follows it down past 10 and 12 m/s. */
  const FLAW      = Sim.fallModel = { safe: 5, first: [4, 6, 1.6], next: [10, 8, 1.4], head: [12, 9, 1.5], water: [15, .2] };
  function fallHurt(sim     , u     , v        , water         ) {
    if (!sim.addWound || u.dead) return;
    const s = water ? Math.max(0, v - FLAW.water[0]) + Math.min(v, FLAW.water[0]) * FLAW.water[1] : v;
    if (s < FLAW.safe) return;
    const k = hash01(u.id, Math.round(v * 10), 5);
    sim.addWound(u, 'legs', clamp((s - FLAW.first[0]) / FLAW.first[1], .1, FLAW.first[2]), 'blunt', s * s * 22, null);
    if (s > FLAW.next[0]) sim.addWound(u, k < .5 ? 'chest' : 'arms', clamp((s - FLAW.next[0]) / FLAW.next[1], .1, FLAW.next[2]), 'blunt', s * s * 18, null);
    if (s > FLAW.head[0] && k > .45) sim.addWound(u, 'brain', clamp((s - FLAW.head[0]) / FLAW.head[1], .1, FLAW.head[2]), 'blunt', s * s * 18, null);
  }
  /* Off a rope or the cable from where he is: falling (sim.rotorFalls, below, until he meets the ground or the water). */
  function letGo(sim     , h     , u     , why        ) {
    const z = hung(u);
    u.onCable = null;
    u.onRope = { h: h.id, rope: null, z, v: 0, vz: 0, t0: sim.time, fall: -1, falling: true, rate: 0 };
    const L = sim.rotorFalls || (sim.rotorFalls = []);
    if (!L.includes(u.id)) L.push(u.id);
    RM.stats.falls++;
    say(sim, h, 'A man is off the ' + why + ' at ' + Math.round(z) + ' m.');
  }
  function fallStep(sim     , dt        ) {
    const L = sim.rotorFalls;
    for (let i = 0; i < L.length; i++) {
      const u = sim.unitById(L[i]), O = u && u.onRope;
      if (!O || !O.falling) { L.splice(i--, 1); continue; }
      O.vz += 9.81 * dt;O.z -= O.vz * dt;O.rate = -O.vz;
      const g = groundAt(sim, u.x, u.y), w = wetAt(sim, u.x, u.y), floor = w > 1.3 ? w : 0;
      if (O.z > floor) { aimAt(sim, u, g, O.z); continue; }
      L.splice(i--, 1);
      u.onRope = null;u.aimZ = null;
      fallHurt(sim, u, O.vz, floor > 0);
      if (u.alive && !u.dead) { u.posture = floor > 0 ? 'stand' : 'crouch';u.path = [];u.intent = floor > 0 ? 'Fell into the water' : 'Fell: down hard'; }
      if (floor > 0 && u.ditchedAt == null) u.ditchedAt = sim.time;
    }
  }

  /* ---- the fast rope -------------------------------------------------------------------------------------------- */

  /* A place near `at` where it can hover and its ropes reach the ground with some to spare, clear and dry under each: the
     point itself, or the nearest on rings out to 40 m (as a pilot slides over to where the ropes reach). */
  function ropeSpot(sim     , h     , at                          , height        , len        , heading        ) {
    const T       = h.type, c = DM.cos(heading), s = DM.sin(heading);
    for (let rr = 0; rr <= 40; rr += 6) {
      const n = rr ? Math.max(6, Math.round(rr * TAU / 6)) : 1;
      for (let k = 0; k < n; k++) {
        const b = k / n * TAU, x = at.x + DM.cos(b) * rr, y = at.y + DM.sin(b) * rr;
        if (x < 6 || y < 6 || x > sim.map.w - 6 || y > sim.map.h - 6) continue;
        const z = hoverZ(sim, h, x, y, height);
        let ok = true;
        for (const r of T.ropes || []) {
          const fx = x + r.at[0] * c - r.at[1] * s, fy = y + r.at[0] * s + r.at[1] * c;
          if (z + r.at[2] - groundAt(sim, fx, fy) > len - RM.rope.spare || wetAt(sim, fx, fy) > .9 || sim.blocked && sim.blocked(fx, fy, .3)) { ok = false;break; }
        }
        if (ok) return { x, y };
      }
    }
    return null;
  }
  /* Put the men aboard down by fast rope near `at` (opts: at, height over the ground there (m), length (m), heading, men
     (ids: only these go; by default every man aboard who can), after: {route, then, opts} for when they are down). The aircraft goes to the hover there and the ropes go out when it
     is steady. False if it cannot (no ropes on this type, nobody aboard, nowhere near the ropes reach). */
  P.rotorRope = function (h     , opts      ) {
    if (!RM.on || !h || h.state === 'DOWN' || h.state === 'GONE' || h.state === 'FALLING' || h.state === 'WAITING') return false;
    const T       = h.type, o = opts || {}, R = T.ropes || [];
    if (!R.length || !h.men.length) return false;
    const at = o.at || (h.hover && h.hover.at) || { x: h.x, y: h.y };
    /* the short rope if it reaches from the bars at the hover asked for with some to spare, the long one if not */
    const bar = Math.max(...R.map((r) => r.at[2])), ask = o.height ?? RM.rope.hover;
    const len0 = o.length || (ask + bar + RM.rope.spare <= RM.rope.len[0] ? RM.rope.len[0] : RM.rope.len[1]);
    const height = Math.min(ask, len0 - bar - RM.rope.spare), heading = o.heading ?? (Math.hypot(at.x - h.x, at.y - h.y) > 20 ? DM.atan2(at.y - h.y, at.x - h.x) : h.angle);
    /* (On the rope 7.114) where no fast rope reaches the ground near it (a wood, wires, a roof under the hover lifts it too
       high), or where a rappel is asked for: the rappel's line, each man down it in his harness (rope.ts) */
    const RB = Sim.ropeBodyModel, rap = !!(RB && RB.on === true && RB.rappel && root.CinderRope);
    let len = len0, method = 'fast', spot = o.method === 'rappel' && rap ? null : ropeSpot(this, h, at, height, len0, heading);
    if (!spot && rap) { const s2 = ropeSpot(this, h, at, height, RB.rappel.len, heading); if (s2) { spot = s2; len = RB.rappel.len; method = 'rappel'; } }
    if (!spot) { say(this, h, 'Nowhere near it do the ropes reach the ground.'); return false; }
    this.rotorHover(h, spot, height, { heading, task: 'rope' });
    h.rope = { len, method, lands: []              , state: 'IN', since: this.time, until: 0, down: 0, falls: 0, after: o.after || null, dropped: null, done: null,
      only: Array.isArray(o.men) ? o.men.map((m     ) => (m && typeof m === 'object' ? m.id : m)) : null,
      ropes: R.map((r, k) => ({ k, door: r.key, at: r.at, men: []            , next: 0, foot: null        })) };
    addJob(this, h);
    /* (men going down its ropes in a Pristan battle: its door guns held, as for a landing) */
    if (h.gunsHold == null && pristan(this)) holdGuns(this, h, 'fast rope');
    RM.stats.ropes++;
    say(this, h, (method === 'rappel' ? 'Rappel: ' : 'Fast rope: ') + h.men.length + ' men, ' + R.length + (R.length > 1 ? (method === 'rappel' ? ' lines.' : ' ropes.') : (method === 'rappel' ? ' line.' : ' rope.')));
    return true;
  };
  /* Whoever aboard can go down a rope: not a man who cannot get up; and of those, the men it was told to put down. */
  const able = (u     ) => !!u && !u.dead && !u.incapacitated && !(u.injury && u.injury.out);
  const goes = (R     , id        ) => !R.only || R.only.includes(id);
  function ropeStep(sim     , h     , dt        ) {
    const R = h.rope;
    if (R.state === 'DONE') return;
    /* (Go round 7.123) round again for its hover, its ropes not yet out: they wait for it */
    if (GR.on && h.state === 'ENROUTE' && h.then === 'hover' && R.state === 'IN') return;
    if (h.state !== 'HOVER') {
      /* gone from the hover (down, or flown off): whoever is on a rope goes with the rope */
      for (const r of R.ropes) { for (const id of r.men) { const u = sim.unitById(id); if (u && u.onRope && !u.onRope.falling) letGo(sim, h, u, 'rope'); } r.men = []; }
      R.state = 'DONE';R.done = sim.time;
      return;
    }
    const gz = sim.rotorBase(h);
    if (R.state === 'IN') {
      if (!h.hover || !h.hover.held) return;
      /* steady: the crew chief throws the ropes; each lies where it falls under its bar */
      for (const r of R.ropes) {
        const top = toWorld(h, gz, r.at);
        r.foot = { x: clamp(top.x, 1, sim.map.w - 1), y: clamp(top.y, 1, sim.map.h - 1) };
      }
      /* (On the rope 7.114) each a body from its bar: down to the ground, the rest lying out from the aircraft's side */
      const CR = root.CinderRope, RB = Sim.ropeBodyModel;
      if (CR && RB && RB.on === true) {
        const c = DM.cos(h.angle), s = DM.sin(h.angle);
        for (const r of R.ropes) {
          const top = toWorld(h, gz, r.at), side = Math.sign(r.at[1]);
          const ox = side ? -s * side : -c, oy = side ? c * side : -s;
          r.body = CR.make(sim, top, R.len, ox, oy);r.topWas = { x: top.x, y: top.y, z: top.z };
        }
        R.bodies = true;
      }
      R.state = 'DEPLOY';R.until = sim.time + RM.rope.deploy;
      say(sim, h, 'Ropes out.');
      return;
    }
    if (R.bodies) bodiesStep(sim, h, R, gz, dt);
    if (R.state === 'DEPLOY') { if (sim.time < R.until) return; R.state = 'GO'; }
    for (const r of R.ropes) slideStep(sim, h, R, r, gz, dt);
    if (R.state === 'GO') {
      for (const r of R.ropes) {
        if (sim.time < r.next || r.men.length >= (R.method === 'rappel' ? 1 : RM.rope.perRope)) continue;
        const last = r.men.length ? sim.unitById(r.men[r.men.length - 1]) : null;
        if (last && last.onRope && ropeTop(sim, h, r, gz) - last.onRope.z < RM.rope.space) continue;
        /* the starboard door takes the men from the front of the cabin, the port door from the back (as they get out on the
           ground, rotorUnloadStep) */
        const order = r.at[1] >= 0 ? h.men : h.men.slice().reverse();
        const id = order.find((x        ) => goes(R, x) && able(sim.unitById(x)));
        if (id == null) continue;
        onTheRope(sim, h, r, sim.unitById(id), gz);
      }
      if (!h.men.some((x        ) => goes(R, x) && able(sim.unitById(x))) && R.ropes.every((r     ) => !r.men.length)) {
        R.state = 'CLEAR';R.until = sim.time + 2;
        say(sim, h, 'All down the ropes: ' + R.down + (R.falls ? ', ' + R.falls + ' fell.' : '.'));
      }
    } else if (R.state === 'CLEAR') {
      if (sim.time < R.until) return;
      /* the ropes let go: they lie where they hung */
      R.dropped = R.ropes.map((r     ) => ({ x: r.foot.x, y: r.foot.y, angle: h.angle + (r.at[1] >= 0 ? .5 : -.5), len: R.len }));
      R.state = 'DONE';R.done = sim.time;
      leave(sim, h, R.after);
    }
  }
  /* The rope's top over the ground under its foot (m). */
  function ropeTop(sim     , h     , r     , gz        ) { return toWorld(h, gz, r.at).z - groundAt(sim, r.foot.x, r.foot.y); }
  function onTheRope(sim     , h     , r     , u     , gz        ) {
    sim.rotorLetOff(h, u, { x: r.foot.x, y: r.foot.y });
    const g = groundAt(sim, r.foot.x, r.foot.y), z0 = Math.max(.5, toWorld(h, gz, r.at).z - g - RM.hoist.hang);
    /* his hands set his pace and how surely he holds it; fear under fire slows and loosens them (EST) */
    const hd = skillOf(sim, u, 'handling'), comp = skillOf(sim, u, 'composure'), fear = clamp(u.suppression || 0, 0, 1) * (1 - comp);
    const v = lerp(RM.rope.slide[0], RM.rope.slide[1], hd) * (u.weapon === 'MG' || u.weapon === 'AT' ? RM.rope.heavy : 1) * (1 - .25 * fear);
    const p = lerp(RM.rope.fall[0], RM.rope.fall[1], hd) * (1 + RM.rope.fear * fear) * (sim.timeOfDay === 'night' ? RM.rope.night : 1);
    const s = serialOf(h), k = hash01(sim.seed | 0, u.id, s, 7), k2 = hash01(sim.seed | 0, u.id, s, 11);
    /* half of those who fall miss the rope at the door; the rest lose it on the way down */
    const fall = k < p ? (k2 < .5 ? z0 : z0 * (.15 + .7 * k2)) : -1;
    /* (On the rope 7.114) on a rope that is a body, nothing settled at the door: he starts from the bar at rest, and whether
       he comes down as he means to is his hands', his boots', his weight's and the battle's (rope.ts slide) */
    const CR = root.CinderRope, RB = Sim.ropeBodyModel, body = !!(r.body && CR && RB && RB.on === true);
    if (!body) u.onRope = { h: h.id, rope: r.k, z: z0, v, vz: 0, t0: sim.time, fall, falling: false, rate: -v };
    else {
      const rap = h.rope && h.rope.method === 'rappel';
      u.onRope = { h: h.id, rope: r.k, z: z0, v: 0, vz: 0, t0: sim.time, fall: -1, falling: false, rate: 0,
        s: RM.hoist.hang, kg: CR.massOf(sim, u), method: rap ? 'rappel' : 'fast',
        want: rap ? lerp(RB.rappel.speed[0], RB.rappel.speed[1], hd) * (1 - .25 * fear) : v,
        hookUntil: rap ? sim.time + lerp(RB.rappel.hook[0], RB.rappel.hook[1], hd) : null, unhookUntil: null, short: 0, landedV: null };
      if (rap) RB.stats.rappelled++; else RB.stats.slid++;
    }
    u.posture = 'stand';u.path = [];u.goal = null;u.intent = 'On the rope';
    aimAt(sim, u, g, z0);
    r.men.push(u.id);r.next = sim.time + lerp(RM.rope.swing[0], RM.rope.swing[1], hd);
    RM.stats.roped++;
  }
  /* (On the rope 7.114) each rope's body a step: its top on the bar where the aircraft has it now */
  function bodiesStep(sim     , h     , R     , gz        , dt        ) {
    const CR = root.CinderRope;
    if (!CR) return;
    for (const r of R.ropes) {
      if (!r.body) continue;
      const top = toWorld(h, gz, r.at), was = r.topWas || top;
      CR.step(sim, r.body, was, top, dt);
      r.topWas = { x: top.x, y: top.y, z: top.z };
    }
  }
  const PT = { x: 0, y: 0, z: 0 };
  /* Where he is on the rope as it hangs: his boots at arc length s from the bar. */
  function placeOn(sim     , u     , O     , B     ) {
    const p = root.CinderRope.at(B, O.s, PT), g = groundAt(sim, p.x, p.y);
    O.z = Math.max(0, p.z - g);O.rate = -O.v;
    u.x = clamp(p.x, 1, sim.map.w - 1);u.y = clamp(p.y, 1, sim.map.h - 1);
    aimAt(sim, u, g, O.z);
  }
  function slideBody(sim     , h     , R     , r     , gz        , dt        ) {
    const CR = root.CinderRope, RB = Sim.ropeBodyModel, B = r.body, rap = R.method === 'rappel';
    for (let i = 0; i < r.men.length; i++) {
      const u = sim.unitById(r.men[i]), O = u && u.onRope;
      if (!O || O.falling) { r.men.splice(i--, 1); continue; }
      const down = !!(u.dead || u.incapacitated || !u.alive);
      /* hit and down on a fast rope, he lets go of it; in his harness on a rappel he stays on the line, held by it */
      if (down && !rap) { r.men.splice(i--, 1);R.falls++;letGo(sim, h, u, 'rope'); continue; }
      /* a rappeller hooking on at the door, and at the bottom unhooking */
      if (O.hookUntil != null && sim.time < O.hookUntil) { O.v = 0;placeOn(sim, u, O, B); continue; }
      if (O.unhookUntil != null) {
        if (sim.time < O.unhookUntil) { O.v = 0;O.s = B.touch;placeOn(sim, u, O, B); continue; }
      } else {
        /* the man below him: he keeps his distance over him */
        const below = i > 0 ? sim.unitById(r.men[i - 1]) : null, BO = below && below.onRope;
        let want = O.want;
        if (BO && BO.s != null && BO.s - O.s < RM.rope.space) want = Math.min(want, (BO.v || 0) * .8);
        const most = rap ? CR.rappelMost(sim, down ? null : u, B.len - O.s) : CR.fastMost(sim, u);
        CR.slide(O, O.kg || 100, want, B.touch - O.s, most, rap ? RB.rappel.land : RB.slide.land, dt);
        if (O.s < B.touch) { placeOn(sim, u, O, B); continue; }
        /* his boots on the ground: at the speed he has left, hurt as any fall hurts a man */
        O.s = B.touch;placeOn(sim, u, O, B);
        RB.stats.landed++;RB.stats.hardest = Math.max(RB.stats.hardest, O.v);
        /* (landing faster than he meant: his braking could not bring him down to it in what rope he had) */
        if (O.v > (rap ? RB.rappel.land : RB.slide.land) + .5) RB.stats.couldNot++;
        if (R.lands) R.lands.push([u.id, O.v]);
        if (O.v >= FLAW.safe) fallHurt(sim, u, O.v, false);
        O.landedV = O.v;
        if (rap && !down && u.alive) { O.unhookUntil = sim.time + lerp(RB.rappel.unhook[0], RB.rappel.unhook[1], skillOf(sim, u, 'handling'));O.v = 0; continue; }
      }
      /* down: crouched, and clear of the rope for the next man, out from the aircraft's side */
      r.men.splice(i--, 1);
      const foot = { x: u.x, y: u.y };
      u.onRope = null;u.aimZ = null;
      R.down++;
      if (rap) r.next = Math.max(r.next, sim.time + .5);
      if (u.alive) {
        const side = r.at[1] >= 0 ? 1 : -1, k = hash01(u.id, serialOf(h), 3), far = lerp(RM.rope.clear[0], RM.rope.clear[1], k);
        const away = toWorld(h, gz, [r.at[0] + (k - .5) * 5, r.at[1] + side * far, 0]);
        const to = sim.standable ? sim.standable({ x: clamp(away.x, 1, sim.map.w - 1), y: clamp(away.y, 1, sim.map.h - 1) }) : away;
        u.x = foot.x;u.y = foot.y;
        u.posture = 'crouch';u.goal = to;u.path = sim.pathTo ? sim.pathTo(u, to) : [];
        u.paceOrder = 'run';u.commitUntil = sim.time + 3;u.intent = rap ? 'Off the line: clear of it' : 'Off the rope: clear of it';u.landedAt = sim.time;
      }
      if (sim.rotorManOut) sim.rotorManOut(h, u);
    }
  }
  function slideStep(sim     , h     , R     , r     , gz        , dt        ) {
    if (!r.foot) return;
    if (r.body && R.bodies) { slideBody(sim, h, R, r, gz, dt); return; }
    const top = toWorld(h, gz, r.at), g = groundAt(sim, r.foot.x, r.foot.y), topZ = top.z - g;
    for (let i = 0; i < r.men.length; i++) {
      const u = sim.unitById(r.men[i]), O = u && u.onRope;
      if (!O || O.falling) { r.men.splice(i--, 1); continue; }
      /* hit and down on the rope, or his grip gone: he falls */
      if (u.dead || u.incapacitated || !u.alive || O.fall >= 0 && O.z <= O.fall) {
        r.men.splice(i--, 1);R.falls++;letGo(sim, h, u, 'rope');
        continue;
      }
      /* the man below him: he keeps his distance over him */
      const below = i > 0 ? sim.unitById(r.men[i - 1]) : null, bz = below && below.onRope ? below.onRope.z : -Infinity;
      const v = O.z - bz < RM.rope.space ? Math.min(O.v, below.onRope.v * .8) : O.v;
      O.z = Math.min(topZ - RM.hoist.hang, O.z - v * dt);O.rate = -v;
      /* along the rope as it hangs from the bar to its foot */
      const f = clamp(O.z / Math.max(1, topZ), 0, 1);
      u.x = clamp(r.foot.x + (top.x - r.foot.x) * f, 1, sim.map.w - 1);u.y = clamp(r.foot.y + (top.y - r.foot.y) * f, 1, sim.map.h - 1);
      if (O.z > 0) { aimAt(sim, u, g, O.z); continue; }
      /* down: crouched, and clear of the rope for the next man, out from the aircraft's side */
      r.men.splice(i--, 1);
      u.onRope = null;u.aimZ = null;u.x = r.foot.x;u.y = r.foot.y;
      R.down++;
      if (u.alive) {
        const side = r.at[1] >= 0 ? 1 : -1, k = hash01(u.id, serialOf(h), 3), far = lerp(RM.rope.clear[0], RM.rope.clear[1], k);
        const away = toWorld(h, gz, [r.at[0] + (k - .5) * 5, r.at[1] + side * far, 0]);
        const to = sim.standable ? sim.standable({ x: clamp(away.x, 1, sim.map.w - 1), y: clamp(away.y, 1, sim.map.h - 1) }) : away;
        u.posture = 'crouch';u.goal = to;u.path = sim.pathTo ? sim.pathTo(u, to) : [];
        u.paceOrder = 'run';u.commitUntil = sim.time + 3;u.intent = 'Off the rope: clear of it';u.landedAt = sim.time;
      }
      if (sim.rotorManOut) sim.rotorManOut(h, u);
    }
  }

  /* ---- the hoist ---------------------------------------------------------------------------------------------------- */

  /* The hoist's speed for its load (m/s): the published points, and between them in a line. */
  function liftSpeed(kg        )         {
    const [[k0, v0], [k1, v1]] = RM.hoist.lift;
    return clamp(v0 + (kg - k0) / (k1 - k0) * (v1 - v0), v1, v0);
  }
  /* Whether the rider sends a man up flat: one who cannot hold himself on a seat, or one who has been in cold water more than
     half an hour (cold.js says how long, coldImmersedFor; else the time since he went into the water here). */
  P.rotorLitterFor = function (rider     , u     )          {
    if (!u) return false;
    if (u.incapacitated || !u.alive || u.injury && u.injury.out) return true;
    const wet = this.coldImmersedFor ? this.coldImmersedFor(u) : u.ditchedAt != null ? this.time - u.ditchedAt : 0;
    return wet > RM.hoist.litterAfter;
  };
  /* Lift men into the aircraft by its hoist (target: a man, his id, or a list of them). opts: rider (who rides the hook down:
     by default the first pararescueman or medic aboard), height (m over the ground or water; 30 by default, 60 at most),
     device ('penetrator', taking up to three, or 'strop'), litter (true or false: by default the rider's choice for each
     man), heading, after (as rotorRope's). False if it cannot (no hoist, nobody to work it or ride it). */
  P.rotorHoist = function (h     , target     , opts      ) {
    if (!RM.on || !h || !h.type.hoist || h.state === 'DOWN' || h.state === 'GONE' || h.state === 'FALLING' || h.state === 'WAITING') return false;
    const o = opts || {};
    const list = (Array.isArray(target) ? target : [target]).map((t     ) => (t && typeof t === 'object' ? t.id : t)).filter((id     ) => id != null && this.unitById(id));
    if (!list.length) return false;
    const eng = h.crew[2];
    if (!eng || eng.out) { say(this, h, 'Nobody to work the hoist.'); return false; }
    const rid = o.rider != null ? (typeof o.rider === 'object' ? o.rider.id : o.rider) : null;
    const aboard = h.men.map((id        ) => this.unitById(id)).filter(able);
    const rider = rid != null ? this.unitById(rid) : aboard.find((u     ) => u.tradeMed === 'pj') || aboard.find((u     ) => u.weapon === 'MEDIC') || null;
    if (!rider || rider.aboardHost !== h) { say(this, h, 'Nobody aboard to ride the hoist.'); return false; }
    const height = clamp(o.height ?? RM.hoist.hover, 8, RM.hoist.top);
    h.hoist = { targets: list, lifted: []            , rider: rider.id, device: o.device || 'penetrator', litter: o.litter ?? null, height,
      phase: 'POSITION', since: this.time, until: 0, out: 0, load: []            , hung: []            , lifts: []         , cur: null       , after: o.after || null };
    addJob(this, h);
    RM.stats.hoists++;
    const first = this.unitById(list[0]), T       = h.type;
    this.rotorHover(h, first, height, { task: 'hoist', track: first.id, offset: [T.hoist [0], T.hoist [1]], heading: o.heading });
    say(this, h, 'Hoist: ' + list.length + (list.length > 1 ? ' men' : ' man') + ' to come up.');
    return true;
  };
  function hoistStep(sim     , h     , dt        ) {
    const Q = h.hoist, T       = h.type;
    if (Q.phase === 'DONE') return;
    /* (Go round 7.123) round again for its hover with nobody on the cable: the hoist waits for it */
    if (GR.on && h.state === 'ENROUTE' && h.then === 'hover' && !Q.hung.length) return;
    if (h.state !== 'HOVER') {
      /* down, or forced away: the engineer cuts the cable rather than drag men through what is under it */
      for (const id of Q.hung) { const u = sim.unitById(id); if (u && u.onCable) letGo(sim, h, u, 'cable'); }
      Q.hung = [];Q.phase = 'DONE';
      return;
    }
    const gz = sim.rotorBase(h), boom = toWorld(h, gz, T.hoist ), foot = { x: clamp(boom.x, 1, sim.map.w - 1), y: clamp(boom.y, 1, sim.map.h - 1) };
    const g = groundAt(sim, foot.x, foot.y), wet = wetAt(sim, foot.x, foot.y);
    /* in the water a man is in it to his shoulders; on the ground, on it; at the door, hanging under the boom */
    const bottom = wet > 1.3 ? wet - 1.3 : 0, door = boom.z - g - RM.hoist.hang;
    const place = (z        , rate        ) => {
      for (const id of Q.hung) {
        const u = sim.unitById(id);
        if (!u || !u.onCable) continue;
        u.x = foot.x;u.y = foot.y;u.onCable.z = Math.max(0, z);u.onCable.rate = rate;
        aimAt(sim, u, g, Math.max(0, z));
      }
    };
    switch (Q.phase) {
      case 'POSITION': {
        while (Q.targets.length && !sim.unitById(Q.targets[0])) Q.targets.shift();
        const tgt = sim.unitById(Q.targets[0]);
        if (!tgt || tgt.aboardHost) { Q.targets.shift(); if (!Q.targets.length) { Q.phase = 'DONE';leave(sim, h, Q.after); } else h.hover.track = Q.targets[0]; break; }
        if (!h.hover || !h.hover.held || Math.hypot(tgt.x - foot.x, tgt.y - foot.y) > 3) break;
        const rider = sim.unitById(Q.rider);
        if (!rider || rider.dead || rider.aboardHost !== h) { say(sim, h, 'Nobody to ride the hoist.');Q.phase = 'DONE';leave(sim, h, Q.after);break; }
        /* the rider on the hook, out of the door */
        sim.rotorLetOff(h, rider, foot);
        rider.onCable = { h: h.id, z: door, rate: 0, role: 'rider', litter: false };
        rider.posture = 'stand';rider.path = [];rider.goal = null;rider.intent = 'Riding the hoist down';
        Q.hung = [rider.id];Q.out = 0;Q.phase = 'DOWN';
        Q.cur = { target: tgt.id, at: sim.time, height: Math.round(door - bottom), wet: wet > 1.3, litter: false, down: 0, hook: 0, up: 0, in: 0, men: 0 };
        say(sim, h, 'Rider going down, ' + Math.round(door - bottom) + ' m.');
        break;
      }
      case 'DOWN': {
        Q.out += RM.hoist.down * dt;
        const z = Math.max(bottom, door - Q.out);
        place(z, -RM.hoist.down);
        /* all the cable out and short of him: the rider comes back up, and he is left for another way */
        if (z > bottom && Q.out >= RM.hoist.cable) {
          say(sim, h, 'The cable will not reach him.');
          Q.targets = Q.targets.filter((id        ) => id !== Q.cur.target);Q.cur.short = true;Q.load = [];Q.phase = 'UP';
          break;
        }
        if (z > bottom) break;
        Q.cur.down = sim.time - Q.cur.at;
        /* at him: who goes up on this lift, how, and how long the hooking up takes */
        const rider = sim.unitById(Q.rider), tgt = sim.unitById(Q.cur.target);
        const flat = Q.litter ?? sim.rotorLitterFor(rider, tgt);
        const load = [tgt];
        if (!flat && Q.device === 'penetrator') for (const id of Q.targets) {
          if (load.length >= RM.hoist.seats - 1) break;
          const v = sim.unitById(id);
          if (v && v !== tgt && !v.aboardHost && Math.hypot(v.x - tgt.x, v.y - tgt.y) < RM.hoist.reach && !(Q.litter ?? sim.rotorLitterFor(rider, v))) load.push(v);
        }
        const hd = rider ? skillOf(sim, rider, 'handling') : .5;
        const t = flat ? lerp(RM.hoist.litter[0], RM.hoist.litter[1], hd) * (Q.cur.wet ? RM.hoist.litterWet : 1) : lerp(RM.hoist.hook[0], RM.hoist.hook[1], hd) * (Q.cur.wet ? RM.hoist.wet : 1);
        for (const v of load) {
          v.onCable = { h: h.id, z: bottom, rate: 0, role: 'load', litter: flat };
          v.path = [];v.goal = null;if (v.alive) v.intent = flat ? 'Being strapped into the litter' : 'Being hooked on';
          Q.hung.push(v.id);
        }
        Q.load = load.map((v     ) => v.id);Q.cur.litter = flat;Q.cur.men = load.length;
        Q.phase = 'HOOK';Q.until = sim.time + t;
        /* on the hook he goes where the hook goes: the hover is held where it is now, not followed after him */
        if (h.hover) h.hover.track = null;
        say(sim, h, flat ? 'Litter: strapping him in.' : load.length > 1 ? 'Hooking on ' + load.length + '.' : 'Hooking him on.');
        break;
      }
      case 'HOOK': {
        place(bottom, 0);
        if (sim.time < Q.until) break;
        Q.cur.hook = sim.time - Q.cur.at - Q.cur.down;
        Q.phase = 'UP';
        /* out of the water: cold.js judges what the lift does to a man long in it (circum-rescue collapse) */
        for (const id of Q.load) {
          const v = sim.unitById(id);
          if (!v) continue;
          if (sim.coldHoisted) sim.coldHoisted(v, { h, litter: Q.cur.litter, wet: Q.cur.wet });
          if (v.alive) v.intent = Q.cur.litter ? 'Going up in the litter' : 'Going up on the hoist';
        }
        say(sim, h, 'Up.');
        break;
      }
      case 'UP': {
        const kg = RM.hoist.rider + Q.load.length * RM.hoist.man + (Q.cur.litter ? RM.hoist.litterKg : 0);
        const v = liftSpeed(kg) * (Q.cur.litter ? RM.hoist.litterUp : 1);
        Q.out = Math.max(0, Q.out - v * dt);
        const z = Math.max(bottom, door - Q.out);
        place(z, v);
        if (Q.out > 0) break;
        Q.cur.up = sim.time - Q.cur.at - Q.cur.down - Q.cur.hook;
        Q.phase = 'IN';Q.until = sim.time + lerp(RM.hoist.inDoor[0], RM.hoist.inDoor[1], clamp(h.skill ?? .75, 0, 1)) + (Q.cur.litter ? RM.hoist.litterIn : 0);
        break;
      }
      case 'IN': {
        place(door, 0);
        if (sim.time < Q.until) break;
        /* swung in at the door: on the floor, the rider with them */
        for (const id of Q.load) {
          const v = sim.unitById(id);
          if (!v) continue;
          v.onCable = null;v.aimZ = null;
          if (v.swimming) v.swimming = false;
          /* (a dead man is brought in too, though he has no seat) */
          if (!sim.rotorBoard(h, v)) { if (sim.putAboard) sim.putAboard(v, h); if (!h.men.includes(v.id)) h.men.push(v.id); }
          Q.lifted.push(v.id);RM.stats.lifted++;
        }
        const rider = sim.unitById(Q.rider);
        if (rider) {
          rider.onCable = null;rider.aimZ = null;
          if (!sim.rotorBoard(h, rider)) { if (sim.putAboard) sim.putAboard(rider, h); if (!h.men.includes(rider.id)) h.men.push(rider.id); }
        }
        Q.cur.in = sim.time - Q.cur.at - Q.cur.down - Q.cur.hook - Q.cur.up;Q.cur.total = sim.time - Q.cur.at;
        Q.lifts.push(Q.cur);Q.hung = [];Q.load = [];Q.out = 0;
        say(sim, h, 'In: ' + Q.lifted.length + ' up.');
        Q.targets = Q.targets.filter((id        ) => !Q.lifted.includes(id) && sim.unitById(id) && !sim.unitById(id).aboardHost);
        if (Q.targets.length && sim.unitById(Q.rider) && !sim.unitById(Q.rider).dead) { h.hover.track = Q.targets[0];h.hover.held = null;Q.phase = 'POSITION'; }
        else { Q.phase = 'DONE';say(sim, h, 'All aboard.');leave(sim, h, Q.after); }
        break;
      }
    }
  }

  /* ---- what is down in Pristan: the crew, the water, what floats ------------------------------------------------------ */

  /* Deep water under it where it meets the water (m), or 0. */
  function ditchDepth(sim     , h     )         { const w = wetAt(sim, h.x, h.y); return w > RM.sink.depth ? w : 0; }
  /* A falling aircraft over deep water in a Pristan battle meets the water's surface. */
  function waterImpact(sim     , h     )          {
    if (!pristan(sim)) return false;
    const w = wetAt(sim, h.x, h.y);
    return w > RM.sink.depth && h.h <= w;
  }
  /* (The rotor's own speed 7.204: read by a fall flown on its forces, rotor-pilot.ts) */
  P.rotorWaterImpact = function (h     ) { return waterImpact(this, h); };
  /* Where a seat in the cabin is over the ground (the passengers sit down the walls, seatAt). */
  function seatPoint(sim     , h     , i        ) {
    const [sx, sy] = seatAt(i, h.kind), w = toWorld(h, sim.rotorBase(h), [sx, sy, 0]);
    return { x: clamp(w.x, 1, sim.map.w - 1), y: clamp(w.y, 1, sim.map.h - 1) };
  }
  /* Where a crew member sits: the pilots in the cockpit, side by side; the engineer and the gunners at their guns. */
  function crewSeat(h     , c     )                   {
    const ck = partOf(h, 'cockpit');
    if ((c.role === 'commander' || c.role === 'pilot' || c.role === 'operator') && ck) return [clamp(c.seat[0], ck.x[0] + .4, ck.x[1] - .7), c.seat[1]];
    return [c.seat[0], c.seat[1]];
  }
  /* A man in deep water where the aircraft ditched: upright in it, swimming is cold.js's (Pristan's swimmers). */
  function intoWater(sim     , u     ) {
    u.ditchedAt = sim.time;
    if (!u.alive) return;
    u.posture = 'stand';u.path = [];u.goal = null;u.intent = 'In the water';
  }
  /* The crew of a downed aircraft as men, where they sat, with what the impact did to them by their seats and what rounds
     had done before it (a crew member already hit is hurt as a man hit is). Our side's are aircrew by their trade
     (trades.js); the hook rotorCrewMade(h, u, crew) is for whoever kits them further (cold.js: life vests, radios). */
  P.rotorCrewOut = function (h     , sev                       , before          , wet        ) {
    const key = h.callsign + ' CREW', gz = this.rotorBase(h), s0 = serialOf(h);
    if (this.squads && !this.squads.some((q     ) => q.key === key))
      this.squads.push({ key, team: h.team, type: 'ASSAULT', initial: h.crew.length, index: this.squads.filter((q     ) => q.team === h.team).length, aggression: .6, flankSign: 1, campaignName: 'the crew of ' + h.callsign });
    h.crew.forEach((c     , i        ) => {
      /* (In the seat) a man seated in it all along is let out where he sat, with what happened to him aboard; the fall on
         him by his seat */
      const sat = c.unit != null ? this.unitById(c.unit) : null;
      if (sat && sat.rotorSeated === h.id) {
        const [sx, sy] = crewSeat(h, c), sw = toWorld(h, gz, [sx, sy, 0]);
        let sp      = { x: clamp(sw.x, 1, this.map.w - 1), y: clamp(sw.y, 1, this.map.h - 1) };
        if (!wet && this.blocked && this.blocked(sp.x, sp.y, .3) && this.standable) sp = this.standable(sp);
        sat.rotorSeated = null; sat.editorRemoved = false; sat.alive = !sat.dead && !sat.incapacitated; sat.x = sp.x; sat.y = sp.y;
        sat.intent = 'Out of the wreck'; c.out = true; RM.stats.crews++;
        const ss = sev(c.role === 'commander' || c.role === 'pilot' || c.role === 'operator' ? RM.crew.seat : 1);
        if (!sat.dead) {
          if (ss >= 1.9) { if (this.incapacitate) this.incapacitate(sat, true, 'killed when the helicopter came down'); }
          else if (ss > 0 && this.addWound) { this.addWound(sat, 'legs', ss, 'blast', 0, null); if (ss > .8) this.addWound(sat, 'chest', ss * .45, 'blast', 0, null); }
        }
        if (wet) intoWater(this, sat);
        if (this.rotorCrewMade) this.rotorCrewMade(h, sat, c);
        return;
      }
      if (c.unit != null || !this.newInfantry) return;
      const [cx, cy] = crewSeat(h, c), w = toWorld(h, gz, [cx, cy, 0]);
      let p      = { x: clamp(w.x, 1, this.map.w - 1), y: clamp(w.y, 1, this.map.h - 1) };
      if (!wet && this.blocked && this.blocked(p.x, p.y, .3) && this.standable) p = this.standable(p);
      const u = this.newInfantry(h.team, 'RIFLE', key, p);
      if (!u) return;
      c.unit = u.id;c.out = true;
      if (h.team === 0 && this.tradeDress) this.tradeDress(u, 'aircrew', 'RIFLE', 700 + s0 * 8 + i, { lead: i === 0, name: 'the crew of ' + h.callsign });
      u.rotorCrewOf = h.id;u.crewRole = c.role;u.intent = 'Out of the wreck';
      RM.stats.crews++;
      /* a round's work before it came down */
      if (before[i] > 0 && this.addWound) this.addWound(u, hash01(s0, i, 13) < .5 ? 'chest' : 'arms', clamp(before[i] * .9, .2, 1.4), 'gunshot', 0, null);
      /* the impact, by his seat */
      const s = sev(c.role === 'commander' || c.role === 'pilot' || c.role === 'operator' ? RM.crew.seat : 1);
      if (s >= 1.9) { if (this.incapacitate) this.incapacitate(u, true, 'killed when the helicopter came down'); }
      else if (s > 0 && this.addWound) {
        this.addWound(u, 'legs', s, 'blast', 0, null);
        if (s > .8) this.addWound(u, 'chest', s * .45, 'blast', 0, null);
      }
      if (wet) intoWater(this, u);
      if (this.rotorCrewMade) this.rotorCrewMade(h, u, c);
    });
    if (this.menMoved) this.menMoved();
  };
  /* The ditching itself: it floats a moment on its belly, its cabin filling; the water puts out what was alight (EST); and
     the first of what floats comes out of it. */
  function ditch(sim     , h     , depth        ) {
    h.sink = { at: sim.time, depth, roll0: h.roll || 0, side: (h.roll || 0) < 0 ? -1 : 1, turned: false, bed: false };
    h.h = Math.max(0, depth - RM.sink.draught);h.fire = 0;h.leak = 0;
    const W = sim.rotorWrecks || (sim.rotorWrecks = []);
    if (!W.includes(h.id)) W.push(h.id);
    RM.stats.ditched++;
    shed(sim, h, RM.debris.first + Math.floor((h.impactV || 0) / RM.debris.per));
  }
  /* What floats out of a ditched aircraft, and how much it holds up (kg of buoyancy, EST: a man clinging needs a few kg to
     keep his face out; a life vest gives about 16). */
  const FLOATS = [
    { kind: 'panel', label: 'a floor panel', w: 1.2, d: .6, buoy: 14 },
    { kind: 'cushion', label: 'a seat cushion', w: .5, d: .45, buoy: 6 },
    { kind: 'bag', label: 'a kit bag', w: .7, d: .35, buoy: 9 },
    { kind: 'trim', label: 'a cabin trim panel', w: 1, d: .5, buoy: 4 },
    { kind: 'case', label: 'a sealed case', w: .6, d: .4, buoy: 20 },
    { kind: 'cowl', label: 'a piece of cowling', w: 1.4, d: .7, buoy: 10 },
  ];
  RM.floats = FLOATS;
  function shed(sim     , h     , n        ) {
    const L = sim.rotorDebris || (sim.rotorDebris = []), gz = sim.rotorBase(h), s = serialOf(h);
    for (let i = 0; i < n; i++) {
      const j = L.length, k = hash01(s, j, 17), F = FLOATS[Math.floor(k * FLOATS.length) % FLOATS.length];
      const p = toWorld(h, gz, [lerp(-3, 4, hash01(s, j, 29)), (hash01(s, j, 31) - .5) * 5, 0]);
      L.push({ id: 'debris-' + (j + 1), from: h.id, kind: F.kind, label: F.label, w: F.w, d: F.d, buoy: F.buoy,
        x: clamp(p.x, 0, sim.map.w), y: clamp(p.y, 0, sim.map.h), angle: k * TAU, at: sim.time, vx: 0, vy: 0, aground: false, held: null });
    }
    RM.stats.debris += n;
  }
  /* The current where a thing floats: the river's flow (waters.js), the body it is in. */
  function flowAt(sim     , x        , y        )                           {
    for (const b of sim.waterBodies || []) if (b.flow && b.depthAt && b.depthAt(x, y) > 0) return b.flow;
    return { x: 0, y: 0 };
  }
  function waterStep(sim     , dt        ) {
    /* the wrecks: over, and down */
    const W = sim.rotorWrecks || [];
    for (let i = 0; i < W.length; i++) {
      const h = sim.rotorById(W[i]), S = h && h.sink;
      if (!S) { W.splice(i--, 1); continue; }
      const t = sim.time - S.at, f = smooth(t / RM.sink.roll), g = smooth((t - 4) / RM.sink.bed);
      h.roll = S.roll0 + (S.side * Math.PI - S.roll0) * f;
      h.h = Math.max(0, S.depth - RM.sink.draught) * (1 - g);
      if (!S.turned && f >= .5) { S.turned = true;shed(sim, h, RM.debris.turned);say(sim, h, 'It has turned over.'); }
      if (!S.bed && g >= 1) { S.bed = true;shed(sim, h, RM.debris.bed);say(sim, h, 'It is on the bottom in ' + S.depth.toFixed(1) + ' m of water.');W.splice(i--, 1); }
    }
    /* what floats: on the current, slower where the water is shallow, a little with the wind; aground where it is too
       shallow to float */
    const wind = sim.wind || { x: 0, y: 0 };
    for (const D of sim.rotorDebris || []) {
      if (D.aground || D.gone) continue;
      /* carried off the map */
      if (D.x <= 0 || D.y <= 0 || D.x >= sim.map.w || D.y >= sim.map.h) { D.gone = true; continue; }
      const w = wetAt(sim, D.x, D.y);
      if (w < RM.debris.aground) { D.aground = true;D.vx = 0;D.vy = 0;continue; }
      const fl = flowAt(sim, D.x, D.y), slow = clamp(w / 2, .3, 1), k = Math.min(1, dt * .5);
      D.vx += (fl.x * RM.debris.drift * slow + (wind.x || 0) * RM.debris.wind - D.vx) * k;
      D.vy += (fl.y * RM.debris.drift * slow + (wind.y || 0) * RM.debris.wind - D.vy) * k;
      D.x = clamp(D.x + D.vx * dt, 0, sim.map.w);D.y = clamp(D.y + D.vy * dt, 0, sim.map.h);
      D.angle += D.vx * .04 * dt;
    }
  }

  /* ---- what others ask of the aircraft ----------------------------------------------------------------------------------- */

  /* Each aircraft as a sound that goes on (design 5.4: Life's ears poll it): where, how loud at 1 m, low-pitched; whose,
     what it is doing, how high over the ground (m) and how fast (m/s), for an ear that can tell one passing from one
     coming down near it. */
  P.rotorSoundSources = function () {
    const out        = [];
    for (const h of this.rotors || []) {
      if (!live(h) && h.state !== 'FALLING') continue;
      /* (the airbase 7.23) a rotor standing still makes no sound; one running up or down, less by 30 dB at a tenth of its
         speed (its noise goes about as the sixth power of the tip's speed, EST: 60 log10 of the share) */
      const spin = spinOf(this, h);
      if (spin <= .02) continue;
      const ground = h.state === 'LANDED' || h.state === 'UNLOADING' || h.state === 'BOARDING' || h.state === 'STARTING' || h.state === 'STOPPING';
      const work = (h.state === 'HOVER' || h.state === 'LIFTING' ? RM.sound.hover : ground ? RM.sound.ground : 0) + (spin < 1 ? 60 * Math.log10(spin) : 0);
      out.push({ x: h.x, y: h.y, z: this.rotorBase(h) + 2, L1: (RM.sound[h.kind] ?? RM.sound.default) + work, low: true, id: h.id, kind: 'rotor',
        team: h.team, state: h.state, h: h.h, speed: h.speed });
    }
    return out;
  };

  /* ---- (Riders 7.113) the men in the seats ride it ---------------------------------------------------------------
     Each man in a seat of the cabin rides the aircraft as a man rides a hull, a lorry's bench or the AEW's cabin
     (aboard.ts rideStep): his trunk a pendulum on his hips held up by his muscles, his head another on his neck, his
     bounce on the seat, all driven by what his seat feels (rotorFelt at his hips). Till now the page alone moved him: his
     trunk a spring of its own (cabin.ts, 1.5 Hz), driven by a follower of the cabin's drawn path, and the battle had him
     bolted upright. His place: his seat's (seatAt), his hips AB.bench.hip over its pan (the cabin's own description where
     the type has one: its floor and its seat's pan; else the pan 0.4 m over its gear's height, EST), facing in across the
     cabin. His state is the battle's man's: dead, out (knocked out, incapacitated, unconscious by his blood and shock),
     wounded (a wound on him) or able; his muscles and his bracing are aboard.ts's. Kept by seat in h.ride, made again
     when another man sits there. Off (S.rotorRideModel), nobody rides: the cabin draws them sat still. */
  const RIDE = Sim.rotorRideModel || (Sim.rotorRideModel = {});
  if (RIDE.on === undefined) RIDE.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('rotorRideModel')) L.push('rotorRideModel');
  }
  RIDE.pan = .4;
  RIDE.stats = RIDE.stats || { men: 0, steps: 0, still: 0 };
  const RSITE      = { x: 0, y: 0, z: 0, face: 0, how: 'sit', drive: false, hold: false, stoop: 0, mount: null, kind: 'seat' };
  function riderCondition(sim     , u     )         {
    if (u.dead) return 'Dead';
    if (u.incapacitated || u.injury && u.injury.out || u.vitals && sim.conscious && !sim.conscious(u)) return 'Unconscious';
    return u.wounds && u.wounds.length ? 'Wounded' : 'Able';
  }
  /* where the man in seat i sits, into RSITE: his hips in the frame and the way he faces (rad from the nose to the right) */
  RT.riderSite = function (sim     , h     , i        , o      )      {
    const AB = Sim.aboardModel, s = seatAt(i, h.kind), C = RT.cabins[h.kind], side = s[1] < 0 ? -1 : 1, row = C && C.rows && C.rows.length ? C.rows[i % C.rows.length] : null;
    o = o || RSITE;
    o.x = s[0]; o.y = s[1];
    o.z = (C ? C.floor + C.seat.pan : (h.type.gearH || .6) + RIDE.pan) + (AB && AB.bench ? AB.bench.hip : .09);
    o.face = row ? DM.atan2(row.fy, row.fx) : -side * Math.PI / 2; o.how = 'sit'; o.drive = false; o.hold = false; o.stoop = 0; o.mount = null;
    return o;
  };
  function ridersStep(sim     , dt        )       {
    const AB = Sim.aboardModel;
    if (RIDE.on !== true || !AB || AB.on !== true || !sim.rideStep || !(dt > 0)) return;
    let men = 0;
    for (const h of sim.rotors) {
      const Rd = h.ride;
      if (!Rd || h.state === 'GONE' || h.state === 'WAITING') continue;
      const F = h.felt, still = !!F && F.n > 2 && Math.abs(F.ax) + Math.abs(F.ay) + Math.abs(F.az) + Math.abs(F.ex) + Math.abs(F.ey) + Math.abs(F.ez) + Math.abs(F.wx) + Math.abs(F.wy) + Math.abs(F.wz) < 1e-6;
      for (let i = 0; i < h.seats.length; i++) {
        const id = h.seats[i];
        if (id == null) { Rd[i] = null; continue; }
        const u = sim.unitById(id);
        if (!u) { Rd[i] = null; continue; }
        let c = Rd[i];
        if (!c || c.unitId !== id) c = Rd[i] = { unitId: id, condition: 'Able', passenger: false, ride: null, _rideB: null };
        c.condition = riderCondition(sim, u);
        men++;
        /* (an aircraft standing still, and he at rest in it as his state has him: as he is) */
        const R = c.ride;
        if (still && R && AB.toneFor && Math.abs(R.thv) + Math.abs(R.phv) + Math.abs(R.alv) + Math.abs(R.bev) + Math.abs(R.sv) < 1e-3 && Math.abs(AB.toneFor(c, R) - R.tone) < .01) {
          const p = R.p; p[0] = R.th; p[1] = R.ph; p[2] = R.al; p[3] = R.be; p[4] = R.s; RIDE.stats.still++; continue;
        }
        /* (To scale 7.153) under the cabin's ceiling he fits sat up or bows, by his own body (aboard.ts bowUnder): the
           H-60's is 1.37 m over its floor, and a man of 1.78 m on its seats in his helmet hunches some ten degrees under
           it, as men do in one */
        const site = RT.riderSite(sim, h, i), CC = RT.cabins[h.kind];
        if (CC && CC.ceil != null && AB.bowUnder) site.stoop = AB.bowUnder(CC.ceil, site.z, AB.crownOf(c._rideB, c.unitId != null && sim.unitById ? sim.unitById(c.unitId) : null));
        sim.rideStep(h, c, site, dt);
        RIDE.stats.steps++;
      }
    }
    RIDE.stats.men = men;
  }
  RT.ridersStep = ridersStep;

  /* ---- the engine's systems ---------------------------------------------------------------------------------------- */

  /* (Riders 7.113) each aircraft's motion over the step, after everything that moves it: its forces and its pilot
     (rotors.fly), a man's own hands (rotors.hands), the seats (rotors.seat), the ropes (rotors.rope); then the men in
     its seats ride it */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'rotors.felt',
    reads: ['rotors'], writes: ['rotors.felt'],
    phase: 'end', after: ['rotors.fly', 'rotors.hands', 'rotors.seat', 'rotors.rope'],
    when: (sim     ) => RT.on === true && RIDE.on === true && !!sim.rotors && sim.rotors.length > 0,
    run(sim     , dt        ) { for (const h of sim.rotors) { if (h.state === 'GONE' || h.state === 'WAITING') { if (h.felt) h.felt.n = 0; continue; } feltStep(sim, h, dt); } },
  });
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'rotors.ride',
    reads: ['rotors.felt', 'rotors', 'units.body'], writes: ['rotors.ride'],
    phase: 'end', after: ['rotors.felt'],
    when: (sim     ) => RT.on === true && RIDE.on === true && !!sim.rotors && sim.rotors.length > 0,
    run(sim     , dt        ) { ridersStep(sim, dt); },
  });

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'rotors.fly',
    reads: ['rotors', 'units.position', 'objects', 'trees'], writes: ['rotors', 'units.position', 'projectiles'],
    phase: 'end',
    when: (sim     ) => RT.on === true && !!sim.rotors && sim.rotors.length > 0,
    run(sim     , dt        ) { sim.rotorsStep(dt); },
  });
  /* (Pristan 7.10) the ropes and the hoist's cable, and the men on them or falling from them, after the aircraft have
     moved: only where one was ordered */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'rotors.rope',
    reads: ['rotors', 'units.position'], writes: ['rotors', 'units.position', 'units.body'],
    phase: 'end', after: ['rotors.fly'],
    when: (sim     ) => RM.on === true && (!!sim.rotorJobs && sim.rotorJobs.length > 0 || !!sim.rotorFalls && sim.rotorFalls.length > 0),
    run(sim     , dt        ) {
      const J = sim.rotorJobs || [];
      for (let i = 0; i < J.length; i++) {
        const h = sim.rotorById(J[i]);
        if (h && h.rope && h.rope.state !== 'DONE') ropeStep(sim, h, dt);
        if (h && h.hoist && h.hoist.phase !== 'DONE') hoistStep(sim, h, dt);
        if (!h || (!h.rope || h.rope.state === 'DONE') && (!h.hoist || h.hoist.phase === 'DONE')) J.splice(i--, 1);
      }
      if (sim.rotorFalls && sim.rotorFalls.length) fallStep(sim, dt);
    },
  });
  /* (Pristan 7.10) a ditched aircraft going down, and what floats out of it drifting: a Pristan battle's, ten times a
     second */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'rotors.water',
    reads: ['rotors', 'water'], writes: ['rotors', 'rotors.debris'],
    phase: 'end', after: ['rotors.fly', 'rotors.rope'], every: .1,
    when: (sim     ) => RM.on === true && (!!sim.rotorWrecks && sim.rotorWrecks.length > 0 || !!sim.rotorDebris && sim.rotorDebris.length > 0),
    run(sim     , dt        ) { waterStep(sim, dt); },
  });

  root.CinderRotors = { TYPES, handOf, hubOf, sweepOf, axisOf, nacelleOf, model: RT, ropeModel: RM, strikes, seatAt, toLocal, toWorld, burstOn, cabins: RT.cabins, cabinView: RT.cabinView, volHit, hoverZ, liftSpeed };
  if (typeof module !== 'undefined') module.exports = root.CinderRotors;
})(typeof globalThis !== 'undefined' ? globalThis : this);

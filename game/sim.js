/* GENERATED from src/sim.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cinderline: deterministic, renderer-independent tactical simulation. Units: metres, seconds. */
/* Its transcendentals (exp, log, sin, cos, tan, atan2 ...) are the deterministic maths kit's, CinderDMath (dmath.js),
   and a sort whose comparator draws dice is CinderDSort's (dsort.js), so that one seed is one battle in the page and in
   Node alike (Stage 2's M0; UPDATE-LIVING-2.md). index.html loads both first, the workers load index.html's list, and
   here Node loads them for the tests that load sim.js by name. */
if (typeof CinderDMath === 'undefined' && typeof require === 'function' && typeof module === 'object') require('./dmath.js');
if (typeof CinderDSort === 'undefined' && typeof require === 'function' && typeof module === 'object') require('./dsort.js');
/* What the battle's materials are (materials.js, Seed 7.1): MAT below is built from its rows, so it loads first too. */
if (typeof CinderMaterials === 'undefined' && typeof require === 'function' && typeof module === 'object') require('./materials.js');

/* Seed 7.1: this file is the seed the whole battle grew from, rewritten to be read. Every other battle file wraps the
   methods of the Simulation below, so the class keeps every method name it had, and each method does exactly what it
   did, in the same order, to the last bit: every sum is added in the order it was, every die is thrown in the order
   and the number of times it was, and every object is built with its fields in the order they were (the engine's
   hidden classes follow that order). The work that was written in one long line inside a method now sits in small
   functions of this file, out of reach of the other files, so the prototype they wrap is the one it always was. */
(function (root     ) {
  'use strict';

  /* ---- the shapes the battle is made of ------------------------------------------------------------------------ */

                                          
                                              
                              

  /* A box standing on z (or on the ground): a wall, a crate, a hull, or a man's body for a round. Square to the map,
     or (Boxes that turn 7.65) turned by yaw about its middle: its w along its own x, at yaw from world x toward world y
     as a man's angle is; yc and ys its cosine and sine where its world box keeps them. */
  /* (Clean edges) a part of a thing: a box in the thing's own frame, x along its w and y along its d from its middle, z up
     from its foot */
                                                                                                    
                                                                                                                                                          

  /* Where a segment first enters a box, as a fraction t of the way along it, and through which pair of faces: the
     box's own. For a turned box nx, ny is the face's outward normal in the world (the axis alone names a world axis
     only for a box square to the map). */
                                                                                         

  /* A thing on the map: a piece of wall or cover, or the tank. Other files hang far more on them. */
                               
                                                                     
                         
   

  /* What a man remembers of the enemy: where one was, when, and how he knew. */
                                                                                                                

  /* A man. These are the fields this file gives him; the soldier shape below lists every field he will ever carry. */
                 
                                                                                          
                                                                                        
                                                                                     
                                                                                                        
                                                                                               
                                   
                         
   

  /* The tank the first battle was built round, and every vehicle after it. */
                                                                                                

  /* A round in flight, a bullet or a bursting shell. `ignored` holds what it has already passed through. */
                                  
                                                                           
                                                                    
                                                                                                    
                                                                                 
                         
   

  /* A round's segment for this step struck something: a thing (o) or a man (u). */
                                                            

  /* A place a man may take cover, behind the thing whose id it carries, scored nearest-and-best first. */
                                                                           

  /* A node of the route search: a square, the cost of the way to it (g), and that plus the straight line on (f). */
                                                            

                                                      
                                                         

  /* ---- small helpers -------------------------------------------------------------------------------------------- */

  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v)),
    dist = (a       , b       ) => Math.hypot(a.x - b.x, a.y - b.y);

  const GRAVITY = 9.81;

  /* A posture's figure: one for a man lying, one crouching, and one for standing (and for anything that has no
     posture at all: a vehicle, a point on the ground). */
  function byPosture(posture                    , prone        , crouch        , stand        )         {
    return posture === 'prone' ? prone : posture === 'crouch' ? crouch : stand;
  }

  /* A full load for each weapon of the first battle: a machine gun's belt, a launcher's one rocket, a rifle's
     magazines. weapons.js and reloading.js know the real figures; these are the trunk's own. */
  function fullLoad(weapon        )         {
    return weapon === 'MG' ? 40 : weapon === 'AT' ? 1 : 20;
  }

  /* The first battle's materials: a resistance on its own scale (points of a round's energy) and the map's colour.
     The rows are materials.js's; this is the table sim.js always kept, the same eight in the same order. */
  const MAT                           = CinderMaterials.legacyMAT();

  /* Slab test, unrolled per axis. The readable loop form allocated the ['x','y','z'] array
     and a two-element array for every swap, on the single hottest call in the simulation, and
     read every field through a computed key. The arithmetic is deliberately unchanged, down to
     deriving max as min+size rather than centre+half, so results stay bit-identical.

     Each axis is a slab, the space between two parallel faces of the box. The segment is inside the box only where
     it is inside all three slabs at once, so the entry is the latest of the three entries (lo) and the exit the
     earliest of the exits (hi); if it would leave one slab before it enters another, it misses. */
  function segmentBox(a        , b        , o     )                    {
    if (o.parts) return segmentParts(a, b, o);
    if (o.yaw) return segmentTurned(a, b, o);
    let lo = 0, hi = 1, axis       = 'x';
    let t1        , t2        , swap        , min        , max        , d        ;

    // x: between the west and east faces
    min = o.x - o.w / 2; max = min + o.w; d = b.x - a.x;
    if (Math.abs(d) < 1e-9) {
      if (a.x < min || a.x > max) return null;       // running parallel to the slab, and outside it
    } else {
      t1 = (min - a.x) / d; t2 = (max - a.x) / d;
      if (t1 > t2) { swap = t1; t1 = t2; t2 = swap; }
      if (t1 > lo) { lo = t1; axis = 'x'; }
      hi = Math.min(hi, t2);
      if (lo > hi) return null;
    }

    // y: between the south and north faces
    min = o.y - o.d / 2; max = min + o.d; d = b.y - a.y;
    if (Math.abs(d) < 1e-9) {
      if (a.y < min || a.y > max) return null;
    } else {
      t1 = (min - a.y) / d; t2 = (max - a.y) / d;
      if (t1 > t2) { swap = t1; t1 = t2; t2 = swap; }
      if (t1 > lo) { lo = t1; axis = 'y'; }
      hi = Math.min(hi, t2);
      if (lo > hi) return null;
    }

    // z: between the bottom (the ground, or the sill it stands on) and the top
    min = o.z || 0; max = min + o.h; d = b.z - a.z;
    if (Math.abs(d) < 1e-9) {
      if (a.z < min || a.z > max) return null;
    } else {
      t1 = (min - a.z) / d; t2 = (max - a.z) / d;
      if (t1 > t2) { swap = t1; t1 = t2; t2 = swap; }
      if (t1 > lo) { lo = t1; axis = 'z'; }
      hi = Math.min(hi, t2);
      if (lo > hi) return null;
    }

    return lo >= 0 && lo <= 1 ? { t: lo, axis } : null;
  }

  /* (Boxes that turn 7.65) A turned box: the line turned into the box's own frame (about its middle, by -yaw), and the
     slab test above against the box square at the origin. A rotation keeps the line's t, so where it meets the box
     there is where it meets it in the world. The faces met are the box's own: the thickness through it is w, d or h
     as before (materials.ts through), and the face's outward normal in the world comes back as nx, ny. A box not
     turned never comes here, and its arithmetic is as it was. */
  const LA         = { x: 0, y: 0, z: 0 }, LB         = { x: 0, y: 0, z: 0 }, LBOX      = { x: 0, y: 0, z: 0, w: 0, d: 0, h: 0 };
  function segmentTurned(a        , b        , o     )                    {
    const yaw = o.yaw          , c = o.yc !== undefined ? o.yc : CinderDMath.cos(yaw), s = o.ys !== undefined ? o.ys : CinderDMath.sin(yaw);
    const ax = a.x - o.x, ay = a.y - o.y, bx = b.x - o.x, by = b.y - o.y;
    LA.x = ax * c + ay * s; LA.y = -ax * s + ay * c; LA.z = a.z;
    LB.x = bx * c + by * s; LB.y = -bx * s + by * c; LB.z = b.z;
    LBOX.w = o.w; LBOX.d = o.d; LBOX.h = o.h; LBOX.z = o.z || 0;
    const r = segmentBox(LA, LB, LBOX);
    if (r === null || r.axis === 'z') return r;
    /* the face it came in by: the box's own axis turned back into the world, pointing out toward where the line came from */
    if (r.axis === 'x') { const e = LB.x - LA.x > 0 ? -1 : 1; r.nx = c * e; r.ny = s * e; }
    else { const e = LB.y - LA.y > 0 ? -1 : 1; r.nx = -s * e; r.ny = c * e; }
    return r;
  }
  /* (Clean edges) A thing made of parts (a bench's top, its legs and the shelf between them): the line is met by each part,
     a box in the thing's own frame, and the nearest is what it meets; a line under the top between the legs meets nothing,
     as a round fired under a table passes under it. The line is turned into the thing's frame about its middle (by -yaw)
     as a turned box's is; the face met is the part's own (its axis, and its outward normal turned back into the world when
     the thing is turned), and which part it was goes with the hit. Every line asked of the battle meets the same parts: a
     round's, a man's belief of what stops one, a ray. */
  const PA         = { x: 0, y: 0, z: 0 }, PB         = { x: 0, y: 0, z: 0 }, PBOX      = { x: 0, y: 0, z: 0, w: 0, d: 0, h: 0 };
  function segmentParts(a        , b        , o     )                    {
    const yaw = o.yaw || 0, c = !yaw ? 1 : o.yc !== undefined ? o.yc : CinderDMath.cos(yaw), s = !yaw ? 0 : o.ys !== undefined ? o.ys : CinderDMath.sin(yaw);
    const ax = a.x - o.x, ay = a.y - o.y, bx = b.x - o.x, by = b.y - o.y;
    PA.x = ax * c + ay * s; PA.y = -ax * s + ay * c; PA.z = a.z;
    PB.x = bx * c + by * s; PB.y = -bx * s + by * c; PB.z = b.z;
    /* its parts stand on its own foot: its box's top less its own height (a box seated on the ground reaches below it) */
    const parts = o.parts          , z0 = (o.z || 0) + o.h - (o.sh !== undefined ? o.sh : o.h);
    let best                    = null, which = -1;
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i];
      PBOX.x = q.x; PBOX.y = q.y; PBOX.z = z0 + q.z; PBOX.w = q.w; PBOX.d = q.d; PBOX.h = q.h;
      const r = segmentBox(PA, PB, PBOX);
      if (r && (best === null || r.t < best.t)) { best = r; which = i; }
    }
    if (best === null) return null;
    best.part = which;
    if (yaw && best.axis !== 'z') {
      if (best.axis === 'x') { const e = PB.x - PA.x > 0 ? -1 : 1; best.nx = c * e; best.ny = s * e; }
      else { const e = PB.y - PA.y > 0 ? -1 : 1; best.nx = -s * e; best.ny = c * e; }
    }
    return best;
  }

  /* (Boxes that turn) The half-widths, along world x and along world y, of the box square to the map round a turned box:
     what the grid puts it in. A box not turned: its own, w / 2 and d / 2, exactly as every caller worked them out. */
  function boxHalfX(o     )         { if (!o.yaw) return o.w / 2; const c = Math.abs(CinderDMath.cos(o.yaw)), s = Math.abs(CinderDMath.sin(o.yaw)); return (c * o.w + s * o.d) / 2; }
  function boxHalfY(o     )         { if (!o.yaw) return o.d / 2; const c = Math.abs(CinderDMath.cos(o.yaw)), s = Math.abs(CinderDMath.sin(o.yaw)); return (s * o.w + c * o.d) / 2; }
  /* (Boxes that turn) Whether the point (x, y) is within r of a box's footprint on the ground: |x - o.x| < w/2 + r and
     the same along y, in the box's own frame when it is turned (a man's circle against a turned crate) */
  function boxNear(o     , x        , y        , r        )          {
    if (!o.yaw) return Math.abs(x - o.x) < o.w / 2 + r && Math.abs(y - o.y) < o.d / 2 + r;
    const c = CinderDMath.cos(o.yaw), s = CinderDMath.sin(o.yaw), dx = x - o.x, dy = y - o.y;
    return Math.abs(dx * c + dy * s) < o.w / 2 + r && Math.abs(-dx * s + dy * c) < o.d / 2 + r;
  }

  /* A man is one object that every file reads dozens of times a step, so how the JavaScript engine keeps him
     matters. It keeps an object either on a fixed layout shared by every object built the same way — a field is
     then one read at a known place — or, once the object breaks the pattern, as a little table searched by name
     on every read. Until Tempo 5.1 every man broke it on his first step: senses.js redefined his `angle` as a
     getter and setter, and changing what kind of thing an existing field is sends an object to the table for
     good. Every read of every man in every file was a search, and the loops that look at every man for every man
     paid for it squared.

     So a man is built by a constructor that declares, when he is made, the fields he will come to carry
     (`fields`, which soldier-shape.js fills for the files that add them) and any field that is an accessor
     (`accessors`, which senses.js fills for the trunk). A field not declared still works — it is only stored
     a little further off — and nothing reads which fields a man has, only what is in them, so a battle is the
     same battle to the last digit. The constructor is built once, when the first man is made. */
  const SOLDIER   
                                                                                     
                                                                    
    = {
    fields: [
      'id', 'team', 'x', 'y', 'z', 'hp', 'alive', 'weapon', 'squad', 'suppression', 'morale', 'fatigue', 'posture',
      'mode', 'intent', 'path', 'goal', 'seen', 'memory', 'cooldown', 'think', 'angle', 'roe', 'kills', 'shotAt',
      'coverId', 'order', 'reload', 'rounds',
    ],
    later: [],
    accessors: {},
    made: null,
    madeLater: null,
  };

  /* Speed 7.3, move (S.speedMove): battles stepped for less and fought to the same bit. Switched off, it takes the 7.2
     path. Its part is the layout (`layout`). The list above had fallen behind the editions: the drone kit, the plate,
     the radio, the muzzle's record, the landing's craft and a few dozen more were hung on a man without being declared,
     each man gained them in whatever order his battle gave them him, and the 331 men of a woodland skirmish came to
     have 28 layouts between them. A read that meets more than four layouts loses the engine's quick check and is looked
     up the slow way, so every read of a man in every file went the slow way: the mover's, the eyes' and the minds'
     alike (the battle ran at about half its speed). With the layout, a man is also made with `later`
     (soldier-shape.js), and the battle with `battleShape`, the fields it gains as it goes. It is exact: nothing is
     written that would not have been, a field declared and not yet written reads as undefined, as one never made does,
     and no file of the battle asks which fields a man or the battle has, only what is in them. The names on the
     battle's prototype (a few files shadow a method on the battle for a moment and then delete it) are never declared.
     The layout is decided as a battle is made, so a switch turned off and on between steps (harness/abba.cjs) changes
     nothing either way: it is timed battle against battle. A faster battle is also compiled by the engine at other
     moments, which a NaN's sign can show; senses.js keeps a trunk gone to NaN to one NaN whatever is compiled (sumR).
     Tried and dropped: moving the battle's 2,500 methods off its prototype onto fast links of their own (6 to 15 per
     cent more), since `delete` and own-property checks on the prototype then miss them, and two tests rely on both. */
  const SPEED_MOVE                                                        = { on: true, layout: true };
  function speedLayout()          { return SPEED_MOVE.on === true && SPEED_MOVE.layout !== false; }

  /* The constructor is written out as source, `this.id=undefined;this.team=undefined;...`, because a constructor
     whose body names every field is the one the engine lays out best. A name that is not a plain identifier, or that
     is an accessor, is left to the accessors, which are defined after the plain fields. With the layout (above), the
     later fields follow the others, in a constructor of their own; without it, the 7.2 one. */
  function soldierClass()                {
    const later = speedLayout(), kept = later ? SOLDIER.madeLater : SOLDIER.made;
    if (kept) return kept;
    const accessors = SOLDIER.accessors;
    const isPlainField = (k        ) => /^[A-Za-z_$][\w$]*$/.test(k) && !accessors[k];
    const names = later ? SOLDIER.fields.concat(SOLDIER.later) : SOLDIER.fields;
    const plainFields = [...new Set(names)].filter(isPlainField).map((k) => 'this.' + k + '=undefined;').join('');
    const accessorFields = Object.keys(accessors)
      .map((k) => 'Object.defineProperty(this,' + JSON.stringify(k) + ',A[' + JSON.stringify(k) + ']);')
      .join('');
    const made = new Function('A', 'return function Soldier(){' + plainFields + accessorFields + '}')(accessors)                 ;
    if (later) SOLDIER.madeLater = made; else SOLDIER.made = made;
    return made;
  }
  /* The battle's later fields, declared as its making ends (with the layout): only a name it has nowhere yet, on
     itself or on its prototype. Written out as source, a named store a field, as the man's constructor is: a hundred
     fields added by a computed name (sim[k]) put an object into the engine's slow table at once. */
  let declareMade                                     = null, declareFor                  = null, declareN = -1;
  function declareBattleFields(sim            )       {
    const list                       = Simulation.battleShape;
    if (!list || !list.length) return;
    if (!declareMade || declareFor !== list || declareN !== list.length) {
      const names = [...new Set(list)].filter((k) => /^[A-Za-z_$][\w$]*$/.test(k));
      declareMade = new Function('s', names.map((k) => 'if(!(' + JSON.stringify(k) + ' in s))s.' + k + '=undefined;').join(''))                             ;
      declareFor = list; declareN = list.length;
    }
    declareMade(sim);
  }

  /* Each man his own dice (Minds 5.2). The battle drew every random number it ever needed from one stream, in the
     order things happened to be asked for, so a man's luck depended on how many draws every other man had made
     before his turn: one extra glance by somebody across the field, one extra man in the list, and every later
     die fell differently for everybody. Now a man's own decisions and actions — his thinking, his moving, his
     shooting — draw from dice of his own, seeded from the battle and his number, and what is nobody's in
     particular (a round in flight, the weather, the generator) draws from the battle's. The generator is the
     same; only whose turn it is has changed. It is also what lets men think in any order, or at once, and come
     out the same.

     The seed is the battle's mixed with his number (a string id, a vehicle's, is folded to a number first, FNV
     style), then stirred by a 32-bit finaliser so that men numbered 1 and 2 get dice with nothing in common. */
  function diceSeedFor(seed        , id                 )         {
    let n = typeof id === 'number' ? id | 0 : 0;
    if (typeof id !== 'number') for (const c of String(id)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    let h = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((n | 0) + 0x632be5ab, 0xc2b2ae35);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d);
    h ^= h >>> 12; h = Math.imul(h, 0x297a2d39);
    h ^= h >>> 15;
    return h >>> 0;
  }

  /* The eight squares round a square, straight steps first. The route search takes them in this order, so the order
     is part of which of two equally short routes a man walks. */
  const NEIGHBOURS                                           = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];

  /* The relay the first battle is fought for, east of the warehouse. */
  const RELAY        = { x: 40, y: 18 };

  class Simulation {
    /* Everything the battle holds. Declared, not initialised here: the constructor makes each in a set order. */
                         
                             
                                        
                         
                         
                             
                                 
                           
                                                                         
                              
                         
                                                                                                                                 
                                                                                                                                     
                            
                                  
                                                                     
                                 

    /* What the other 299 files of the battle hang on the class and its prototype (the models, the seams' overrides,
       the vehicles, the map...). Typed loosely until those files are TypeScript themselves. */
                          
                                 
                                                
                                           
                                                                     
                                                                   
                                                   
                                                        

    constructor(seed = 741) {
      this.seed = seed;
      this.diceSeed = seed >>> 0;
      this._dice = null;
      this.time = 0;
      this.units = [];
      this.objects = [];
      this.projectiles = [];
      this.effects = [];
      this.events = [];
      this.orderMarks = [];
      this.tick = 0;
      this.stats = { shots: 0, hits: 0, penetrations: 0, ricochets: 0, blasts: 0 };
      this.objectives = { pinned: false, escort: false, window: false, flank: false, rocket: false };
      this.capture = 0;
      this.result = null;
      this.setup();
      if (speedLayout()) declareBattleFields(this);
    }

    /* A number in [0, 1) from whoever's dice are in hand: the man being stepped (step puts his in _dice), or the
       battle's own. The generator is a 32-bit linear congruential one, the constants Numerical Recipes gives. */
    random()         {
      const d = this._dice;
      if (d) {
        d.s = (1664525 * d.s + 1013904223) >>> 0;
        return d.s / 4294967296;
      }
      this.seed = (1664525 * this.seed + 1013904223) >>> 0;
      return this.seed / 4294967296;
    }

    /* A man's (or a vehicle's) own dice, made the first time he needs them. */
    diceOf(o                                                )                {
      return o._dice || (o._dice = { s: diceSeedFor(this.diceSeed, o.id) });
    }

    object(x        , y        , w        , d        , h        , material        , hp = 150, z = 0)        {
      /* (Boxes that turn 7.65) every object made with its yaw, square to the map unless something turns it */
      const o = { id: this.objects.length, x, y, w, d, h, z, material, hp, maxHp: hp, yaw: 0 };
      this.objects.push(o);
      return o;
    }

    /* The first battle, as it was first built: a warehouse, cover round it, a tank, two squads and the enemy's ten.
       The modes and operations build their own ground over it (operations.js). */
    setup()       {
      // Roofless warehouse: full side walls, door in west wall, two real east window apertures.
      this.building = { x: 22, y: 19, w: 12, d: 12 };
      // the north and south walls, each in two runs with a gap
      this.object(18, 13, 4, .6, 1.7, 'brick', 240);
      this.object(25.5, 13, 3, .6, 2.1, 'brick', 200);
      this.object(18.5, 25, 5, .6, 2.1, 'brick', 260);
      this.object(27, 25, 2, .6, 1.3, 'brick', 180);
      // the west wall either side of the door
      this.object(16, 15.3, .6, 4.6, 2.2, 'brick', 250);
      this.object(16, 22.7, .6, 4.6, 2.2, 'brick', 250);
      // the east wall: three piers, and between them two windows, a sill below and a lintel above each
      for (const y of [14, 19, 24]) this.object(28, y, .5, 2, 3.7, 'brick', 210);
      for (const y of [16.5, 21.5]) {
        this.object(28, y, .5, 3, 1, 'brick', 170);
        this.object(28, y, .5, 3, 1.4, 'brick', 140, 2.3);
      }
      // crates inside
      this.object(21, 16, 2.2, 1.3, 1.1, 'wood', 65);
      this.object(24, 22, 1.5, 2, 1.2, 'wood', 65);
      // sandbag walls, concrete blocks and crates outside
      for (const [x, y, w, d] of [[10, 28, 5, .7], [12, 34, 3, .7], [35, 13, .8, 6], [39, 23, 4, .8], [33, 29, .7, 3]]) {
        this.object(x, y, w, d, 1.15, 'sand', 220);
      }
      this.object(32, 7, 5, 2, 1.9, 'concrete', 450);
      this.object(42, 31, 3, 2, 1.6, 'concrete', 350);
      this.object(9, 12, 2, 3, 1.2, 'wood', 75);
      this.object(39, 8, 2, 2, 1.5, 'wood', 75);

      this.tank = {
        id: 'tank', x: 11, y: 21, w: 4.6, d: 2.6, h: 2.05, z: 0, material: 'steel', hp: 480, maxHp: 480,
        path: [], angle: 0, team: 0, alive: true,
      };

      // Alpha and Bravo in threes west of the warehouse, the machine gunner fifth and the launcher ninth...
      for (let i = 0; i < 10; i++) {
        const weapon = i === 4 ? 'MG' : i === 8 ? 'AT' : 'RIFLE';
        this.units.push(this.soldier(i, 0, 7 + (i % 3) * 1.25, 24 + Math.floor(i / 3) * 1.4, weapon, i < 5 ? 'ALPHA' : 'BRAVO'));
      }
      // ...and the enemy's ten round the relay to the east, the machine gunner first and the launcher eighth.
      for (let i = 0; i < 10; i++) {
        const weapon = i === 0 ? 'MG' : i === 7 ? 'AT' : 'RIFLE';
        this.units.push(this.soldier(i + 10, 1, 36 + (i % 3) * 1.6, 16 + Math.floor(i / 3) * 2, weapon, 'RED'));
      }
      this.log('NETWORK ONLINE', 'Alpha and Bravo await orders. Secure the eastern relay.');
    }

    /* A new man, every field of the shape set in the shape's order. */
    soldier(id        , team        , x        , y        , weapon        , squad        )      {
      const u = new (soldierClass())();
      u.id = id; u.team = team; u.x = x; u.y = y; u.z = 0;
      u.hp = 100; u.alive = true; u.weapon = weapon; u.squad = squad;
      u.suppression = 0; u.morale = 1; u.fatigue = 0;
      u.posture = 'stand'; u.mode = 'advance'; u.intent = 'Holding position';
      u.path = []; u.goal = null; u.seen = []; u.memory = null;
      u.cooldown = 2 + id * .17;     // the first shots of a battle come in a ripple, not a volley
      u.think = id * .035;           // and so do the first thoughts
      u.angle = team ? Math.PI : 0;  // each side faces the other
      u.roe = 'free'; u.kills = 0; u.shotAt = -10; u.coverId = null; u.order = 'hold'; u.reload = 0;
      u.rounds = fullLoad(weapon);
      return u;
    }

    /* The battle's log, newest first, the last 35 kept. */
    log(title        , body        )       {
      this.events.unshift({ time: this.time, title, body });
      this.events = this.events.slice(0, 35);
    }

    /* Everything standing that can stop a man or a round: the objects not yet destroyed, and the tank while it is. */
    solids()          {
      return this.objects.filter((o) => o.hp > 0).concat(this.tank && this.tank.hp > 0 ? [this.tank] : []);
    }

    indoors(p       )          {
      return p.x > 16 && p.x < 28 && p.y > 13 && p.y < 25;
    }

    /* Whether a body of radius r centred at (x, y) would stand in something, or off the map. Only what reaches below
       1.8 m stops him: a lintel over a window does not. A vehicle does not count itself. */
    blocked(x        , y        , r = .3, vehicle = false)          {
      if (x < 2 || y < 2 || x > 48 || y > 38) return true;
      return this.solids().some((o) =>
        (!vehicle || o !== this.tank) &&
        (o.z || 0) < 1.8 && (o       ).carries === undefined &&
        Math.abs(x - o.x) < o.w / 2 + r &&
        Math.abs(y - o.y) < o.d / 2 + r);
    }

    /* A route over the metre grid, by A*: the open squares are kept sorted by cost-so-far plus the straight line
       on, and the cheapest is opened next. A goal inside something is moved to the nearest open square within
       four metres of it. A diagonal step is allowed only when both squares it cuts past are open, so nobody
       squeezes between the corners of two crates. The search gives up after 2,300 squares, and gives no route. */
    pathTo(u       , target       , vehicle = false)          {
      const radius = vehicle ? 1.5 : .3,
        start = { x: Math.round(u.x), y: Math.round(u.y) },
        goal = { x: clamp(Math.round(target.x), 2, 48), y: clamp(Math.round(target.y), 2, 38) };
      const blocked = (x        , y        ) => this.blocked(x, y, radius, vehicle);

      if (blocked(goal.x, goal.y)) {
        const choices          = [];
        for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) {
          if (!blocked(goal.x + dx, goal.y + dy)) choices.push({ x: goal.x + dx, y: goal.y + dy });
        }
        choices.sort((a, b) => dist(a, target) - dist(b, target));
        if (!choices.length) return [];
        Object.assign(goal, choices[0]);
      }

      const key = (p       ) => p.x + ',' + p.y;
      const open              = [{ ...start, g: 0, f: 0 }];
      const best = new Map([[key(start), 0]]);
      const parents = new Map                   ();
      let found                       , loops = 0;
      while (open.length && loops++ < 2300) {
        open.sort((a, b) => a.f - b.f);
        const p = open.shift() ;
        if (dist(p, goal) < .5) { found = p; break; }
        for (const [dx, dy] of NEIGHBOURS) {
          const q = { x: p.x + dx, y: p.y + dy };
          if (blocked(q.x, q.y)) continue;
          if (dx && dy && (blocked(p.x + dx, p.y) || blocked(p.x, p.y + dy))) continue;  // a corner cut
          const g = p.g + Math.hypot(dx, dy);
          const k = key(q);
          if (g >= (best.get(k) ?? Infinity)) continue;  // reached as cheaply before
          best.set(k, g);
          parents.set(k, p);
          open.push({ ...q, g, f: g + dist(q, goal) });
        }
      }
      if (!found) return [];

      // Walk back from the goal to the start through each square's parent; the route is every square but the start.
      const path          = [];
      while (key(found) !== key(start)) {
        path.unshift({ x: found.x, y: found.y });
        found = parents.get(key(found));
        if (!found) break;
      }
      return path;
    }

    /* The nearest solid a straight line from a to b passes into, with where along it (t) and through which faces. */
    ray(a        , b        , ignore               = null)                                     {
      let nearest                                     = null;
      for (const o of this.solids()) {
        if (o === ignore) continue;
        const hit = segmentBox(a, b, o);
        if (hit && (!nearest || hit.t < nearest.t)) nearest = { ...hit, o };
      }
      return nearest;
    }

    /* Whether a man's eye at 1.65 m sees the chest of another, or the turret of the tank. */
    sight(a       , b       )          {
      return !this.ray({ x: a.x, y: a.y, z: 1.65 }, { x: b.x, y: b.y, z: b === this.tank ? 1.7 : 1.4 });
    }

    /* The best cover from a threat within twelve metres: a place just behind each standing thing, on the far side
       from the threat, kept only if the threat's line to a crouching man's chest there is stopped by something.
       Nearer is better, a little less exposure on the threat's side of it is better, and concrete is worth a metre. */
    cover(u       , threat       )                         {
      const candidates               = [];
      for (const o of this.solids()) {
        if ((o.z || 0) > 0 || dist(u, o) > 12) continue;
        const dx = o.x - threat.x, dy = o.y - threat.y, l = Math.hypot(dx, dy) || 1;
        const p = { x: o.x + dx / l * (o.w / 2 + .8), y: o.y + dy / l * (o.d / 2 + .8) };
        if (this.blocked(p.x, p.y)) continue;
        const hit = this.ray({ x: threat.x, y: threat.y, z: 1.5 }, { ...p, z: .7 });
        if (hit) candidates.push({ ...p, id: o.id, score: dist(u, p) + dist(p, threat) * .08 - (o.material === 'concrete' ? 1 : 0) });
      }
      candidates.sort((a, b) => a.score - b.score);
      return candidates[0];
    }

    /* An order from the player to the men with these ids (and to the tank, if 'tank' is among them). */
    command(ids                        , kind        , p              )       {
      const selected = this.units.filter((u) => ids.includes(u.id) && u.alive);
      selected.forEach((u, i) => obey(this, u, i, kind, p));
      if (kind === 'suppress') selected.forEach((u) => u.path = []);

      const tank = this.tank;
      if (ids.includes('tank') && p && tank && tank.hp > 0) {
        tank.path = this.pathTo(tank, p, true);
        this.log('ARMOR / MOVE', tank.path.length
          ? 'Kestrel advancing. Keep infantry behind the hull.'
          : 'Route blocked. Choose open ground.');
      } else this.log('ORDER / ' + kind.toUpperCase(), selected.length + ' soldiers acknowledged.');
      if (p) this.orderMarks.push({ ...p, kind, life: 3 });
    }

    /* What a man sees: every living enemy within 30 m his eye has a line to, and the tank too if he carries the
       launcher. He remembers the nearest of them, or the tank before any man, for twelve seconds. */
    perceive(u     )       {
      u.seen = this.units.filter((v) => v.alive && v.team !== u.team && dist(u, v) < 30 && this.sight(u, v)).map((v) => v.id);
      const tank = this.tank;
      if (u.weapon === 'AT' && u.team === 1 && tank && tank.hp > 0 && dist(u, tank) < 34 && this.sight(u, tank)) u.seen.push('tank');
      if (u.seen.length) {
        const targets = u.seen.map((id) => id === 'tank' ? this.tank : this.unitById(id));
        targets.sort((a, b) => dist(u, a) - dist(u, b));
        let t = targets[0];
        if (u.seen.includes('tank')) t = this.tank;
        u.memory = { x: t.x, y: t.y, time: this.time, id: t.id, source: 'sight' };
      }
      if (u.memory && this.time - u.memory.time > 12) u.memory = null;
    }

    /* A man's decision, taken a few times a second (step): look, then the first of these that fits. */
    thinkUnit(u     )       {
      this.perceive(u);
      const threat = u.memory;
      if (u.suppression > .65) takeCoverUnderFire(this, u, threat);
      else if (u.order === 'escort' && this.tank && this.tank.hp > 0) keepBehindTheTank(this, u, this.tank);
      else if (u.team === 1 && threat && !u.path.length) defend(this, u, threat);
      else if (!u.path.length && u.suppression < .3) {
        u.posture = u.coverId !== null ? 'crouch' : 'stand';
        u.intent = u.order === 'suppress' ? 'Suppressing assigned sector'
          : u.seen.length ? 'Engaging observed contact'
          : 'Watching / no visual contact';
      }
    }

    shoot(u     , target     )       {
      const spec = this.weaponSpec ? this.weaponSpec(u) : null,
        isRocket = u.weapon === 'AT',
        speed = spec?.speed || (isRocket ? 30 : u.weapon === 'MG' ? 150 : 170);

      /* Where the round leaves from and what it is laid on. A man leaning round a corner fires from where his
         head and weapon are, not from where his feet are, and one holding his rifle up over a wall fires from
         the top of the wall (corners.js `gunPoint`); the part of a man that is showing may be off his feet too
         (operations.js `aimPointFor`). Otherwise both are the man and the target, exactly as they were. */
      const gp = this.gunPoint ? this.gunPoint(u) : null,
        ox = gp ? gp.x : u.x,
        oy = gp ? gp.y : u.y,
        tx = u._aimX != null ? u._aimX : target.x,
        ty = u._aimY != null ? u._aimY : target.y;
      const d = gp || u._aimX != null ? Math.hypot(tx - ox, ty - oy) : dist(u, target);
      let z        ;
      if (gp) z = gp.z;
      else {
        // the muzzle's height: the ground under him, and a mounted gun's own height or his shoulder's for his posture
        const ground = this.heightAt?.(u.x, u.y) || 0;
        z = ground + (u.vehicle ? (u.muzzleZ || 2.2) : byPosture(u.posture, .5, 1.1, 1.6) * (this.bodyK ? this.bodyK(u) : 1));
      }

      /* A man running is harder to hit than a man standing: the shooter has to swing with him and guess
         the lead, and gets it wrong in proportion to how fast he is going. */
      const crossing = target && !target.vehicle && target.path && target.path.length
        ? (target.pace === 'sprint' ? .014 : target.pace === 'run' ? .009 : .004)
        : 0;
      const { angle, vz } = this.laySolution(u, target, { ox, oy, tx, ty, d, z, speed, spec, isRocket, crossing });
      const start = { x: ox + CinderDMath.cos(angle) * .45, y: oy + CinderDMath.sin(angle) * .45, z };

      /* Do not deliberately shoot through a friendly body. Judged along the line he is laying, not the
         one the round happens to take, and wide enough to be a man: at two metres a comrade fills fifteen
         degrees of the view, and a fixed four-degree cone let men fire past the ear of the man in front.
         The player's own man is not held: what the player fires at is the player's affair (as line-of-fire.js
         already says), and a trigger that silently does nothing because a mate stood near the line was a hold he
         could neither see nor overrule. */
      const laid = CinderDMath.atan2(ty - oy, tx - ox);
      if (!u.possessed && this.friendlyInLine(u, laid, d)) return;

      /* A bursting round is one that explodes where it lands, which is `kind:'rocket'` to the
         projectile integrator whether it came out of a launcher or a gun breech. `penetration`,
         `round` and `blastScale` come from the nature loaded, so the armour model and the blast
         both read the actual shell rather than the weapon's nameplate. */
      this.projectiles.push({
        ...start, px: start.x, py: start.y, pz: z,
        vx: CinderDMath.cos(angle) * speed, vy: CinderDMath.sin(angle) * speed, vz,
        team: u.team, owner: u.id,
        kind: spec?.explosive || isRocket ? 'rocket' : 'bullet',
        energy: spec?.energy || (isRocket ? 300 : u.weapon === 'MG' ? 90 : 68),
        mass: spec?.mass || (isRocket ? 1 : .004),
        drag: spec?.drag || 0,
        penetration: spec?.penetration || 0,
        round: spec?.round || null,
        blastScale: spec?.blastScale || 1,
        muzzle: speed, life: 4, ignored: new Set(), bounces: 0,
      });

      u.cooldown = spec?.interval || (isRocket ? 7 : u.weapon === 'MG' ? .15 : .65);
      u.rounds--;
      u.shotAt = this.time;
      this.stats.shots++;
      this.effects.push({
        ...start, type: 'muzzle', life: spec?.muzzleFlash || .09, max: spec?.muzzleFlash || .09,
        team: u.team, scale: spec?.flashScale || 1, owner: u.id,
      });
      this.sound(spec?.cannon ? 'cannon' : isRocket ? 'rocket' : u.weapon === 'MG' ? 'mg' : 'rifle', u);

      if (u.team === 0 && this.indoors(u) && target.x > 28 && this.sight(u, target)) {
        if (!this.objectives.window) this.log('FIRING POSITION', 'Friendly fire is passing through the warehouse aperture.');
        this.objectives.window = true;
      }
      if (isRocket && u.team === 1) {
        this.objectives.rocket = true;
        this.log('WARNING / ROCKET', 'Anti-armor launch detected. Move Kestrel out of the firing lane.');
      }

      // Who hears it: hearing.js's model when it is loaded, otherwise a rough one.
      if (this.hearShot) { this.hearShot(u, spec); return; }
      for (const v of this.units) {
        /* An enemy within 24 m who has not seen the shooter hears him four times in ten, and remembers him within a
           few metres of where he was. The die is thrown only for a man who could hear, as it always was. */
        if (!(v.alive && v.team !== u.team && dist(v, u) < 24 && !v.seen.includes(u.id) && this.random() < .4)) continue;
        v.memory = {
          x: u.x + (this.random() - .5) * 5,
          y: u.y + (this.random() - .5) * 5,
          time: this.time, id: null, source: 'sound',
        };
      }
    }

    /* ---- seams (Weight 6.1, frame) ------------------------------------------------------------------------------
       Each is the code that ran at that place in shoot or step, moved here word for word and called from where it
       ran, so the operations and the order of every die are the ones they were. A later file overrides the seam it
       owns from a file of its own, the way every file here wraps what was loaded before it (UPDATE-FRAME-61.md). */
    /* How the round is laid: the spread, the yaw drawn on it, the height aimed at, the flight time, the range
       judged and the elevation drawn, in that order. c = {ox,oy,tx,ty,d,z,speed,spec,isRocket,crossing}. */
    laySolution(u     , target     , c     )                                {
      const ox = c.ox, oy = c.oy, tx = c.tx, ty = c.ty, d = c.d, z = c.z, speed = c.speed, spec = c.spec, crossing = c.crossing;

      /* The additive part: the body, the fight and the movement. An aimed shot at a man in sight has the fight's
         fear and motion in its calm instead (fall-of-shot.js `baseSpread`), so they are not counted twice. */
      const base = this.baseSpread
        ? this.baseSpread(u, target, crossing)
        : .008                                                                    // a steady man's own error
          + u.suppression * .06                                                   // fear
          + u.fatigue * .012                                                      // tiredness
          + (u.path.length ? (this.movingSpread ? this.movingSpread(u) : .025) : 0) // firing on the move
          + (100 - u.hp) * .00025                                                 // his wounds
          + crossing;                                                             // a target on the move
      const spread = base
        * (spec?.spread || (u.weapon === 'MG' ? 1.5 : 1))   // the weapon's own dispersion
        * byPosture(u.posture, .55, .75, 1)                  // lying or kneeling steadies him
        * (u.braced ? .7 : 1);                               // and so does a rest
      const angle = CinderDMath.atan2(ty - oy, tx - ox) + (this.random() - .5) * spread * 2;
      if (u.vehicle) u.turretAngle = angle; else u.angle = angle;

      /* A thing with a height of its own (a lamp on its pole) is aimed at there; so is the part of a man
         that is showing, when the shot gate (operations.js `aimPointFor`) has chosen it. */
      let tz        ;
      if (u._aimZ != null) tz = u._aimZ;
      else if (target.aimZ != null) tz = target.aimZ;
      else {
        const ground = this.heightAt?.(target.x, target.y) || 0;
        const height = target === this.tank || target.vehicle
          ? 1.4                                                                       // a hull's middle
          : byPosture(target.posture, .4, .9, 1.2) * (this.bodyK ? this.bodyK(target) : 1); // a man's chest
        tz = ground + height;
      }

      /* Time of flight under quadratic drag: with v(x)=v0*exp(-k x), t = (e^(k d) - 1)/(k v0).
         Using the old d/speed here would assume the round never slows down, so every long shot
         would be aimed for a flight that ends sooner than the real one and would land low. A
         shooter reading range off their sights does not make that error.
         A launcher's rocket brings its own (c.tof, ordnance.js: the flight its sight is graduated for). */
      const tof = c.tof > 0 ? c.tof : spec && spec.drag ? (CinderDMath.exp(spec.drag * d) - 1) / (spec.drag * speed) : d / speed;

      /* Elevation. Until 2.2 every round left the muzzle perfectly laid for height: all of a man's
         error was left and right, and none of it up and down, which no rifle and no rifleman has ever
         done. The same angular error now applies in both axes, and a man aiming by eye also has to
         judge the range for his holdover — wrong by a tenth or so, which is nothing at a hundred
         metres and a clean miss at four hundred. A mounted gun ranges with its sight. */
      const judged = u.vehicle ? tof : tof * (1 + (this.random() - .5) * .24);

      /* Living 1b (F), the climb is laid along the line to the mark (Simulation.climbLineModel, below). Drag slows the
         vertical speed in the same proportion as the horizontal (ballistics.js), so without gravity a round flies the line
         it leaves on: the climb over the range, times the muzzle speed. The climb over the time of flight lost the drag's
         share of it. Switched off, as it was. */
      const CL = Simulation.climbLineModel;
      const climb = CL && CL.on && spec && spec.drag && d > 0 ? (tz - z) * speed / d : (tz - z) / tof;
      // the climb to the mark, the holdover for the drop over the range he judged, and his error up and down
      const vz = climb + .5 * GRAVITY * judged + (this.random() - .5) * spread * 2 * speed;
      return { angle, vz };
    }

    /* Whether a comrade stands in the line he is laying: a man, alive, of his side, nearer than the target and
       inside the cone a body fills at that distance. men-index.js asks the same of the men near the line only. */
    friendlyInLine(u     , laid        , d        )          {
      /* line-of-fire.js has asked the same with heights and his weapon's spread for this very shot: it decides. */
      if ((u       )._lineClear === this.time) return false;
      return this.units.some((v) => {
        if (!v.alive || v.team !== u.team || v === u) return false;
        const dv = dist(u, v);
        if (dv >= d) return false;
        // how far off the laid line he stands, as an angle folded into [0, pi]
        const bearing = CinderDMath.atan2(v.y - u.y, v.x - u.x);
        const off = Math.abs(CinderDMath.atan2(CinderDMath.sin(bearing - laid), CinderDMath.cos(bearing - laid)));
        // half a body's width (0.45 m) at his distance, and a little more
        return off < CinderDMath.atan2(.45, dv) + .04;
      });
    }

    /* A sound for the page to play (sound-tap.js, the audio files): what made it, where, and how. */
    sound(type        , p     )       {
      if (!this.onSound) return;
      this.onSound(type, {
        x: p.x, y: p.y,
        indoor: this.indoors(p),
        size: p.blastScale || 1,
        volume: p.volume == null ? null : p.volume,
        angle: p.vehicle ? (p.turretAngle ?? p.angle ?? null) : (p.angle ?? null),
        material: (p.weapon || p.vehicle) ? null : (p.material || null),
        voice: p.voice || null,
        rate: p.rate || null,
      });
    }

    damage(u     , n        , owner                 )       {
      if (!u.alive) return;
      u.hp -= n;
      if (u.hp <= 0) fall(this, u, owner);
    }

    /* `blastScale` sizes the burst to the round that made it: a 30 mm HEI is a third of a rocket
       warhead, a 120 mm HE-frag shell is nearly three times one. Radius and effect scale
       together, so a tank shell is dangerous at a distance a rocket is not. */
    blast(p     )       {
      const k = p.blastScale || 1, r = 5 * k;
      this.stats.blasts++;
      /* The visible burst is drawn by blast-fx.js; this entry survives because the surface
         lighting pass reads it, and a detonation lights the walls for a fraction of a second. */
      const flash = .34 * Math.sqrt(k);
      this.effects.push({ x: p.x, y: p.y, z: (this.heightAt?.(p.x, p.y) || 0) + .3, type: 'blast', life: flash, max: flash, scale: k });
      this.sound('blast', p);

      for (const u of this.units) {
        if (!(u.alive && dist(u, p) < r)) continue;
        /* The flat injury inside the radius, unless the burst has been worked out man by man (explosions.js). It
           falls off with distance, and to a quarter behind anything solid between the burst and him. */
        if (!p.primaryDone) {
          const burstZ = (this.heightAt?.(p.x, p.y) || 0) + 1, manZ = (this.heightAt?.(u.x, u.y) || 0) + 1;
          const block = this.ray({ ...p, z: burstZ }, { x: u.x, y: u.y, z: manZ });
          this.damage(u, (1 - dist(u, p) / r) * 125 * k * (block ? .25 : 1), p.owner);
        }
        u.suppression = 1;
      }

      // Walls and hulls take it too, over a wider reach; a hull that gives out is disabled.
      for (const o of this.solids()) {
        if (!(dist(o, p) < r)) continue;
        o.hp -= Math.max(0, 1 - dist(o, p) / (7 * k)) * (o === this.tank || o.vehicle ? 230 : 260) * k;
        if (o.hp <= 0) this.structureFell?.(o);  // (Clear air 7.174) the record of falls, operations.js
        if ((o === this.tank || o.vehicle) && o.hp <= 0) {
          o.alive = false;
          o.path = [];
          this.log('ARMOR LOST', 'Kestrel disabled. Hull no longer provides simulated protection.');
        }
      }
    }

    /* The mover: a step along his route, sliding along whatever is in the way, out from beside the tank, or a new route
       if he is stuck; then what the going cost him (effortStep). Cut from step word for word (6.1 frame). */
    moveMan(u     , dt        )       {
      const t = this.tank;
      if (!u.path.length) { this.effortStep(u, dt, false); return; }

      const p = u.path[0], d = dist(u, p);
      if (d < .18) { u.path.shift(); return; }  // at the waypoint: the next step is towards the one after

      const speed = (u.posture === 'prone' ? .45 : 1.7)                 // a crawl, or a walk
        * (1 - u.fatigue * .35)                                         // slower as he tires
        * (u.hp < 40 ? .65 : 1)                                         // and badly hurt
        * (this.movementFactor ? this.movementFactor(u) : 1);           // the ground and the load (other files)
      const nx = u.x + (p.x - u.x) / d * dt * speed,
        ny = u.y + (p.y - u.y) / d * dt * speed;

      /* A man clearing a building moves with his muzzle where he was told to watch, not where his feet are going
         (cqc.js, holdFace), unless he is aiming at somebody. */
      // The step is taken if it is clear, or if he is already stood in something and the waypoint is clear of it.
      if (!manBlocked(this, nx, ny) || manBlocked(this, u.x, u.y) && !manBlocked(this, p.x, p.y)) {
        u.x = nx; u.y = ny;
        u.angle = facingOnRoute(u, p);
      }
      /* Slide along what is in the way rather than stopping against it: a man whose step clips a door jamb takes
         the part of the step that is clear. Without this he stood at the jamb for the rest of the battle. */
      else if (Math.abs(nx - u.x) > 1e-4 && !manBlocked(this, nx, u.y)) {
        u.x = nx;
        u.angle = facingOnRoute(u, p);
      } else if (Math.abs(ny - u.y) > 1e-4 && !manBlocked(this, u.x, ny)) {
        u.y = ny;
        u.angle = facingOnRoute(u, p);
      }
      // Pressed against the tank's hull: step out sideways from it.
      else if (t && t.hp > 0 && Math.abs(u.x - t.x) < t.w / 2 + .5 && Math.abs(u.y - t.y) < t.d / 2 + .5) {
        u.y += Math.sign(u.y - t.y || 1) * dt * 2;
      }
      // Stuck: a new route to where he was sent, if he is not about to think again anyway.
      else if (u.think > .34 && u.goal) u.path = this.pathTo(u, u.goal);
      this.effortStep(u, dt, true);
    }

    /* What the going costs him: he tires on the move and gets his breath back standing. */
    effortStep(u     , dt        , moving         )       {
      if (moving) u.fatigue = clamp(u.fatigue + dt * .008, 0, 1);
      else u.fatigue = Math.max(0, u.fatigue - dt * .025);
    }

    /* One step of the battle, dt seconds long: the tank moves; every man recovers a little, thinks when his turn
       comes, moves and fires, each with his own dice in hand; the rounds fly; the effects fade; and the relay is
       held or lost. */
    step(dt        )       {
      if (this.result) return;
      this.time += dt;
      this.tick++;

      /* An operation may have no armour attached at all — the modes that build their own ground
         clear the vehicle list entirely — so there may be no `tank` to move. */
      const t = this.tank;
      driveTheTank(this, t, dt);

      for (const u of this.units) {
        if (!u.alive) continue;
        this._dice = this.diceOf(u);
        u.suppression = Math.max(0, u.suppression - dt * .105);  // fear ebbs
        u.morale = clamp(u.morale + dt * .007, 0, 1);              // and heart returns
        u.cooldown -= dt;
        u.think -= dt;
        if (u.think <= 0) {
          u.think = .35 + this.random() * .15;  // the next thought in a third to a half of a second
          this.thinkUnit(u);
        }
        this.moveMan(u, dt);
        if (u.order === 'flank' && u.x > 31 && u.goal && dist(u, u.goal) < 5) this.objectives.flank = true;
        if (u.cooldown <= 0 && u.roe !== 'hold' && u.suppression < .9) fireWhenReady(this, u, t);
      }
      this._dice = null;

      if (this.updateProjectiles) {
        this.updateProjectiles(dt);
      } else {
        const live          = [];
        for (const p of this.projectiles) if (flyRound(this, p, dt, t)) live.push(p);
        this.projectiles = live;
      }
      this.effects = this.effects.filter((e) => (e.life -= dt) > 0);
      this.orderMarks = this.orderMarks.filter((e) => (e.life -= dt) > 0);

      if (this.resolveObjectives) { this.resolveObjectives(dt); return; }
      holdTheRelay(this, dt);
    }
  }

  /* ---- the work of the methods, out of the other files' reach ---------------------------------------------------- */

  /* One man's part of an order. Every order clears what he was doing; then he holds, screens the tank, or goes to
     his own place by the mark: a loose file of threes behind it, or the nearest cover from it, or round by a flank. */
  function obey(sim            , u     , i        , kind        , p              )       {
    u.order = kind;
    u.goal = p ? { ...p } : null;
    u.coverId = null;
    u.path = [];
    if (kind === 'hold') { u.intent = 'Holding / weapons ready'; u.posture = 'crouch'; return; }
    if (kind === 'escort') { u.intent = 'Screening behind armor'; return; }
    if (!p) return;

    let target        = { x: p.x + (i % 3 - 1) * 1.25, y: p.y + Math.floor(i / 3) * 1.2 };
    if (kind === 'cover') {
      const cover = sim.cover(u, p);
      if (cover) { target = cover; u.coverId = cover.id; }
    }
    if (kind === 'flank') {
      // First nine metres out to the side of the mark, then in to it, from himself as he will stand at the turn.
      const way = { x: u.x, y: clamp(p.y + (u.y < p.y ? -9 : 9), 3, 37) };
      u.path = sim.pathTo(u, way);
      const atTheTurn = { ...u, ...(u.path.at(-1) || u) };
      u.path.push(...sim.pathTo(atTheTurn, target));
    } else u.path = sim.pathTo(u, target);
    u.intent = kind === 'suppress' ? 'Area suppression'
      : kind === 'flank' ? 'Flanking via offset approach'
      : 'Moving to assigned position';
    u.posture = 'stand';
  }

  /* Pinned: down flat, and for a man not tied to the tank with nowhere to go, off to cover from what he last knew
     of the enemy, if it is more than an arm's length away. The first pinned man of the player's tells the player. */
  function takeCoverUnderFire(sim            , u     , threat               )       {
    u.intent = 'Pinned / seeking protection';
    u.posture = 'prone';
    if (u.team === 0 && !sim.objectives.pinned) {
      sim.objectives.pinned = true;
      sim.log('CONTACT / PINNED', 'Incoming fire is pinning friendly infantry. Armor blocks projectiles.');
    }
    if (threat && u.order !== 'escort' && !u.path.length) {
      const c = sim.cover(u, threat);
      if (c && dist(u, c) > .7) { u.path = sim.pathTo(u, c); u.coverId = c.id; }
    }
  }

  /* Escorting: a place behind the hull, staggered by his number so the escort does not stand in one file. */
  function keepBehindTheTank(sim            , u     , t         )       {
    const p = { x: t.x - 3.5 - (u.id % 2) * 1.2, y: t.y + (u.id % 3 - 1) * 1.15 };
    if (dist(u, p) > 1.3) u.path = sim.pathTo(u, p);
    u.intent = 'Following armored cover';
    u.posture = 'crouch';
    if (t.x > 18 && dist(u, t) < 7) sim.objectives.escort = true;
  }

  /* The enemy's men, standing with a contact and no route: shaken, they move to cover; with the contact out of
     sight for three seconds, they go to look, round its flank; otherwise they fight from where they are. */
  function defend(sim            , u     , threat        )       {
    if (u.suppression > .28 || u.morale < .45) {
      const c = sim.cover(u, threat);
      if (c && dist(u, c) > 1) { u.path = sim.pathTo(u, c); u.coverId = c.id; u.intent = 'Repositioning into cover'; }
    } else if (!u.seen.length && sim.time - threat.time > 3) {
      const p = { x: threat.x + 4, y: clamp(threat.y + (u.id % 2 ? 7 : -7), 3, 37) };
      u.path = sim.pathTo(u, p);
      u.intent = 'Investigating contact / flank';
    } else u.intent = 'Engaging observed contact';
  }

  /* Where a man moving along his route faces: the way he is going, or where he was told to watch while clearing,
     or, if he is aiming at somebody, where he already faces (written again: the trunk turns to what it is given). */
  function facingOnRoute(u     , p       )         {
    return u.holdFace == null ? CinderDMath.atan2(p.y - u.y, p.x - u.x) : u.aimTarget != null ? u.angle : u.holdFace;
  }

  /* Whether a man's body (0.23 m about his middle) would stand in something there. */
  function manBlocked(sim            , x        , y        )          {
    return sim.blocked(x, y, .23);
  }

  /* A man is down: he stops, his killer is credited, the log says so, and every comrade within ten metres loses
     heart (never all of it). */
  function fall(sim            , u     , owner                 )       {
    u.hp = 0;
    u.alive = false;
    u.path = [];
    const killer = sim.unitById(owner);
    if (killer) killer.kills++;
    if (u.team === 0) sim.log('FRIENDLY DOWN', u.squad + ' has suffered a casualty.');
    else sim.log('HOSTILE DOWN', 'Observed hostile neutralized.');
    for (const v of sim.units) if (v.alive && v.team === u.team && dist(u, v) < 10) v.morale = Math.max(.1, v.morale - .18);
  }

  /* The tank: vehicles.js drives it when loaded; otherwise it rolls at 2 m/s along its route, turned to its next
     waypoint, and gives up the route when the way is blocked. */
  function driveTheTank(sim            , t                , dt        )       {
    if (!(t && t.hp > 0)) return;
    if (sim.driveVehicle && t.vehicle) { sim.driveVehicle(t, dt); return; }
    if (!t.path.length) return;
    const p = t.path[0], d = dist(t, p);
    if (d < .15) { t.path.shift(); return; }
    t.angle = CinderDMath.atan2(p.y - t.y, p.x - t.x);
    const nx = t.x + (p.x - t.x) / d * dt * 2, ny = t.y + (p.y - t.y) / d * dt * 2;
    if (!sim.blocked(nx, ny, 1.5, true)) { t.x = nx; t.y = ny; }
    else t.path = [];
  }

  /* A man whose weapon is ready and who is free to fire: reload if he is empty, otherwise choose a target and shoot
     if it is in range. Reloading takes the turn. */
  function fireWhenReady(sim            , u     , t                )       {
    if (u.rounds <= 0) {
      if (sim.reloadWeapon) { sim.reloadWeapon(u); return; }
      u.rounds = fullLoad(u.weapon);
      u.cooldown = u.weapon === 'AT' ? 6 : 2.6;
      u.intent = 'Reloading';
      return;
    }
    /* Which of the men he can see he actually shoots at. The default is the first one the
       perception pass happened to put in the list, which is an ordering artefact rather than a
       decision; `selectTarget` is the hook that makes it a decision, and marksmanship.js is what
       fills it in. */
    // A launcher is not wasted on a man within nine metres; a man may be a vehicle, an infected, anyone.
    const visible = u.seen
      .map((id) => sim.entity ? sim.entity(id) : id === 'tank' ? t : sim.units[id          ])
      .filter((v) => v && v.alive && (u.weapon !== 'AT' || v === t || dist(u, v) > 9))
      /* (On sight 7.395) and not a wounded man at his own wounds whom he holds at gunpoint (covered.ts) */
      .filter((v) => !(sim.holdsAt && sim.holdsAt(u, v)));
    let target = sim.selectTarget ? sim.selectTarget(u, visible) : visible[0];
    if (u.weapon === 'AT' && u.seen.includes('tank')) target = t;   // the launcher is for the tank
    if (!target && u.order === 'suppress' && u.goal) target = u.goal; // fire on the ground he was given
    if (!target && u.fireAt) target = u.fireAt;
    /* (The trial) a man told to fire at a mark at a known distance (u.longShot, m) fires that far: the range he would
       choose to fight at is his choice, not where his rounds stop */
    if (target && dist(u, target) < Math.max(sim.weaponSpec ? sim.weaponSpec(u, 'range').range : 36, u.longShot || 0)) sim.shoot(u, target);
  }

  /* One round's flight for one step, when ballistics.js is not loaded. It flies a straight segment under gravity;
     the first thing or man the segment enters stops it, unless it has the energy to go through a thing, or meets
     a face that turns it (turnedBy, below) and skips off once. Every man it passes within two metres of, on the far
     side of its firer, is suppressed by it. Whether it flies on into the next step is the answer. */
  function flyRound(sim            , p       , dt        , t                )          {
    p.life -= dt;
    if (p.life <= 0) return false;
    const a = { x: p.x, y: p.y, z: p.z };
    p.px = p.x; p.py = p.y; p.pz = p.z;
    const b = { x: p.x + p.vx * dt, y: p.y + p.vy * dt, z: p.z + p.vz * dt - .5 * GRAVITY * dt * dt };
    p.vz -= GRAVITY * dt;

    // The nearest thing the segment enters, then any man nearer than that.
    let hit                = null;
    for (const o of (sim.collisionCandidates ? sim.collisionCandidates(a, b) : sim.solids())) {
      if (p.ignored.has(o.id)) continue;
      const h = segmentBox(a, b, o);
      if (h && (!hit || h.t < hit.t)) hit = { ...h, o };
    }
    for (const u of sim.units) {
      if (!u.alive || u.id === p.owner) continue;
      const body = { x: u.x, y: u.y, z: 0, w: .52, d: .52, h: byPosture(u.posture, .65, 1.25, 1.8) };
      const h = segmentBox(a, b, body);
      if (h && (!hit || h.t < hit.t)) hit = { ...h, u };
      // The nearest the segment comes to him, as far as it flies before it stops.
      const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
      const f = clamp(((u.x - a.x) * dx + (u.y - a.y) * dy) / (l || 1), 0, hit ? hit.t : 1);
      if (u.team !== p.team && Math.hypot(u.x - a.x - dx * f, u.y - a.y - dy * f) < 2 && a.z < 3) {
        u.suppression = clamp(u.suppression + (p.kind === 'rocket' ? .35 : .13), 0, 1);
      }
    }

    if (!hit) {
      Object.assign(p, b);
      if (p.z <= 0) {           // into the ground
        if (p.kind === 'rocket') sim.blast(p);
        return false;
      }
      return p.x > 0 && p.x < (sim.map?.w || 50) && p.y > 0 && p.y < (sim.map?.h || 40);  // still over the map
    }

    p.x = a.x + (b.x - a.x) * hit.t;
    p.y = a.y + (b.y - a.y) * hit.t;
    p.z = a.z + (b.z - a.z) * hit.t;
    if (p.kind === 'rocket') { sim.blast(p); return false; }
    if (hit.u) {
      if (sim.applyProjectileHit) sim.applyProjectileHit(hit.u, p);
      else sim.damage(hit.u, p.energy * .7, p.owner);
      sim.stats.hits++;
      return false;
    }

    /* A thing. What it costs a round to go through is its resistance over how squarely the round meets it: the
       share of its speed along the face's normal (component), never taken below a quarter. */
    const o = hit.o ;
    const resistance = sim.materialResistance ? sim.materialResistance(o, p, hit) : MAT[o.material].resist;
    const normal = 'v' + hit.axis;
    /* (Boxes that turn 7.65) a turned face: the velocity along its own normal */
    const hn = hit.nx !== undefined, pn         = hn ? p.vx * (hit.nx          ) + p.vy * (hit.ny          ) : p[normal];
    const speed = Math.hypot(p.vx, p.vy, p.vz), component = Math.abs(pn) / speed;
    const cost = resistance / Math.max(.25, component);
    o.hp -= p.energy * (sim.materialResistance ? .00045 : .035);
    if (o.hp <= 0) sim.structureFell?.(o);  // (Clear air 7.174) the record of falls, operations.js
    sim.effects.push({ x: p.x, y: p.y, z: p.z, type: 'impact', life: .22, max: .22 });
    p.material = o.material;
    sim.sound('impact', p);
    const vn = Math.abs(pn), turned = turnedBy(o, p, vn, speed);
    if (!turned && p.energy > cost && o !== t) {
      // Through it, and on to where it would have been, never to strike the same thing twice.
      p.energy -= cost;
      p.ignored.add(o.id);
      p.x = b.x; p.y = b.y; p.z = b.z;
      sim.stats.penetrations++;
      tally(o, 'through', vn, speed);
      return true;
    }
    if (turned || ricochetsByName(o, p, component)) {
      // Off it: the normal part of its velocity turned back and much reduced, and nudged off the face.
      if (hn) { const q = 1.55 * pn; p.vx -= q * (hit.nx          ); p.vy -= q * (hit.ny          ); } else p[normal] *= -.55;
      p.energy *= .4;
      p.bounces++;
      p.x -= Math.sign(b.x - a.x) * .015;
      p.y -= Math.sign(b.y - a.y) * .015;
      sim.stats.ricochets++;
      sim.sound('ricochet', p);
      tally(o, 'turned', vn, speed);
      return true;
    }
    tally(o, 'stopped', vn, speed);
    return false;  // stopped in it
  }

  /* Whether a face turns a round, the two ways. With the materials model on (materials.js), by what the face is: a
     round coming into it too slowly to open a crater is turned, and that is asked before it is priced for going
     through, since a round skipping off a wall does not bore along it. vn is its speed along the face's normal. Off,
     the first battle's rule: only steel and concrete, below a glancing 0.3 of the speed, and only once nothing went
     through. Either way a round skips once at most. */
  function turnedBy(o       , p       , vn        , speed        )          {
    return CinderMaterials.model.on && p.bounces < 1 && CinderMaterials.deflects(CinderMaterials.face(o), vn, speed);
  }
  function ricochetsByName(o       , p       , component        )          {
    return !CinderMaterials.model.on && component < .3 && p.bounces < 1 && ['steel', 'concrete'].includes(o.material);
  }
  /* A measuring tool's count of what each strike came to (materials.js model.tally; null in play). */
  function tally(o       , outcome                                  , vn        , speed        )       {
    const count = CinderMaterials.model.tally;
    if (count) count(o, outcome, vn, speed);
  }

  /* The first battle's aim: the relay, taken by the player's men standing within five metres of it with no enemy
     within six, for twelve seconds; lost again at half that pace while they are not. All of one side down ends it. */
  function holdTheRelay(sim            , dt        )       {
    const friends = sim.units.filter((u) => u.alive && u.team === 0),
      enemies = sim.units.filter((u) => u.alive && u.team === 1);
    const near = friends.some((u) => dist(u, RELAY) < 5),
      contested = enemies.some((u) => dist(u, RELAY) < 6);
    sim.capture = clamp(sim.capture + (near && !contested ? dt / 12 : -dt / 25), 0, 1);
    if (!friends.length) sim.result = 'DEFEAT';
    else if (sim.capture >= 1 || !enemies.length) sim.result = 'VICTORY';
  }

  Simulation.soldierShape = SOLDIER;
  Simulation.speedMove = SPEED_MOVE;
  /* The step frame's hooks (Weight 6.1): named work to be done at the start and at the end of every step, run by
     step-frame.js, the outermost wrapper of the step, in the order it declares. Registered here, where every file
     can reach it as it loads; registering a name again replaces it. */
  const FRAME   
                                          
                                                                                             
                                                           
    = { depth: 0, sim: null, start: [], end: [], order: { start: [], end: [] }, sorted: null };
  Simulation.stepFrame = FRAME;
  const hookOn = (list                                       ) => (name        , fn          ) => {
    const i = list.findIndex((h) => h.name === name);
    if (i >= 0) list[i].fn = fn;
    else list.push({ name, fn });
    FRAME.sorted = null;
  };
  Simulation.onStepStart = hookOn(FRAME.start);
  Simulation.onStepEnd = hookOn(FRAME.end);
  /* Living 1b (F): the climb laid along the line (laySolution). Its numbers are in operations.js, beside the muzzle on the
     line, where the rest of the shot is laid. A switch of the living stage (S.livingSwitches, which operations.js keeps). */
  Simulation.climbLineModel = { on: true };
  (Simulation.livingSwitches || (Simulation.livingSwitches = [])).push('climbLineModel');
  /* `menMoved()`: said by any code that puts a man somewhere else at once — into a vehicle, out of a door, onto a
     firing point — wherever it stands, battle in hand or not. Nothing here; men-index.js answers it (Weight 6.1). */

  /* ---- Stage 2's accessors for the infected (STAGE2-PLAN.md §4.6, §5.1 item 3; the gate) ---------------------------------
     With no store of the infected (this.Z undefined: every battle until Z's M2, and every battle with S.zStoreModel off)
     each is today's loop over this.units, in the order of the roll, and the battle is the same to the bit. With a store,
     this.Z answers for its rows (z-store.js; its backend is listed in z-access.js), after the units, in row order. */
  const ZP = Simulation.prototype;

  /* An id at or above S.Z_BASE (P.entity sends it here). No store, no row: undefined, which is what this.units[id] gave. */
  ZP.zEntity = function (                  id        ) {
    const Z = this.Z;
    return Z ? Z.zEntity(id) : undefined;
  };

  /* A man by his id, or an infected row's handle by its id: this.units[id] for every id below S.Z_BASE and for anything
     that is not a number (a string key such as an object's, '3' as units['3'] is; a vehicle's or a mount's id finds
     nobody, as before), and P.zEntity at or above it. The gate's codemod (harness/gate-entity.cjs) moved every read of
     units by id onto it. Not P.entity, which resolves vehicles', mounts' and transports' string ids too: some of those
     sites are handed a mount's id (a round's owner) and found nobody, and must go on finding nobody. */
  ZP.unitById = function (                  id     ) {
    return typeof id === 'number' && id >= 16777216 ? this.zEntity(id) : this.units[id];
  };

  /* Every infected the battle holds (dead and fallen included: a caller keeps its own test of alive), in the order of the
     roll, as a new array. A loop over it sees the battle as it stood when it was called; the loops the gate moved onto it
     neither add a unit nor turn a man while they run (each was read for it, harness/gate-infected.cjs). */
  ZP.infectedAll = function (                ) {
    const out        = [], us = this.units;
    for (let i = 0; i < us.length; i++) { const u = us[i]; if (u.zombie) out.push(u); }
    const Z = this.Z;
    if (Z) Z.forRows((h     ) => { out.push(h); });
    return out;
  };

  /* fn(z) for every infected, in the order of the roll; one added while it runs is visited, as a for...of over this.units
     visits a unit pushed during the loop. */
  ZP.forInfected = function (                  fn                  ) {
    const us = this.units;
    for (let i = 0; i < us.length; i++) { const u = us[i]; if (u.zombie) fn(u); }
    const Z = this.Z;
    if (Z) Z.forRows(fn);
  };

  /* How many infected are on their feet on the map. */
  ZP.infectedCount = function (                ) {
    let n = 0;
    const us = this.units;
    for (let i = 0; i < us.length; i++) { const u = us[i]; if (u.zombie && u.alive && !u.editorRemoved) n++; }
    const Z = this.Z;
    if (Z) n += Z.count();
    return n;
  };

  /* ---- the rows beside the men: rounds, bursts and eyes ------------------------------------------------------------- */
  /* The infected a round's segment may strike, BESIDE the men the men index gave (ballistics.js): with no store, none. */
  ZP.infectedAlong = function (                  ax        , ay        , bx        , by        , r        , out       ) {
    out.length = 0;
    const Z = this.Z;
    if (Z) Z.along(ax, ay, bx, by, r, out);
    return out;
  };

  /* fn(z) for the infected within r of a burst, BESIDE the units its own loop went through (explosions.js): with no
     store, none. */
  ZP.infectedInBlast = function (                  x        , y        , r        , fn                  ) {
    const Z = this.Z;
    if (Z) Z.inBlast(x, y, r, fn);
  };

  /* Whom a man might see: everybody and every vehicle (weapons.js, operations.js), and with a store the rows inside his
     bound from the 16 m squares (V's crowd percepts wrap this, z-percept.js). A new array, as the spread it replaced. */
  ZP.perceptionCandidates = function (                  u     ) {
    const out = [...this.units, ...this.vehicles];
    const Z = this.Z;
    if (Z) Z.candidates(u, out);
    return out;
  };

  root.CinderSim = {
    Simulation, segmentBox, boxHalfX, boxHalfY, boxNear, MAT, dist, clamp,
    integrate: Simulation.prototype.step,
    fire: Simulation.prototype.shoot,
    menMoved() {},
  };
  if (typeof module !== 'undefined') module.exports = root.CinderSim;
})(typeof globalThis !== 'undefined' ? globalThis : this);

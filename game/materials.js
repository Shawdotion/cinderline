/* GENERATED from src/materials.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* materials.ts (Seed 7.1): what each material a battle is built of IS, as properties, and the questions the rules ask
   of it. Before this, a wall knew only its name, `o.material = 'brick'`, and every rule that cared kept its own private
   idea of brick: ricochet asked "steel or concrete?" in two places with two angles, wounds.js, sim.js and fire.js kept
   a table each, three files kept the same list of "hard" walls and two the same table of densities. Here there is one
   row per material: what it weighs, how strong and hard it is, how it burns, how it rings, whether it can be seen
   through; and a rule asks a row a question ("how much does this take out of a round?", "does this face turn a round
   coming in at this speed?") instead of asking a name. Maps still say "this wall is brick": that is content.

   The numbers the battle already used are kept exactly (the "kept" columns), so every rule rewritten to read them
   fights the battle it fought. The physical columns beside them are what the numbers ought to come from, with their
   sources; two rules read them now, behind CinderMaterials.model.on (S.materialsModel): which faces turn a round
   (ricochet), and how much of a round a man believes a thing stops when he picks his cover (by what he knows).
   With the switch off both rules are the old ones, to the bit. The design: design/SEED-71-materials.md. */
if (typeof CinderDMath === 'undefined' && typeof require === 'function' && typeof module === 'object') require('./dmath.js');

(function (root     ) {
  'use strict';
  const DM = CinderDMath;

  /* ---- the shapes ----------------------------------------------------------------------------------------------- */

  /* How a material burns: the chance a strong source lights it, the seconds of full fire it holds, how readily it
     passes it on (fire.js's own figures, kept). */
                                                                                               

  /* How a wall of it is put together, which decides how thick it is to a round: solid through its whole width, planks
     (a sheet, unless it is a tree, a log or a stump: then solid timber), a sheet (canvas, plate), studs (board on
     studs: town-raise.js prices it), a skin over studs (veneer), loose fill (sand), leaves and stems (hedge). */
                                                                                         

                 
                                                                                                     
                                                  
                                                    
                    
                                                                                                       
                                                                                                                     
                                                                                                                            
                                                                    
                       
                                                                                                                  
                                                                                                                        
                                                        
                                                                                             
                                                                            
                 
                                                                                                    
                                        
                                                
                                                                                                                 
                                                                                             
                                                                   
                                                                                           
                                                                                                           
                                                                 
                                                                            
                                                                                          
                                                                                                
                                                                                                                    
                                                                                                                
                                                                                               
                                                                                             
                                                                                                  
                    
                                                                                                                         
                                                                                                                        
                                                                                                     
                                   
   
                                   

  /* ---- the rows ------------------------------------------------------------------------------------------------- */

  /* A face's resistance to a crater by cavity expansion: R_s = S * fc, with S = 82 * fc^-0.544 (fc in MPa), for
     concrete (Frew, Hanchak, Green and Forrestal 1998); used for brick and stone too, as the same brittle family. */
  const cavity = (fc        ) => 82 * DM.pow(fc, -0.544) * fc;
  /* Its tensile strength from its compressive: Eurocode 2's mean for concrete, f_ctm = 0.30 fc^(2/3) (fc up to 50 MPa),
     taken for brick and stone as cavity is, the same brittle family. */
  const ctm = (fc        ) => 0.30 * DM.pow(fc, 2 / 3);

  /* Ricochet off sand and water is by inertia, not strength: the critical angle is about 18 degrees over
     sqrt(rho_round / rho_target) (Birkhoff et al. 1944; Johnson and Reid 1975). A jacketed lead round is ~10,000 kg/m3. */
  const BULLET_RHO = 1e4;
  const inertiaSin = (rho        ) => DM.sin((18 * Math.PI / 180) / Math.sqrt(BULLET_RHO / rho));

  const NONE = null;
  const ROWS                = [];
  const BY_NAME                              = Object.create(null);

  /* (The sky wave 7.41) A material's electrical constants, as ITU-R P.2040-1 (2015) Table 3 gives them for building
     materials (as recalled): concrete, brick, wood, glass and plasterboard by its fits, metal as a conductor of 1e7 S/m,
     the ground's medium dry fit for sand (15 f^-0.1 and 0.035 f^1.63, both of that fit: a sandbag's fill is not wet
     ground); stone is not in its table (EST: a dense limestone or granite, after the
     published measurements of rock near 1 GHz). One place for them, with the rest of what a material is, so that a
     radio wave meets the same brick a round does. */
  const ELEC                                    = {
    concrete: [5.24, 0, 0.0462, 0.7822, 1, 100], brick: [3.91, 0, 0.0238, 0.16, 1, 10], wood: [1.99, 0, 0.0047, 1.0718, 0.001, 100],
    sand: [15, -0.1, 0.035, 1.63, 1, 10], steel: [1, 0, 1e7, 0, 1, 100], canvas: [2, 0, 0.005, 1, 0.001, 100],
    frame: [2.73, 0, 0.0085, 0.9395, 1, 100], veneer: [3.91, 0, 0.0238, 0.16, 1, 10], stone: [7, 0, 0.012, 0.8, 1, 10],
    glass: [6.31, 0, 0.0036, 1.3394, 0.1, 100], alloy: [1, 0, 1e7, 0, 1, 100], titanium: [1, 0, 1e7, 0, 1, 100],
    laminate: [6.31, 0, 0.0036, 1.3394, 0.1, 100], bronze: [1, 0, 7e6, 0, 1, 100],
  };
  function add(row                                                                                                                                     )              {
    const r      = {
      id: ROWS.length, skin: null, vehicleT: null, timber: false, voiceAlt: null, fireTimber: null, burningNoun: null, tensileMPa: 0,
      elec: ELEC[row.name] || null,
      ...row,
    }       ;
    if (r.fire) Object.freeze(r.fire);
    if (r.fireTimber) Object.freeze(r.fireTimber);
    const frozen = Object.freeze(r);
    ROWS.push(frozen);
    BY_NAME[r.name] = frozen;
    return frozen;
  }

  /* The eight of sim.js's MAT, in its order (legacyMAT rebuilds MAT from them in that order). */
  add({
    name: 'concrete', noun: 'wall', density: 2400, strengthMPa: 30, faceMPa: cavity(30), tensileMPa: ctm(30), deflectSin: 0, porosity: .12,
    youngGPa: 30, lossFactor: .015, build: 'solid', sight: 'opaque',
    resistPerM: 40000, sheetT: NONE, oldResist: 95, color: '#999b8e',
    fire: { ignite: .016, fuel: 70, spread: .45 }, stopsFrags: true, pieceKg: 500, masonry: true,
    voice: 'concrete', voiceAlt: 'stone',
    sources: 'fc 20-40 MPa, porosity 10-15% (normal-weight concrete); cavity expansion, Frew et al. 1998',
  });
  add({
    name: 'brick', noun: 'wall', density: 1800, strengthMPa: 20, faceMPa: cavity(20), tensileMPa: ctm(20), deflectSin: 0, porosity: .18,
    youngGPa: 15, lossFactor: .015, build: 'solid', sight: 'opaque',
    resistPerM: 26000, sheetT: NONE, oldResist: 55, color: '#a17f68',
    fire: { ignite: .030, fuel: 110, spread: .7 }, stopsFrags: true, pieceKg: 400, masonry: true,
    voice: 'brick', voiceAlt: 'stone',
    sources: 'fired clay unit fc 10-50 MPa, masonry lower; porosity 10-25%',
  });
  add({
    name: 'wood', noun: 'fence', density: 500, strengthMPa: 40, faceMPa: 3 * 5, tensileMPa: 2.5, deflectSin: 0, porosity: .6,
    youngGPa: 11, lossFactor: .01, build: 'plank', sight: 'opaque', timber: true,
    resistPerM: 5000, sheetT: .045, oldResist: 14, color: '#a28e68',
    fire: { ignite: .16, fuel: 190, spread: 1.5 }, fireTimber: { ignite: .03, fuel: 120, spread: .55 },
    burningNoun: 'A timber building', stopsFrags: false, pieceKg: 35, masonry: false,
    voice: 'plank', voiceAlt: 'trunk',
    sources: 'pine ~500 kg/m3; 40 MPa along the grain, ~5 across (the face a round meets is cross-grain, 3x for the crater); in tension across the grain ~2.5 (EST: softwoods 2-3 MPa, the Wood Handbook as recalled)',
  });
  add({
    name: 'sand', noun: 'sandbags', density: 1600, strengthMPa: 0, faceMPa: 0, deflectSin: inertiaSin(1600), porosity: .38,
    youngGPa: .05, lossFactor: .2, build: 'fill', sight: 'opaque',
    resistPerM: 30000, sheetT: NONE, oldResist: 70, color: '#99967a',
    fire: { ignite: .005, fuel: 14, spread: .15 }, stopsFrags: false, pieceKg: 400, masonry: false,
    voice: 'sandbag',
    sources: 'dry sand 1600 kg/m3, no cohesion, friction 30-35 deg; ricochet by inertia, Johnson and Reid 1975 (~7 deg)',
  });
  add({
    name: 'steel', noun: 'wreck', density: 7850, strengthMPa: 250, faceMPa: 3 * 250, tensileMPa: 400, deflectSin: 0, porosity: 0,
    youngGPa: 200, lossFactor: 1e-4, build: 'sheet', sight: 'opaque',
    resistPerM: 500000, sheetT: .025, vehicleT: .07, oldResist: 150, color: '#667c72',
    fire: { ignite: .014, fuel: 45, spread: .35 }, stopsFrags: true, pieceKg: 150, masonry: false,
    voice: 'steel',
    sources: 'mild steel: yield 250 MPa, UTS 400, HB 120; a crater against ~3Y; ~7 mm stops 7.62 ball at short range',
  });
  add({
    name: 'canvas', noun: 'tent', density: 400, strengthMPa: 0, faceMPa: 0, deflectSin: 0, porosity: .5,
    youngGPa: 0, lossFactor: .3, build: 'sheet', sight: 'opaque',
    resistPerM: 500, sheetT: .004, oldResist: 2, color: '#7c7a5e',
    fire: { ignite: .38, fuel: 22, spread: 1.2 }, stopsFrags: false, pieceKg: NONE, masonry: false,
    voice: 'canvas',
    sources: 'cotton duck ~0.4 kg/m2; a membrane: it tears, it never turns a round',
  });
  add({
    name: 'frame', noun: 'wall', density: 120, strengthMPa: 0, faceMPa: 0, deflectSin: 0, porosity: .9,
    youngGPa: 0, lossFactor: .02, build: 'stud', sight: 'opaque',
    resistPerM: NONE, sheetT: NONE, oldResist: 8, color: '#b3a487',
    fire: { ignite: .12, fuel: 170, spread: 1.3 }, stopsFrags: false, pieceKg: NONE, masonry: false,
    voice: 'stud',
    sources: 'board, sheathing and siding on studs, mostly air (EST ~120 kg/m3 effective); FM 3-06.11: concealment only',
  });
  add({
    name: 'veneer', noun: 'wall', density: 1800, strengthMPa: 20, faceMPa: 0, deflectSin: 0, porosity: .5,
    youngGPa: 15, lossFactor: .015, build: 'skin', skin: 'brick', sight: 'opaque',
    resistPerM: NONE, sheetT: NONE, oldResist: 35, color: '#9a6c58',
    fire: { ignite: .07, fuel: 150, spread: 1 }, stopsFrags: false, pieceKg: NONE, masonry: false,
    voice: 'veneer',
    sources: 'one wythe of brick (90-100 mm) over a stud frame: as brick at its face, then frame',
  });
  /* The rest that objects carry, then the two used by sound only for now. */
  add({
    name: 'hedge', noun: 'hedge', density: 40, strengthMPa: 0, faceMPa: 0, deflectSin: 0, porosity: .95,
    youngGPa: 0, lossFactor: .3, build: 'leafy', sight: 'leafy',
    resistPerM: 260, sheetT: NONE, oldResist: NONE, color: '#5d6b4c',
    fire: NONE, stopsFrags: false, pieceKg: NONE, masonry: false,
    voice: 'hedge',
    sources: 'privet, hawthorn: 20-60 kg/m3 bulk (EST), stems and leaves, >90% air',
  });
  add({
    name: 'stone', noun: 'wall', density: 2650, strengthMPa: 100, faceMPa: cavity(100), tensileMPa: ctm(100), deflectSin: 0, porosity: .03,
    youngGPa: 50, lossFactor: .01, build: 'solid', sight: 'opaque',
    resistPerM: 30000, sheetT: NONE, oldResist: NONE, color: '#8f9185',
    fire: NONE, stopsFrags: false, pieceKg: NONE, masonry: true,
    voice: 'stone',
    sources: 'granite 130-200 MPa, limestone 30-250; 1-5% porous. Kept at the default 30000 J/m (theory ~74000)',
  });
  add({
    name: 'glass', noun: 'window', density: 2500, strengthMPa: 40, faceMPa: 0, tensileMPa: 40, deflectSin: 0, porosity: 0,
    youngGPa: 70, lossFactor: 1e-3, build: 'pane', sight: 'clear',
    resistPerM: 20000, sheetT: NONE, oldResist: NONE, color: '#8f9185',
    fire: NONE, stopsFrags: false, pieceKg: NONE, masonry: false,
    voice: 'glass',
    sources: 'soda-lime: tensile ~40 MPa, Knoop ~5.5 GPa, brittle: it shatters, never turns a round; (Glass) 20,000 J a metre (EST: a 6 mm pane takes some 120 J of a rifle round, which loses a few per cent of its speed)',
  });

  /* Over the river 7.4: an aircraft's skin. Aluminium alloy sheet a millimetre or two thick on frames: a rifle round punches
     through it and through the far side too, so a parked airliner hides a man and stops very little; the engines, the
     spars and the fuel in the wings are what stop rounds, and they are their own objects. */
  add({
    name: 'alloy', noun: 'airframe', density: 2780, strengthMPa: 440, faceMPa: 0, tensileMPa: 440, deflectSin: 0, porosity: 0,
    youngGPa: 73, lossFactor: 2e-3, build: 'sheet', sight: 'opaque',
    resistPerM: 300000, sheetT: .004, oldResist: NONE, color: '#9aa3a8',
    fire: { ignite: .02, fuel: 30, spread: .3 }, stopsFrags: false, pieceKg: 60, masonry: false,
    voice: 'steel',
    sources: '2024-T3 skin: 1-2 mm, UTS ~440 MPa; two skins and the frames between taken as 4 mm; resistance a little over half steel\'s per metre (EST)',
  });
  /* Hot metal 7.37.8: what armours an attack aircraft (airframe.ts reads both, by the thickness of each plate; no map
     builds of them). Titanium: Ti-6Al-4V armour plate, about 0.9 of rolled homogeneous armour's resistance for its
     thickness against small arms, and RHA about 1.6 of mild steel's, so some 1.4 times the battle's steel per metre (EST,
     from the mass efficiencies published for titanium armour, 1.5 to 1.8 against RHA, at 0.56 of its density). Laminate:
     transparent armour, glass plies bonded with polyvinyl butyral and backed with polycarbonate; about 40 mm stops a
     7.62 mm ball round (EST from the published ratings of armoured glass). */
  add({
    name: 'titanium', noun: 'armour', density: 4430, strengthMPa: 880, faceMPa: 0, tensileMPa: 950, deflectSin: 0, porosity: 0,
    youngGPa: 114, lossFactor: 2e-4, build: 'sheet', sight: 'opaque',
    resistPerM: 700000, sheetT: .025, oldResist: NONE, color: '#8c9094',
    fire: NONE, stopsFrags: true, pieceKg: 100, masonry: false,
    voice: 'steel',
    sources: 'Ti-6Al-4V: 4430 kg/m3, yield ~880 MPa, UTS ~950; mass efficiency against small arms 1.5-1.8 x RHA (EST resistance 1.4 x the battle\'s mild steel)',
  });
  add({
    name: 'laminate', noun: 'windscreen', density: 2300, strengthMPa: 40, faceMPa: 0, tensileMPa: 40, deflectSin: 0, porosity: 0,
    youngGPa: 60, lossFactor: 2e-3, build: 'pane', sight: 'clear',
    resistPerM: 90000, sheetT: NONE, oldResist: NONE, color: '#8f9b9f',
    fire: NONE, stopsFrags: true, pieceKg: NONE, masonry: false,
    voice: 'glass',
    sources: 'glass-PVB-polycarbonate transparent armour: ~40 mm stops 7.62 ball (EST from published armoured-glass ratings)',
  });
  /* (The statues 7.90) a cast bronze figure: a shell over its frame, mostly air, as a steel wreck's plates are */
  add({
    name: 'bronze', noun: 'statue', density: 8800, strengthMPa: 200, faceMPa: 3 * 200, deflectSin: 0, porosity: 0,
    youngGPa: 110, lossFactor: 2e-4, build: 'sheet', sight: 'opaque',
    resistPerM: 400000, sheetT: .015, oldResist: NONE, color: '#7a6a45',
    fire: NONE, stopsFrags: true, pieceKg: NONE, masonry: false,
    voice: 'steel',
    sources: 'cast statuary bronze: 8800 kg/m3, yield ~140-250 MPa (EST 200); a figure cast 10-20 mm thick (EST 15) on an iron frame; resistance EST 0.8 x the battle\'s mild steel; sounds as steel (EST)',
  });

  /* Anything a map calls by a name not in the table: "something solid", as every rule's fallback has always had it. */
  const DEFAULT              = Object.freeze({
    id: ROWS.length, name: 'default', noun: 'cover', density: 2000, strengthMPa: 0, faceMPa: 0, deflectSin: 0,
    porosity: 0, youngGPa: 0, lossFactor: .01, build: 'solid', skin: null, sight: 'opaque',
    resistPerM: 30000, sheetT: null, vehicleT: null, timber: false, oldResist: null, color: '#8f9185',
    fire: Object.freeze({ ignite: .02, fuel: 60, spread: .5 }), fireTimber: null, burningNoun: null,
    stopsFrags: false, pieceKg: 400, masonry: false, voice: 'concrete', voiceAlt: null, elec: ELEC.concrete,
    sources: 'the fallback every rule had: 30000 J/m (wounds.js), fire .02/60/.5 (fire.js), 400 kg/m3 (holdout.js)',
  }       );

  /* ---- the switch ------------------------------------------------------------------------------------------------- */

  /* on: the two rules that change a battle read the properties (ricochet; cover by belief). Off: the old rules.
     k: the one estimated constant, how much of the face's pressure a round must beat to open a crater, set so that
     mild steel turns a 600 m/s round below about 15 degrees. bulletRho: a jacketed lead round. rifleJ: the round a
     man reckons on when he has not seen what the enemy carries (EST). tally: a measuring tool's hook, null in play. */
  const model = {
    on: true, k: .16, bulletRho: BULLET_RHO, rifleJ: 3000,
    tally: null                                                                                               ,
  };

  /* ---- the accessors: the only way a rule sees a material ------------------------------------------------------ */

  function row(name                           )              {
    return (name != null && BY_NAME[name]) || DEFAULT;
  }
  function of(o                                          )              {
    return row(o ? o.material : null);
  }
  /* The face a round meets first: a veneer wall's brick skin, unless it is an inside partition (no skin there). */
  function face(o                                            )              {
    const m = of(o);
    return m.skin && !o.partition ? row(m.skin) : m;
  }
  const isTimber = (o     ) => o.fixture === 'tree' || o.fixture === 'log' || o.fixture === 'stump';

  /* How much of it a round goes through (m), wounds.js's rule moved here word for word: a tree, a log or a stump is
     solid timber through its width; otherwise a sheet is a sheet (a vehicle's plate thicker), and anything else is as
     thick as the box is along the axis the round came in by. The axis is read only when it is needed. */
  function through(o     , m             , hit                  )         {
    if (!(m.timber && isTimber(o))) {
      if (m.vehicleT != null && o.vehicle) return m.vehicleT;
      if (m.sheetT != null) return m.sheetT;
    }
    return hit.axis === 'x' ? o.w : hit.axis === 'y' ? o.d : o.h;
  }
  /* J per metre, the default's for a material whose walls are priced by their build (frame, veneer) when the build's
     own rule (town-raise.js) is not loaded. */
  const perMetre = (m             ) => m.resistPerM ?? DEFAULT.resistPerM ;

  /* A face turns a round when the round comes into it too slowly to open a crater: a hard face by its strength
     (1/2 rho vn^2 < k R_s, that is vn below sqrt(2 k R_s / rho)), sand and water by their inertia (vn below a fixed
     share of the speed). vn is the round's speed along the face's normal, which the flight has already. */
  function deflects(m             , vn        , v        )          {
    return .5 * model.bulletRho * vn * vn < model.k * m.faceMPa * 1e6 || vn < v * m.deflectSin;
  }
  /* The same as a speed (m/s): below it a round coming square-on would be turned. For tests and the record. */
  function deflectV(m             )         {
    return Math.sqrt(2 * model.k * m.faceMPa * 1e6 / model.bulletRho);
  }
  /* What the theory says a metre of it takes out of a 7.62 mm round at this speed: A (R_s + rho v^2), cavity expansion
     (Forrestal and Tzou 1997). Printed beside the kept number; no rule reads it yet. */
  function derivedPerM(m             , v        )         {
    if (m.build === 'stud' || m.build === 'skin' || m.build === 'leafy' || m.build === 'pane' || m.name === 'canvas') return NaN;
    return 4.56e-5 * (m.faceMPa * 1e6 + m.density * v * v);
  }

  /* ---- cover, by what a man believes ------------------------------------------------------------------------------
     A spot that hides a man from the threat is not therefore safe: a hedge, a tent or a stud wall hides him and stops
     nothing (FM 3-21.8; FM 3-06.11: frame walls are concealment only). How much of the threat's round he believes still
     arrives walks the line from the threat to the spot as shotCarries does (operations.js), and prices each thing on
     it by belief: what he knows of what stops rounds (`know`, 0 to 1) of its true resistance, and the rest as a thing
     he cannot see through, which to a man who knows nothing is a wall. Ground on the line stops it, and everybody
     knows so; so does a vehicle's hull (shotCarries the same). Nothing found on the line: whatever hides him is
     believed to stop it. Returns the share of the round he believes gets through, 0 to 1. */
                                                  
  function believedLeft(sim     , know        , a    , b    , E        )         {
    if (!(know > 0) || !sim.collisionCandidates || !sim.materialResistance) return 0;
    const segment = CinderSim.segmentBox;
    const hits                                                                       = [];
    for (const o of sim.collisionCandidates(a, b)) {
      if (o.editorRemoved) continue;
      const hit = segment(a, b, sim.worldBox ? sim.worldBox(o) : o);
      if (hit) hits.push(hit.nx === undefined ? { t: hit.t, axis: hit.axis, o } : { t: hit.t, axis: hit.axis, o, nx: hit.nx, ny: hit.ny });   // (Boxes that turn) a turned face keeps its normal
    }
    const ground = sim.groundHit ? sim.groundHit(a, b) : null;
    if (!hits.length) return 0;
    hits.sort((p, q) => p.t - q.t);
    const len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1;
    const dir                         = { x: (b.x - a.x) / len, y: (b.y - a.y) / len, z: (b.z - a.z) / len };
    let left = E;
    for (const h of hits) {
      if (ground && ground.t < h.t) return 0;
      if (h.o.vehicle || h.o.transport) return 0;
      const truth = sim.materialResistance(h.o, { energy: left }, h);
      /* (Glass) a pane is seen through: no man takes glass for a wall */
      const believed = h.o.clear ? truth : know * truth + (1 - know) * E;
      left -= believed / Math.max(.15, Math.abs(h.nx !== undefined ? dir.x * h.nx + dir.y * (h.ny          ) : (dir[h.axis] ?? 1)));   // (Boxes that turn) a turned face's own normal
      if (left <= 0) return 0;
    }
    if (ground) return 0;
    return left / E;
  }

  /* The round a man reckons the threat fires: the weapon's own, if he has seen the man who carries it; otherwise a
     rifle round. An infected (a row of the store, id S.Z_BASE and up) carries nothing that fires: the list of men is not
     read by its id (Faces in the crowd 7.37.24: this was the one read the gate had missed, reached once a man took cover
     from an infected), and the answer is the rifle round the read's undefined always gave. */
  function threatEnergy(sim     , u     , threat     )         {
    let who = threat && threat.weapon ? threat : null;
    if (!who && threat && typeof threat.id === 'number' && threat.id < 16777216 && sim.units) who = sim.units[threat.id] || null;
    if (who && who.weapon && sim.weaponSpec && u &&
      ((u.seen && u.seen.includes(who.id)) || (u.memory && u.memory.id === who.id && u.memory.source === 'sight'))) {
      const e = sim.weaponSpec(who).energy;
      if (e > 0) return e;
    }
    return model.rifleJ;
  }

  /* What the knowledge model says he knows of what stops rounds and fragments (cqb-know.js, the `cover` tenet:
     a gun owner .1, a trained soldier .3-.5, special forces near 1). Without the model, he knows. */
  function coverKnow(sim     , u     )         {
    return sim.cqbKnows ? sim.cqbKnows(u, 'cover') : 1;
  }

  /* ---- the old tables, rebuilt ------------------------------------------------------------------------------------ */

  /* sim.js's MAT, {resist, color} for its eight, in its key order: CinderSim.MAT is the same table it was. */
  function legacyMAT()                                                    {
    const out                                                    = {};
    for (const name of ['concrete', 'brick', 'wood', 'sand', 'steel', 'canvas', 'frame', 'veneer']) {
      const m = BY_NAME[name];
      out[name] = { resist: m.oldResist , color: m.color };
    }
    return out;
  }

  root.CinderMaterials = {
    rows: ROWS, DEFAULT, model,
    row, of, face, through, perMetre, deflects, deflectV, derivedPerM, isTimber,
    believedLeft, threatEnergy, coverKnow, legacyMAT,
  };
  if (typeof module !== 'undefined') module.exports = root.CinderMaterials;
})(typeof globalThis !== 'undefined' ? globalThis : this);

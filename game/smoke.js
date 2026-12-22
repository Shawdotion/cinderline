/* GENERATED from src/smoke.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* smoke.ts (Seed 7.1): the battle's smoke, through the field (smoke-field.ts).

   This is the glue between the field and the battle:

   - the kinds of smoke, each with its real filler and burn: an HC canister, a coloured signal, white phosphorus, a
     vehicle's discharger grenades, the craft's screens off a beach, plaster dust from a blast indoors, a burning
     building and a burning vehicle;
   - `smokeAdd`, the one way any file makes smoke; and the engine's three systems, which lay the walls, let the
     sources burn into the field, and step the field with the battle's wind;
   - what a man makes of it: whether a line is cut (`smokeClear`, under `sight`), how surely he makes out a shape
     through thin smoke (`smokeSee`, in the rate weapons.js builds certainty at), how much wider he shoots at a man
     he half sees (the aim), and where a man who knows how puts a screen so that it lies across the line in time
     (`smokeThrowPoint`).

   S.smokeFieldModel.on is the switch. Off (SWITCHES_OFF=smokeFieldModel), no field is made, `smokeAdd` pushes the
   very disc each creator pushed before, and every reader runs the 7.0.21 code: the battle is fought to the bit as it
   was. On, nothing goes into `sim.smokes` (a disc pushed there by older code is still honoured), and every number
   here comes from what the smoke is, what the air does and what the man knows; nothing is rolled. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const clamp                                              = CS.clamp;
  const dist                                 = CS.dist;
  const Field = root.CinderSmokeField;
  const ln = (x        ) => CinderDMath.ln(x), exp = (x        ) => CinderDMath.exp(x);

                                          

  /* ---- the kinds ------------------------------------------------------------------------------------------------ */

  /* Output is extinction: grammes of filler times the square metres of extinction a gramme makes once it is smoke
     (aerosol yield times mass extinction coefficient, the "figure of merit"). Measured values for HC and fog oil vary
     by a factor of 2-10 between trials (the OSTI report on HC and fog-oil extinction), so these are named here, one
     place to change.

       canister  ramps up to full over `ramp` s, holds, and falls off over the last `tail` share of its burn
       burst     puts `burst` of its smoke out in the first `ramp` s and the rest evenly to the end of its burn

     split is how it leaves the source between the three layers (L0 0-0.8, L1 0.8-2.2, L2 2.2-8 m): cold canister
     smoke low, phosphorus and fire hot, in pillars. */
                  
                  
                                                                     
                                                                                                                
                                    
                                                                            
                                                                                  
                                                                                             
                                    
                                                                                           
                                                                                                                               
                                     
   

  const KINDS                       = {
    /* AN-M8 HC: 19 oz of hexachloroethane-zinc (539 g), about two minutes (105-150 s quoted; FAS, Wikipedia). */
    HC: { label: 'HC smoke', filler: 539, merit: 3.5, ramp: 4, burn: [105, 150], tail: 0.15, burst: 0, split: [0.5, 0.4, 0.1], colour: [225, 227, 225] },
    /* M18 coloured smoke: 11.5 oz (326 g), 50-90 s (FAS, GlobalSecurity). A signal, not a screen: dye is weak. */
    signal: { label: 'coloured smoke', filler: 326, merit: 1.5, ramp: 3, burn: [50, 90], tail: 0.15, burst: 0, split: [0.5, 0.4, 0.1], colour: [126, 186, 112] },
    /* M15 / No. 77 class: about 15 oz of white phosphorus (425 g), most of it out in the burst. */
    WP: { label: 'white phosphorus', filler: 425, merit: 4.5, ramp: 3, burn: [63, 63], tail: 0, burst: 0.7, split: [0.15, 0.35, 0.5], humid: 1.3, colour: [236, 238, 240] },
    /* A vehicle's smoke grenade (RP/WP, EST 300 g each), fired in a salvo of four that bursts about 30 m out. */
    discharger: { label: 'discharger smoke', filler: 300, merit: 3.6, ramp: 2, burn: [42, 42], tail: 0, burst: 0.6, split: [0.25, 0.45, 0.3], colour: [232, 232, 230] },
    /* The craft's screens off a beach: HC canisters, as the grenade. */
    landing: { label: 'HC smoke', filler: 539, merit: 3.5, ramp: 4, burn: [105, 150], tail: 0.15, burst: 0, split: [0.5, 0.4, 0.1], colour: [225, 227, 225] },
    /* Plaster and brick dust off a blast indoors, per unit of blast: 20 g of fine powder (0.5 m2/g) and a kilogramme
       of grit (0.04 m2/g, EST), all at once. The grit falls in seconds; the powder hangs. */
    plaster: { label: 'plaster dust', filler: 1020, merit: 50 / 1020, ramp: 0.1, burn: [0.1, 0.1], tail: 0, burst: 1, split: [0.3, 0.5, 0.2], grit: 0.8, colour: [168, 156, 136] },
    /* A room fire of about 2 MW (1-3 MW, Babrauskas): 133 g/s of 15 MJ/kg fuel, soot yield 0.05 (Tewarson, SFPE),
       8.7 m2/g for soot (Mulholland and Croarkin): about 58 m2/s at full. */
    buildingFire: { label: 'fire smoke', filler: 133, merit: 0.05 * 8.7, ramp: 0, burn: [0, 0], tail: 0, burst: 0, split: [0.05, 0.2, 0.75], colour: [45, 42, 40] },
    /* A vehicle fire of about 4 MW (car fire tests): 93 g/s of diesel at 43 MJ/kg, soot yield 0.08 (EST). */
    vehicleFire: { label: 'fire smoke', filler: 93, merit: 0.08 * 8.7, ramp: 0, burn: [0, 0], tail: 0, burst: 0, split: [0.05, 0.25, 0.7], colour: [45, 42, 40] },
    /* Over the river 7.4: an aircraft burning on the apron, or a fuel tank: a kerosene pool fire of some tens of square
       metres, burning about 0.05 kg/m2/s (Babrauskas' pool-fire rates for kerosene, 0.039-0.055): a kilogramme and a half
       a second at full, soot yield about 0.04 (Tewarson, kerosene), 8.7 m2/g: the black column, almost all of it up high. */
    fuelFire: { label: 'fuel fire smoke', filler: 1500, merit: 0.04 * 8.7, ramp: 0, burn: [0, 0], tail: 0, burst: 0, split: [0.02, 0.1, 0.88], colour: [22, 21, 20] },
    /* (the kick 7.37.4) A gun's propellant smoke, per kilogramme of its charge (the scale is the charge in kg): what the
       charge's binders and a combustible case leave, 4 m2 a kilogramme (EST: a 120 mm's 8.1 kg makes some 32 m2, a cloud
       six metres across that a man behind its middle is lost in for a few seconds), laid out along the blast's jet in its
       first 0.3 s at the muzzle's height (gunlay.ts blastOf). */
    gunSmoke: { label: 'gun smoke', filler: 1000, merit: 0.004, ramp: 0.3, burn: [0.3, 0.3], tail: 0, burst: 1, split: [0.05, 0.45, 0.5], colour: [206, 204, 197] },
    /* The dust a gun's blast lifts off the ground, per square metre of ground it lifts from (the scale: gunlay.ts blastOf,
       from the blast's reach, the muzzle's height and the ground): 1.8 m2 of extinction off dry bare earth, a third of it
       thrown up over the turret (EST, set by what crews know and films show: a 120 mm fired level 2.3 m up over a dry
       field lifts some 150 m2, a fan of dust ten metres out standing higher than the turret, and its own gunner loses his
       target in it for a second or two), four fifths of it grit that falls within seconds, the rest a haze that drifts.
       Off snow, the snow itself: whiter, and more of it down again in seconds. */
    blastDust: { label: 'blast dust', filler: 1000, merit: 0.0018, ramp: 0.4, burn: [0.4, 0.4], tail: 0, burst: 1, split: [0.3, 0.4, 0.3], grit: 0.8, colour: [170, 150, 116] },
    blastSnow: { label: 'blown snow', filler: 1000, merit: 0.0018, ramp: 0.35, burn: [0.35, 0.35], tail: 0, burst: 1, split: [0.3, 0.42, 0.28], grit: 0.85, colour: [236, 239, 242] },
    /* (Downwash) The dust a rotor's wash lifts off loose ground, and the snow off a snowfield, put in by downwash.ts as the
       wash lifts it (its amount and its layers are the wash's own, not these rows'): its colour and its share of grit,
       which falls. Mostly sand and silt hopping and lifted along the ground, its fines a haze (EST: as a blast's). */
    washDust: { label: 'rotor dust', filler: 1000, merit: 0.0018, ramp: 0.1, burn: [0.1, 0.1], tail: 0, burst: 1, split: [0.5, 0.35, 0.15], grit: 0.8, colour: [176, 158, 124] },
    washSnow: { label: 'rotor snow', filler: 1000, merit: 0.0018, ramp: 0.1, burn: [0.1, 0.1], tail: 0, burst: 1, split: [0.5, 0.35, 0.15], grit: 0.85, colour: [238, 241, 244] },
    /* (Bursts) What a shell's or a bomb's burst puts into the low air (burst.ts: its scale is grammes). Its soot: TNT is
       short of oxygen and burns black, 4 m^2 a gramme (fresh soot 8.7, lumped into coarse flakes in a fireball, EST), out
       in the first quarter second, hot, so most of it high. The fines of the earth its crater threw, 0.6 m^2 a gramme
       (silt and clay, EST), three quarters grit that falls in seconds; their colour the ground's, paler for being fine and
       dry in the air (a dust storm is paler than its field): loam, sand, mud, the
       brick and stone of rubble and a road's bed, snow. Spray off water, which falls. */
    burstSoot: { label: 'burst smoke', filler: 1, merit: 4, ramp: 0.25, burn: [0.25, 0.25], tail: 0, burst: 1, split: [0.12, 0.33, 0.55], colour: [44, 41, 38] },
    burstEarth: { label: 'thrown earth', filler: 1, merit: 0.6, ramp: 0.5, burn: [0.5, 0.5], tail: 0, burst: 1, split: [0.35, 0.45, 0.2], grit: 0.75, colour: [146, 128, 104] },
    burstSand: { label: 'thrown sand', filler: 1, merit: 0.6, ramp: 0.5, burn: [0.5, 0.5], tail: 0, burst: 1, split: [0.35, 0.45, 0.2], grit: 0.8, colour: [192, 172, 138] },
    burstMud: { label: 'thrown mud', filler: 1, merit: 0.6, ramp: 0.5, burn: [0.5, 0.5], tail: 0, burst: 1, split: [0.4, 0.45, 0.15], grit: 0.88, colour: [114, 102, 88] },
    burstRubble: { label: 'stone dust', filler: 1, merit: 0.6, ramp: 0.5, burn: [0.5, 0.5], tail: 0, burst: 1, split: [0.35, 0.45, 0.2], grit: 0.7, colour: [166, 152, 138] },
    burstSnow: { label: 'thrown snow', filler: 1, merit: 0.6, ramp: 0.4, burn: [0.4, 0.4], tail: 0, burst: 1, split: [0.35, 0.45, 0.2], grit: 0.85, colour: [236, 239, 242] },
    /* (Bursts) the skirt's own dust: rolled out low, most of it in the first two metres, coarse */
    burstSkirt: { label: 'blast skirt', filler: 1000, merit: 0.0018, ramp: 0.4, burn: [0.4, 0.4], tail: 0, burst: 1, split: [0.5, 0.38, 0.12], grit: 0.85, colour: [170, 150, 116] },
    burstSkirtSnow: { label: 'blown snow', filler: 1000, merit: 0.0018, ramp: 0.35, burn: [0.35, 0.35], tail: 0, burst: 1, split: [0.5, 0.38, 0.12], grit: 0.88, colour: [236, 239, 242] },
    burstSpray: { label: 'spray', filler: 1, merit: 0.3, ramp: 0.6, burn: [0.6, 0.6], tail: 0, burst: 1, split: [0.3, 0.45, 0.25], grit: 0.92, colour: [232, 236, 240] },
  };
  const KIND_NAMES = Object.keys(KINDS);

  /* What a man makes of it (section 3 of the design). C0 is how far a thing stands out from its background,
     eps the least contrast the eye takes for a shape. Beyond tau* = ln(C0 / eps) he is hidden. */
  const SEE = {
    contrastMan: 0.3,           // a clothed man against soil or foliage, 0.2-0.5 (EST)
    contrastVehicle: 0.4,       // a hull, darker and squarer (EST)
    flashDay: 3,                // a muzzle flash is a bright point (EST)
    flashNight: 20,
    epsDay: 0.02,               // Koschmieder's 2%; Blackwell's large-target thresholds 0.01-0.02
    epsDusk: 0.05,
    epsNight: 0.2,              // thresholds rise about tenfold at starlight (Blackwell)
    epsNightSight: 0.06,        // through a tube: its noise (EST)
    aimWiden: 1.0,              // spread x (1 + this x (1 - f)): an outline is left (EST; darkness is 1.3)
  };
  /* (Through the gaps 7.290) The deepest smoke any of a man's questions about a line can turn on: the brightest thing
     against the keenest eye in each light (a muzzle flash at night through a night sight, an elite eye: ln(20 / 0.048),
     about 6.0), and one more to spare. Past it every question has its answer (hidden, not sure at all, smoke already),
     so their walk stops there: a young screen's core is thicker than that, and the line beyond it need not be walked. */
  const DEEPEST = 1 + Math.max(ln(SEE.flashDay / (Math.min(SEE.epsDay, SEE.epsDusk) * (1.4 - 0.6))),
    ln(SEE.flashNight / (Math.min(SEE.epsNight, SEE.epsNightSight) * (1.4 - 0.6))));

  const SF = Sim.smokeFieldModel || (Sim.smokeFieldModel = {});
  if (SF.on === undefined) SF.on = true;
  Object.assign(SF, { kinds: KINDS, see: SEE, stats: { emitters: 0, runs: 0 } });

  const isOn = () => SF.on === true;

  /* ---- each battle's sources ------------------------------------------------------------------------------------- */

  /* The emitters burning now, one row each in an engine table (typed columns). Kept with the field: a mode that
     starts its battle again sets sim.smokeField to null, and these go with it. */
  const EMITTER_COLUMNS = {
    x: 'f64', y: 'f64', born: 'f64', done: 'f64', ramp: 'f32', burn: 'f32', tail: 'f32', rate: 'f64', total: 'f64',
    burst: 'f32', l0: 'f32', l1: 'f32', l2: 'f32', dust: 'f32', src: 'u8', team: 'i8', id: 'i32', indoor: 'u8',
    rad: 'f32',
  }         ;
  /* (the kick 7.37.4) what made the smoke in a place, kept a while after its source has burnt out, for the colour it is
     drawn in (colourAt): a signal's green stays green, a gun's dust off snow stays white */
                                                                 
  const MADE_FOR = 120, MADE_MAX = 96;
                     
                                                                            
                   
                               
                    
                                        
                                                                                                                   

                                           
                 
   
                                                                                  
  const sourcesByField = new WeakMap                 ();

  function sourcesOf(field        )          {
    let s = sourcesByField.get(field);
    if (!s) {
      s = { rows: CinderEngine.table('smoke.emitters', EMITTER_COLUMNS, { capacity: 16 }), nextId: 1, clouds: new Map(), seeTick: -1, seeMemo: new Map(), lineTime: -1, lineMemo: new Map(), made: [] };
      sourcesByField.set(field, s);
    }
    return s;
  }

  /* ---- the world as the field sees it -------------------------------------------------------------------------- */

  /* What stands in a rectangle, from the battle's spatial grid (operations.js rebuildSpatial) when it has one. */
  function solidsIn(sim     , x0        , y0        , x1        , y1        )        {
    const out        = [];
    const C = sim.GRID_CELL, pad = sim.GRID_PAD, cells = sim.cells, W = sim.gridW, H = sim.gridH;
    const keep = (o     ) => o && o.hp > 0 && !o.editorRemoved && o.h > 0 && o.x + o.w / 2 >= x0 && o.x - o.w / 2 <= x1 && o.y + o.d / 2 >= y0 && o.y - o.d / 2 <= y1;
    if (cells && C > 0 && W > 0) {
      const seen = new Set     ();
      const gx0 = Math.max(0, Math.floor(x0 / C) + pad), gx1 = Math.min(W - 1, Math.floor(x1 / C) + pad);
      const gy0 = Math.max(0, Math.floor(y0 / C) + pad), gy1 = Math.min(H - 1, Math.floor(y1 / C) + pad);
      for (let gy = gy0; gy <= gy1; gy++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          const list = cells[gy * W + gx];
          if (!list) continue;
          for (const o of list) if (!seen.has(o)) { seen.add(o); if (keep(o)) out.push(o); }
        }
      }
      return out;
    }
    for (const o of sim.objects || []) if (keep(o)) out.push(o);
    return out;
  }

  /* How much of a thing's box stops air: a hedge half (EST), a hedgehog's three bars hardly at all. */
  function solidity(o     )         {
    if (o.fixture === 'hedge') return 0.5;
    if (o.fixture === 'hedgehog') return 0.15;
    /* (The mayfly 7.348) a thing that says how much of its box is in the air's way (a wire mesh, a rope net) */
    if (typeof o.solidity === 'number') return o.solidity;
    return 1;
  }

  function geometryOf(sim     ) {
    return {
      /* (Big guns) over water the smoke lies on the water's surface, not the bottom (the air's own ground, air.ts groundAt) */
      groundAt: (x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) || 0 : 0) + (sim.waterDepth ? sim.waterDepth(x, y) || 0 : 0),
      roofedAt: (x        , y        ) => !!(sim.buildingAt && sim.buildingAt(x, y)),
      solidsIn: (x0        , y0        , x1        , y1        ) => solidsIn(sim, x0, y0, x1, y1),
      solidity,
    };
  }

  function fieldOf(sim     )      {
    if (!sim.smokeField) sim.smokeField = Field.create(sim.map.w, sim.map.h, geometryOf(sim));
    return sim.smokeField;
  }

  /* The air for the field: the battle's wind (environment.js, a 10 m wind constant for the battle), the ground's
     roughness (open country 0.1 m, woods 0.3, a town 0.5; Wieringa's classes, EST by setting) and whether the air
     has settled for the night. */
  function airOf(sim     ) {
    const w = sim.wind || { x: 0, y: 0 };
    const env = sim.environment || (Sim.settings && Sim.settings.environment) || '';
    const z0 = env === 'urban' ? 0.5 : env === 'woodland' ? 0.3 : 0.1;
    const light = sim.ambientLight ? sim.ambientLight() : 1;
    const air      = { wx: w.x || 0, wy: w.y || 0, z0, night: light < 0.5 };
    /* Living ground: the wind in gusts (sward.js, one field W(x, y, z, t) for every reader, the gustModel switch), the same
       field the grass bends in; each tile of the field is stepped in the wind at its middle, turned and stretched by the
       gust there */
    const g = Math.min(0.8, Math.max(0, (w.gust || 1) - 1));
    if (Sim.gustModel && Sim.gustModel.on === true && Sim.gustTurn && g > 0 && (air.wx || air.wy)) {
      const run = Sim.gustRun(sim, sim.time), salts = Sim.gustSalts(sim);
      air.gust = (x        , y        ) => Sim.gustTurn(sim, x, y, sim.time, run, salts);
      air.gustMax = 1 + 0.8 * g;
    }
    /* (Downwash) and the air the battle's machines stir along the ground: a rotor's wash (downwash.ts), its discs, its
       velocity in each layer and the friction it puts on the ground */
    const D = root.CinderDownwash;
    if (D && D.airFlows) D.airFlows(sim, air);
    /* (The proving air 7.197) and the gusts put into the air (air-events.ts), where they reach the field's layers */
    const AEv = root.CinderAirEvents;
    if (AEv && AEv.airFlows) AEv.airFlows(sim, air);
    return air;
  }

  /* ---- smokeAdd: the one emitter for every creator ---------------------------------------------------------------- */

                        
                                                                                                                     
                                                                                                                   
                         
                                                             
                                                                        
                                                                                                                       
                                                                                                                      
                                                                                                                           
   

  /* The filler's whole output (m2) and its burn (s), for this canister. */
  function outputOf(sim     , kind      , opts            )                                  {
    const draw = typeof opts.draw === 'number' ? opts.draw : 0.5;
    const burn = kind.burn[0] + draw * (kind.burn[1] - kind.burn[0]);
    let total = kind.filler * kind.merit * (opts.scale || 1);
    if (kind.humid && (sim.weather === 'RAIN' || sim.weather === 'FOG')) total *= kind.humid;
    return { total, burn };
  }

  const baseAdd = P.smokeAdd;
  P.smokeAdd = function (           name        , x        , y        , opts             = {}) {
    /* Off: exactly what the creator pushed before (operations.js). */
    if (!isOn()) return baseAdd.call(this, name, x, y, opts);
    /* A man putting smoke down by hand puts it where he knows to. */
    if (opts.thrower && opts.threat) {
      const at = this.smokeThrowPoint(opts.thrower, opts.threat);
      x = at.x; y = at.y;
    }
    /* A vehicle's dischargers fire a salvo of four, fanned 20 degrees apart across the bearing, bursting about 30 m
       out (EST): a wall across the threat's line, not one puff in front of the hull. */
    if (opts.salvo) {
      const { x: vx, y: vy, bearing } = opts.salvo;
      let first = 0;
      for (const fan of [-30, -10, 10, 30]) {
        const a = bearing + fan * Math.PI / 180;
        const at = { x: vx + CinderDMath.cos(a) * 30, y: vy + CinderDMath.sin(a) * 30 };
        const p = this.clampMap ? this.clampMap(at, 2) : at;
        const id = addRow(this, name, p.x, p.y, opts);
        first ||= id;
      }
      return first;
    }
    return addRow(this, name, x, y, opts);
  };

  /* One burning source, one row. */
  function addRow(sim     , name        , x        , y        , opts            )         {
    const kind = KINDS[name] || KINDS.HC;
    const field = fieldOf(sim), src = sourcesOf(field), T = src.rows;
    const { total, burn } = outputOf(sim, kind, opts);
    const r = T.add(), c = T.col;
    const ramp = Math.max(kind.ramp, 1e-3), tail = kind.tail * burn;
    c.x[r] = x; c.y[r] = y; c.born[r] = sim.time; c.done[r] = 0;
    c.ramp[r] = ramp; c.burn[r] = Math.max(burn, ramp); c.tail[r] = tail;
    /* A canister's full rate is set so that the whole of its filler comes out over the shaped burn. */
    c.rate[r] = kind.burst ? 0 : total / Math.max(1e-3, burn - ramp / 2 - tail / 2);
    c.total[r] = total; c.burst[r] = kind.burst;
    c.l0[r] = kind.split[0]; c.l1[r] = kind.split[1]; c.l2[r] = kind.split[2];
    c.dust[r] = kind.grit || 0;
    c.src[r] = Math.max(0, KIND_NAMES.indexOf(name));
    c.team[r] = opts.team == null ? -1 : opts.team;
    c.id[r] = src.nextId++;
    c.indoor[r] = Field.roofedAt(field, x, y) ? 1 : 0;
    c.rad[r] = opts.radius && opts.radius > 0.5 ? Math.min(opts.radius, 8) : 0;
    SF.stats.emitters++;
    /* what made it, for its colour once it has burnt out */
    const M = src.made;
    M.push({ x, y, t: sim.time, src: c.src[r] });
    while (M.length > MADE_MAX || (M.length && sim.time - M[0].t > MADE_FOR)) M.shift();
    return c.id[r];
  }

  /* (Downwash) A source the battle works out step by step itself (a rotor's wash lifting dust, downwash.ts): `amount` m2
     of extinction of kind `name` put in at (x, y) by the shares given for each layer, its grit into the dust that falls;
     what made it noted for its colour where no note of it is within 20 m and 10 s. */
  function putKind(sim     , name        , x        , y        , amount        , l0        , l1        , l2        )       {
    if (!isOn() || !(amount > 0)) return;
    const kind = KINDS[name] || KINDS.blastDust, field = fieldOf(sim), M = sourcesOf(field).made, src = Math.max(0, KIND_NAMES.indexOf(name));
    put(field, x, y, amount, l0, l1, l2, kind.grit || 0, Field.roofedAt(field, x, y));
    for (let i = M.length - 1; i >= 0 && i >= M.length - 8; i--) {
      const m = M[i];
      if (m.src === src && sim.time - m.t < 10 && (m.x - x) ** 2 + (m.y - y) ** 2 < 400) return;
    }
    M.push({ x, y, t: sim.time, src });
    while (M.length > MADE_MAX || (M.length && sim.time - M[0].t > MADE_FOR)) M.shift();
  }

  /* (Lighter air 7.195) The same over a square of ground, size metres from (x0, y0), evenly: what the ground gives up all
     over itself (a rotor's wash lifting dust from a 4 m square, downwash.ts). Its fine share to the smoke, its grit to the
     dust that falls; under a roof the top layer's share goes to the one below, cell by cell (smoke-field.ts injectSquare). */
  function putKindSquare(sim     , name        , x0        , y0        , size        , amount        , l0        , l1        , l2        )       {
    if (!isOn() || !(amount > 0)) return;
    const kind = KINDS[name] || KINDS.blastDust, field = fieldOf(sim), M = sourcesOf(field).made, src = Math.max(0, KIND_NAMES.indexOf(name));
    const grit = kind.grit || 0, fine = amount * (1 - grit), coarse = amount * grit;
    if (fine > 0) {
      Field.injectSquare(field, x0, y0, size, 0, fine * l0); Field.injectSquare(field, x0, y0, size, 1, fine * l1); Field.injectSquare(field, x0, y0, size, 2, fine * l2);
    }
    if (coarse > 0) {
      Field.injectSquare(field, x0, y0, size, 0, coarse * l0, true); Field.injectSquare(field, x0, y0, size, 1, coarse * l1, true); Field.injectSquare(field, x0, y0, size, 2, coarse * l2, true);
    }
    const x = x0 + size / 2, y = y0 + size / 2;
    for (let i = M.length - 1; i >= 0 && i >= M.length - 8; i--) {
      const m = M[i];
      if (m.src === src && sim.time - m.t < 10 && (m.x - x) ** 2 + (m.y - y) ** 2 < 400) return;
    }
    M.push({ x, y, t: sim.time, src });
    while (M.length > MADE_MAX || (M.length && sim.time - M[0].t > MADE_FOR)) M.shift();
  }

  /* (The mayfly 7.348) The same into the one cell that holds (x, y): what a narrow jet lifts from a metre of ground
     (downwash.ts, which works such a jet cell by cell). It keeps no note of what made it: the caller notes each kind once
     for the whole jet (noteKind), where a note for every cell searched the list fifty times a jet. */
  function putKindCell(sim     , name        , x        , y        , amount        , l0        , l1        , l2        )       {
    if (!isOn() || !(amount > 0)) return;
    const kind = KINDS[name] || KINDS.blastDust, field = fieldOf(sim);
    const grit = kind.grit || 0, fine = amount * (1 - grit), coarse = amount * grit;
    if (fine > 0) Field.injectCell(field, x, y, fine * l0, fine * l1, fine * l2);
    if (coarse > 0) Field.injectCell(field, x, y, coarse * l0, coarse * l1, coarse * l2, true);
  }
  /* What made the smoke about (x, y), noted for its colour where no note of it is within 20 m and 10 s. */
  function noteKind(sim     , name        , x        , y        )       {
    if (!isOn()) return;
    const field = fieldOf(sim), M = sourcesOf(field).made, src = Math.max(0, KIND_NAMES.indexOf(name));
    for (let i = M.length - 1; i >= 0 && i >= M.length - 8; i--) {
      const m = M[i];
      if (m.src === src && sim.time - m.t < 10 && (m.x - x) ** 2 + (m.y - y) ** 2 < 400) return;
    }
    M.push({ x, y, t: sim.time, src });
    while (M.length > MADE_MAX || (M.length && sim.time - M[0].t > MADE_FOR)) M.shift();
  }

  /* How much of its smoke an emitter has put out by age a (m2): the integral of its rate. */
  function outputBy(c     , r        , a        )         {
    const burn = c.burn[r], ramp = c.ramp[r];
    if (a <= 0) return 0;
    if (a >= burn) a = burn;
    if (c.burst[r] > 0) {
      const b = c.burst[r];
      return c.total[r] * (b * Math.min(1, a / ramp) + (1 - b) * clamp((a - ramp) / Math.max(1e-3, burn - ramp), 0, 1));
    }
    const R = c.rate[r], T = c.tail[r], fall = burn - T;
    if (a <= ramp) return R * a * a / (2 * ramp);
    const atHold = R * ramp / 2;
    if (a <= fall) return atHold + R * (a - ramp);
    const into = a - fall, atFall = atHold + R * (fall - ramp);
    return atFall + R * (into - into * into / (2 * T));
  }

  /* (the kick 7.37.4) A source with a footprint lays its amount over the cells within rad of it, more in the middle,
     (1 - d^2 / rad^2) each, shared so the whole is the amount, and each cell's share spread over the 3 x 3 cells round it
     as a point's is. (Plume 7.280) Those weights, the two spreads in one, made once for each radius and laid by the field
     in one pass (smoke-field.ts injectWeights): the same cells, the same amounts. */
  const FOOT = new Map                                        ();
  function footOf(rad        )                                 {
    const had = FOOT.get(rad);
    if (had) return had;
    const n = Math.ceil(rad), m = n + 1, side = 2 * m + 1, w = new Float64Array(side * side);
    let sum = 0;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const q = 1 - (i * i + j * j) / (rad * rad); if (q > 0) sum += q; }
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const q = 1 - (i * i + j * j) / (rad * rad);
      if (q > 0) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) w[(j + dj + m) * side + i + di + m] += q / sum / 9;
    }
    if (FOOT.size >= 64) FOOT.clear();
    const K = { m, w };
    FOOT.set(rad, K);
    return K;
  }

  /* Into the field, by layer. Under a roof the top layer is the ceiling: what would rise into it stays in L1. */
  function put(field     , x        , y        , amount        , l0        , l1        , l2        , grit        , indoor         , rad         )       {
    if (!(amount > 0)) return;
    if (indoor) { l1 += l2; l2 = 0; }
    if (rad && rad > 0.5) {
      const K = footOf(rad), fine = amount * (1 - grit), coarse = amount * grit;
      if (fine > 0) Field.injectWeights(field, x, y, K.m, K.w, fine * l0, fine * l1, fine * l2);
      if (coarse > 0) Field.injectWeights(field, x, y, K.m, K.w, coarse * l0, coarse * l1, coarse * l2, true);
      return;
    }
    const fine = amount * (1 - grit), coarse = amount * grit;
    if (fine > 0) {
      Field.inject(field, x, y, 0, fine * l0); Field.inject(field, x, y, 1, fine * l1); Field.inject(field, x, y, 2, fine * l2);
    }
    if (coarse > 0) {
      Field.inject(field, x, y, 0, coarse * l0, true); Field.inject(field, x, y, 1, coarse * l1, true); Field.inject(field, x, y, 2, coarse * l2, true);
    }
  }

  function emitRows(sim     , field     )       {
    const src = sourcesOf(field), T = src.rows, c = T.col;
    for (let r = 0; r < T.count; r++) {
      const age = sim.time - c.born[r];
      const amount = outputBy(c, r, age) - outputBy(c, r, c.done[r]);
      c.done[r] = age;
      put(field, c.x[r], c.y[r], amount, c.l0[r], c.l1[r], c.l2[r], c.dust[r], c.indoor[r] === 1, c.rad[r]);
    }
    for (let r = T.count - 1; r >= 0; r--) if (sim.time - c.born[r] >= c.burn[r]) T.removeSwap(r);
  }

  /* A fire's smoke follows how hard it burns; a small fire (a molotov's pool, a burning hedge) is not a burning room,
     so the room fire's rate is scaled by its area against a room fire's (radius 3.5 m, EST). */
  function emitFires(sim     , field     , dt        )       {
    const B = KINDS.buildingFire, V = KINDS.vehicleFire;
    for (const f of sim.fires || []) {
      if (!(f.intensity > 0.02)) continue;
      /* a fire that says what it burns (a fuel fire, Over the river 7.4) puts out that kind's smoke, at full for its size */
      const K = f.smokeKind && KINDS[f.smokeKind] ? KINDS[f.smokeKind] : B;
      const size = K === B ? clamp((f.r * f.r) / (3.5 * 3.5), 0.15, 1.5) : clamp(f.r / 4, 0.4, 2);
      const rate = K.filler * K.merit * f.intensity * size;
      put(field, f.x, f.y, rate * dt, K.split[0], K.split[1], K.split[2], 0, Field.roofedAt(field, f.x, f.y));
    }
    for (const v of sim.vehicles || []) {
      if (!(v.fire > 0.3) || v.editorRemoved) continue;
      put(field, v.x, v.y, V.filler * V.merit * v.fire * dt, V.split[0], V.split[1], V.split[2], 0, false);
    }
  }

  function fireSmokeWanted(sim     )          {
    if (sim.fires && sim.fires.length) return true;
    for (const v of sim.vehicles || []) if (v.fire > 0.3) return true;
    return false;
  }

  /* ---- the engine's systems -------------------------------------------------------------------------------------- */

  CinderEngine.system({
    name: 'smoke.solids',
    reads: ['objects.hp', 'field.smoke.tiles'], writes: ['field.smoke.faces'],
    every: 1.0, phase: 'end', before: ['smoke.spread'],
    when: (sim     ) => isOn() && !!sim.smokeField,
    /* A wall that has fallen no longer shuts its faces: each tile laid from it is laid again. */
    run(sim     ) {
      const field = sim.smokeField;
      Field.eachTile(field, (grid     , slot        , solids              ) => {
        if (solids && solids.some((o) => !(o.hp > 0) || o.editorRemoved)) Field.relay(field, grid, slot);
      });
    },
  });

  CinderEngine.system({
    name: 'smoke.emit',
    reads: ['smoke.emitters', 'fire.fires', 'vehicles.fire', 'weather'], writes: ['field.smoke', 'smoke.emitters'],
    every: 0.1, phase: 'end', before: ['smoke.spread'],
    when: (sim     ) => isOn() && (!!sim.smokeField || fireSmokeWanted(sim)),
    run(sim     , dt        ) {
      const field = fieldOf(sim);
      emitRows(sim, field);
      emitFires(sim, field, dt);
    },
  });

  CinderEngine.system({
    name: 'smoke.spread',
    reads: ['field.smoke', 'field.smoke.faces', 'weather.wind'], writes: ['field.smoke'],
    every: 0.1, phase: 'end',
    when: (sim     ) => isOn() && !!sim.smokeField,
    run(sim     , dt        ) {
      SF.stats.runs++;
      Field.step(sim.smokeField, dt, airOf(sim));
    },
  });

  /* ---- what a man makes of it ------------------------------------------------------------------------------------ */

  function trainingOf(sim     , u     )         {
    if (!u) return 0.5;
    if (u.person && typeof u.person.training === 'number') return u.person.training;
    if (u.vehicle || u.zombie || u.id === undefined || !sim.ensurePerson) return 0.5;
    const p = sim.ensurePerson(u);
    return p && typeof p.training === 'number' ? p.training : 0.5;
  }

  /* How well a thing stands out: a man or a hull against the ground, or, for a few seconds after he fires, the flash. */
  function contrastOf(sim     , b     )         {
    const firingFor = (Sim.conspicuityModel && Sim.conspicuityModel.firingFor) ?? 3;
    if (b && !b.suppressor && sim.time - (b.shotAt ?? -99) < firingFor) return (sim.ambientLight ? sim.ambientLight() : 1) < 0.5 ? SEE.flashNight : SEE.flashDay;
    return b && b.vehicle ? SEE.contrastVehicle : SEE.contrastMan;
  }

  /* The least contrast he takes for a shape: by the light, and by what he knows of what a shape in smoke looks like
     (x 1.4 untrained to 0.8 elite: 0.028 to 0.016 by day). */
  function thresholdOf(sim     , a     )         {
    const light = sim.ambientLight ? sim.ambientLight() : 1;
    let eps = light >= 0.9 ? SEE.epsDay : light >= 0.5 ? SEE.epsDusk : (sim.gogglesOn && sim.gogglesOn(a) ? SEE.epsNightSight : SEE.epsNight);
    return eps * (1.4 - 0.6 * trainingOf(sim, a));
  }

  /* The depth at which b is lost to a: tau* = ln(C0 / eps). */
  function hiddenBeyond(sim     , a     , b     )         {
    return ln(contrastOf(sim, b) / thresholdOf(sim, a));
  }

  /* The eye and the point looked at, as `sight` takes them: his eye is the battle's one (operations.js eyeAt: by
     posture and build, leaning if he leans, a prone man's at his head); the target's chest-to-head height. */
  const EYE = { x: 0, y: 0, z: 0 };
  function eyeOf(sim     , a     )                                      {
    if (sim.eyeAt) return sim.eyeAt(a, EYE);
    const k = sim.bodyK ? sim.bodyK(a) : 1;
    EYE.x = a.lean ? a.x + a.leanX : a.x; EYE.y = a.lean ? a.y + a.leanY : a.y;
    EYE.z = (sim.heightAt ? sim.heightAt(a.x, a.y) || 0 : 0) + (a.vehicle ? 2 : (a.posture === 'prone' ? 0.4 : a.posture === 'crouch' ? 1.1 : 1.65) * k);
    return EYE;
  }
  /* (In strength 7.94) A vehicle is looked at where operations.js looks at it (Sim.hullLook: on a car or a motorbike, on
     itself, not 1.7 m up in the air over it), so the smoke is read along the line the eye draws. */
  function targetZ(sim     , b     )         {
    const k = sim.bodyK ? sim.bodyK(b) : 1;
    return (sim.heightAt ? sim.heightAt(b.x, b.y) || 0 : 0) + (b.vehicle ? (Sim.hullLook ? Sim.hullLook(b) : 1.7) : (b.posture === 'prone' ? 0.4 : b.posture === 'crouch' ? 0.95 : 1.4) * k);
  }

  /* The optical depth from a's eye to b.
     (Through the gaps 7.290) Walked through the billows a line costs several times what it did through the even mean,
     and a third of the lines the battle asks are asked twice: smokeClear under `sight`, then smokeSee. While the field
     stands still between its own steps (a tenth of a second) the same line has the same depth, so a line from the same
     eye to the same point is walked once; the field steps, and they are all walked afresh. It is walked only as deep as
     any question about it can turn on (DEEPEST). */
  function lineDepth(sim     , a     , b     , hit      )         {
    const field = sim.smokeField;
    if (!field || (!field.smoke.liveCount && !field.dust.liveCount)) return 0;
    const e = eyeOf(sim, a), tz = targetZ(sim, b);
    if (hit) return Field.depth(field, e.x, e.y, e.z, b.x, b.y, tz, hit);
    const src = sourcesOf(field);
    if (src.lineTime !== field.time) { src.lineTime = field.time; src.lineMemo.clear(); }
    let row = src.lineMemo.get(a);
    if (!row) src.lineMemo.set(a, (row = new Map()));
    const m = row.get(b);
    if (m && m[0] === e.x && m[1] === e.y && m[2] === e.z && m[3] === b.x && m[4] === b.y && m[5] === tz) return m[6];
    const tau = Field.depth(field, e.x, e.y, e.z, b.x, b.y, tz, undefined, DEEPEST);
    if (m) { m[0] = e.x; m[1] = e.y; m[2] = e.z; m[3] = b.x; m[4] = b.y; m[5] = tz; m[6] = tau; }
    else row.set(b, [e.x, e.y, e.z, b.x, b.y, tz, tau]);
    return tau;
  }

  /* Under `sight`: is the line from a to b clear of smoke? Off, the 7.0.21 test of the discs (operations.js). On, the
     discs first (any older code that still pushes one), then the field: the shape is there to be made out while its
     contrast through the smoke, C0 exp(-tau), is at least what his eye needs. */
  const baseClear = P.smokeClear;
  P.smokeClear = function (           a     , b     )          {
    if (!baseClear.call(this, a, b)) return false;
    if (!isOn() || !this.smokeField) return true;
    const tau = lineDepth(this, a, b);
    return tau === 0 || tau <= hiddenBeyond(this, a, b);
  };

  /* How surely he makes out b through the smoke between them, 1 in clear air falling to 0 at the threshold:
     f = ln(C0 T / eps) / ln(C0 / eps) = 1 - tau / tau*. Shapes come before detail: in thin smoke he is sure of a man
     later; at the edge, never. Off: 1, and the rate is the rate it was. Asked once per pair per step. */
  P.smokeSee = function (           u     , v     )         {
    if (!isOn() || !this.smokeField || !u || !v) return 1;
    const field = this.smokeField;
    if (!field.smoke.liveCount && !field.dust.liveCount) return 1;
    const src = sourcesOf(field);
    if (src.seeTick !== this.tick) { src.seeTick = this.tick; src.seeMemo.clear(); }
    let row = src.seeMemo.get(u);
    if (!row) src.seeMemo.set(u, (row = new Map()));
    const known = row.get(v);
    if (known !== undefined) return known;
    const tau = lineDepth(this, u, v);
    const star = hiddenBeyond(this, u, v);
    const f = tau === 0 ? 1 : star > 0 ? clamp(1 - tau / star, 0, 1) : 0;
    row.set(v, f);
    return f;
  };

  /* Aim: a man he half sees is a shape to shoot at, not a mark (as darkness widens aim, flares.js). */
  const baseSpec = P.weaponSpec;
  if (baseSpec) P.weaponSpec = function (           u     , need     ) {
    const w = baseSpec.call(this, u, need);
    if (!isOn() || !this.smokeField || !w || !w.spread || !u || u.zombie || !Sim.specNeeds(need, 'spread')) return w;
    const t = u.aimTarget != null ? this.entity(u.aimTarget) : null;
    if (!t) return w;
    const f = this.smokeSee(u, t);
    if (f < 1) w.spread = w.spread * (1 + SEE.aimWiden * (1 - f));
    return w;
  };

  /* Fire's smoke goes into the field with it on (smoke.emit); the old cylinder round each fire would count it twice. */
  const baseFireBlocks = P.fireBlocksSight;
  if (baseFireBlocks) P.fireBlocksSight = function (           a     , b     ) {
    if (isOn()) return false;
    return baseFireBlocks.call(this, a, b);
  };

  /* A room's cells as one man sees them (room-grid.js applySmoke): the high bit is the line to a man standing in the
     cell, the low bit to one crouched or crawling, each asked of the field; a room with smoke under its ceiling is
     blind standing and seen crawling. */
  P.smokeCellsSeen = function (           G     , vis            , ex        , ey        , ez        , zhi        , zlo        ) {
    const field = this.smokeField;
    if (!isOn() || !field || (!field.smoke.liveCount && !field.dust.liveCount)) return;
    const star = ln(SEE.contrastMan / thresholdOf(this, null));
    const n = G.n, gx = G.gx, gy = G.gy, gz = G.gz;
    for (let c = 0; c < n; c++) {
      let v = vis[c];
      if (!v) continue;
      if (v & 1 && Field.depth(field, ex, ey, ez, gx[c], gy[c], gz[c] + zhi, undefined, star) > star) v &= ~1;
      if (v & 2 && Field.depth(field, ex, ey, ez, gx[c], gy[c], gz[c] + zlo, undefined, star) > star) v &= ~2;
      vis[c] = v;
    }
  };

  /* ---- men using it: where to put a screen, when to go -------------------------------------------------------------- */

  const THROW_RANGE = 30;         // a smoke grenade's throw (grenades.js KINDS.SMOKE.range)

  /* Where a man puts smoke to screen himself (or his section) from a threat.

     The design had the ideal point upwind of the line by all the wind carries across it while the canister builds
     (u1 x (ramp + 2 s), 10 m in a 3 m/s crosswind), so that the plume would reach the line at strength. Measured in the
     field it is wrong: a canister's plume is thickest at its root, and a root 10 m off the line leaves the line in the
     thinned plume, so the trained men who did that blinded the gun in 9-14 s against 5 s for a man who threw on the
     line. What a man who knows smoke does is put it on the line, along it where the wind will lay the plume down the
     line (short when the wind runs on to the threat, long when it runs back at him), and upwind of it by the spread of
     his own throw (one standard deviation, as grenades.js throws: wider the farther and the more frightened he is), so
     that a throw that goes wide still lands where the wind brings its smoke back across the line rather than carrying
     it away. A canister that lands downwind of the line screens little.

     What he applies is what he knows: the upwind allowance comes in from training 0.2 to 0.7, the along-wind choice
     from 0.6 to 0.8; an untrained man throws on the line at his comfortable distance. When the smoke is for someone
     else (a section screening its pinned man), `throwers` are the men with smoke: a leader who knows (training 0.3
     and over) brings the point back along the line until one of them can reach it; nobody can throw to a point
     forty metres off, and a screen just in front of the pinned man still covers him as he goes back along the line.
     Where it lands is the throw's own (grenades.js). */
  P.smokeThrowPoint = function (           u     , threat       , training         , throwers          )        {
    const skill = typeof training === 'number' ? training : trainingOf(this, u);
    const l = Math.max(1, dist(u, threat)), dx = (threat.x - u.x) / l, dy = (threat.y - u.y) / l;
    const comfortable = Math.min(l * 0.4, 18);
    const air = airOf(this), u10 = Math.sqrt(air.wx * air.wx + air.wy * air.wy);
    let along = comfortable, upX = 0, upY = 0;
    if (u10 > 0.3) {
      const wx = air.wx / u10, wy = air.wy / u10, a = wx * dx + wy * dy;
      const ideal = a > 0 ? 12 - 4 * a : 12 + (THROW_RANGE - 12) * -a;
      along = comfortable + (Math.min(ideal, l - 4) - comfortable) * clamp((skill - 0.6) / 0.2, 0, 1);
      /* the crosswind direction (the along part of the wind only slides the plume along the line) */
      const cx = wx - a * dx, cy = wy - a * dy, cross = Math.sqrt(cx * cx + cy * cy);
      if (cross > 0.2) {
        const aim = this.skill && u && u.id !== undefined ? this.skill(u, 'marksmanship') ?? 0.5 : 0.5;
        /* his throw's sigma there (grenades.js throwGrenade); its dice are a sum of three uniforms x 1.15, whose standard
           deviation is 0.575 x 1.15 = 0.66 of it */
        const sigma = (0.05 * along + 0.35) * (1.25 - aim * 0.5) * (1 + (u && u.suppression || 0) * 0.8);
        const share = Field.windShare(Field.LAYER_MID[0], air.z0);
        const allowance = Math.min(0.66 * sigma, u10 * share * cross * (KINDS.HC.ramp + 2));
        const up = clamp((skill - 0.2) / 0.5, 0, 1);
        upX = -cx / cross * allowance * up; upY = -cy / cross * allowance * up;
      }
    }
    if (throwers && throwers.length && skill >= 0.3) {
      const reachable = (d        ) => throwers.some((m) => Math.sqrt((u.x + dx * d + upX - m.x) ** 2 + (u.y + dy * d + upY - m.y) ** 2) <= THROW_RANGE);
      while (along > 2 && !reachable(along)) along -= 1;
    }
    let x = u.x + dx * along + upX, y = u.y + dy * along + upY;
    const reach = Math.sqrt((x - u.x) ** 2 + (y - u.y) ** 2);
    if (reach > THROW_RANGE) { x = u.x + (x - u.x) * THROW_RANGE / reach; y = u.y + (y - u.y) * THROW_RANGE / reach; }
    return this.clampMap ? this.clampMap({ x, y }, 3) : { x, y };
  };

  /* The section's screen (grenades.js): its leader's knowledge decides where it goes. */
  function leaderOf(sim     , key     )      {
    const node = key != null && sim.commandNet && sim.commandNet.squads ? sim.commandNet.squads[key] : null;
    return node && node.leader != null && sim.unitById ? sim.unitById(node.leader) : null;
  }
  const baseScreenPoint = P.screenPoint;
  if (baseScreenPoint) P.screenPoint = function (           from     , threat     , to     , key      , men        ) {
    if (!isOn()) return baseScreenPoint.call(this, from, threat, to);
    const at = { x: (from.x + (to || from).x) / 2, y: (from.y + (to || from).y) / 2 };
    const leader = leaderOf(this, key) || (from && from.team != null && from.id != null ? from : null);
    const throwers = (men || []).filter((m) => m && m.alive && this.grenadeCount && this.grenadeCount(m, 'SMOKE') > 0);
    return this.smokeThrowPoint(at, threat, trainingOf(this, leader), throwers);
  };

  /* Is there smoke on the line already? Thick enough to matter (0.6 of what hides a man), or one of his side's
     canisters still burning within 20 m upwind of it that will be. */
  const baseAlready = P.smokeAlready;
  if (baseAlready) P.smokeAlready = function (           a     , b     , key      ) {
    const old = baseAlready.call(this, a, b);
    if (old || !isOn() || !this.smokeField) return old;
    const leader = leaderOf(this, key) || (a && a.team != null ? a : null);
    const tau = lineDepth(this, a, b);
    if (tau >= 0.6 * ln(SEE.contrastMan / thresholdOf(this, leader))) return true;
    return !!burningNear(this, a, b, leader ? leader.team : null, 20);
  };

  /* One of his side's sources still burning within `reach` m of the line a-b, upwind of it or on it. */
  function burningNear(sim     , a       , b       , team               , reach        )                                              {
    const field = sim.smokeField;
    if (!field) return null;
    const T = sourcesOf(field).rows, c = T.col, w = sim.wind || { x: 0, y: 0 };
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
    for (let r = 0; r < T.count; r++) {
      if (team != null && c.team[r] !== team) continue;
      const ex = c.x[r], ey = c.y[r];
      const t = clamp(((ex - a.x) * dx + (ey - a.y) * dy) / l2, 0, 1);
      const ox = ex - (a.x + dx * t), oy = ey - (a.y + dy * t), off = Math.sqrt(ox * ox + oy * oy);
      if (off > reach) continue;
      if (off > 4 && ox * w.x + oy * w.y > 0) continue; // downwind of the line: it will never cross it
      return { id: c.id[r], x: ex, y: ey };
    }
    return null;
  }

  /* A cloud he can use (ai-soldier.js smokeRun). With the field on, the gun's line to him is asked: when the smoke on
     it is thicker than what would hide the gun's shape from his eye, he cannot see the gun, and by the reciprocity of
     Beer and Lambert the gun cannot see him. A trained man (0.5 and over) waits for that; an untrained man goes as soon
     as smoke of his side is burning by his line, into a screen still building. The cloud is one object per source, so
     `smokeRun.cloud` comparisons stay stable as it drifts. */
  const baseScreen = P.smokeScreen;
  if (baseScreen) P.smokeScreen = function (           u     , threat     ) {
    const old = baseScreen.call(this, u, threat);
    if (old || !isOn() || !this.smokeField) return old;
    const field = this.smokeField, src = sourcesOf(field);
    const hit = { x: 0, y: 0, peak: 0 };
    const tau = lineDepth(this, threat, u, hit);
    const star = ln(SEE.contrastMan / thresholdOf(this, u));
    let x        , y        , id        ;
    if (tau > 0 && tau >= star) {
      const near = burningNear(this, hit, hit, null, 25);
      x = hit.x; y = hit.y; id = near ? near.id : 1e6 + Math.floor(hit.x / 16) * 4096 + Math.floor(hit.y / 16);
    } else if (trainingOf(this, u) < 0.5) {
      const near = burningNear(this, u, threat, u.team, 12);
      if (!near || dist(near, u) > 25 || dist(near, threat) > dist(u, threat) + 2) return null;
      x = near.x; y = near.y; id = near.id;
    } else return null;
    let cloud = src.clouds.get(id);
    if (!cloud) src.clouds.set(id, (cloud = { x, y, r: 4, id, thrown: true }));
    cloud.x = x; cloud.y = y;
    cloud.r = hit.peak > 0 ? clamp(tau / hit.peak / 2, 2, 12) : 4;
    return cloud;
  };

  /* ---- for the drawing and the tools -------------------------------------------------------------------------------- */

  /* The colour of the smoke near a point: the nearest source's kind (soot by a fire, grey-white by a canister). */
  function colourAt(sim     , x        , y        , dust          )                           {
    const field = sim.smokeField;
    /* (the kick 7.37.4) what made the smoke here, burning now or burnt out in the last two minutes (Made): dust by the
       nearest source of dust (a gun's off the earth, or off snow; plaster otherwise), smoke by the nearest of the rest */
    const made = field ? sourcesOf(field).made : null;
    if (dust) {
      let best = KINDS.plaster.colour, d2 = 40 * 40;
      if (made) for (const m of made) {
        const k = KINDS[KIND_NAMES[m.src]];
        if (!k.grit) continue;
        const e = (m.x - x) ** 2 + (m.y - y) ** 2;
        if (e < d2) { d2 = e; best = k.colour; }
      }
      return best;
    }
    let best = KINDS.HC.colour, d2 = 70 * 70;
    if (field) {
      const T = sourcesOf(field).rows, c = T.col;
      for (let r = 0; r < T.count; r++) {
        const e = (c.x[r] - x) ** 2 + (c.y[r] - y) ** 2;
        if (e < d2) { d2 = e; best = KINDS[KIND_NAMES[c.src[r]]].colour; }
      }
      if (made) for (const m of made) {
        const k = KINDS[KIND_NAMES[m.src]];
        if (k.grit) continue;
        const e = (m.x - x) ** 2 + (m.y - y) ** 2;
        if (e < d2) { d2 = e; best = k.colour; }
      }
    }
    for (const f of sim.fires || []) { const e = (f.x - x) ** 2 + (f.y - y) ** 2; if (f.intensity > 0.1 && e < d2) { d2 = e; best = KINDS.buildingFire.colour; } }
    for (const v of sim.vehicles || []) { const e = (v.x - x) ** 2 + (v.y - y) ** 2; if (v.fire > 0.3 && e < d2) { d2 = e; best = KINDS.vehicleFire.colour; } }
    return best;
  }

  function emitters(sim     )                                                                                                     {
    const field = sim.smokeField;
    if (!field) return [];
    const T = sourcesOf(field).rows, c = T.col, out = [];
    for (let r = 0; r < T.count; r++) out.push({ id: c.id[r], kind: KIND_NAMES[c.src[r]], x: c.x[r], y: c.y[r], team: c.team[r], age: sim.time - c.born[r], burn: c.burn[r] });
    return out;
  }

  root.CinderSmoke = {
    KINDS, SEE, model: SF, isOn, airOf, fieldFor: fieldOf, putKind, putKindSquare, putKindCell, noteKind, solidsIn, solidity, colourAt, emitters, lineDepth, hiddenBeyond, trainingOf, thresholdOf, contrastOf,
    transmittance: (tau        ) => exp(-tau),
  };
  if (typeof module !== 'undefined') module.exports = root.CinderSmoke;
})(typeof globalThis !== 'undefined' ? globalThis : this);

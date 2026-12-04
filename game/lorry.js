/* GENERATED from src/lorry.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Built to carry (the haul, piece one) — every load carrier of the battle as the parts it is built of.

   A lorry was a box: a cab box, a bed box and a tilt box over a slab, held by the battle as one mass with its weight at
   the middle of the box. What a lorry is made of is what everything about it follows from: where its weight is (a
   forward-control lorry carries most of its unladen weight on the front axle, under the cab and the engine), what a
   round passing through it meets on the way (a door skin, a seat and the man in it, the engine block that stops it),
   what a man can take off it and put back (a wheel, the spare from behind the cab), what it can carry and where. So each
   load carrier is written here as its BUILD SHEET: every part of it as a box or a cylinder in the lorry's own frame, with
   its mass, what it holds (fuel, water, coolant) and what it is made of, as a round would find it.

     THE FRAME     x forward from the middle of the class's box, y across it (+ to the right; the driver on his class's
                   side, boarding.js driveSide: the 3-tonner's right, a British type's, every other's left), z up from
                   the ground the wheels stand on at rest. The axles,
                   the wheels' radius and the track come from the running gear the battle drives (chassis.ts RUN), so
                   the sheet's wheels are the body's wheels.
     A PART        {k, kind, shape, x, y, z, l, w, h, m, fl, skin, fill, sys}: its centre; its length along x, its breadth
                   along y, its height along z (a cylinder's box: its axis along x, y or z by its shape); its dry mass
                   and the mass of what it holds (kg); what a round's path pays crossing it, in the budget units every
                   surface of the battle is written in (wounds.js, trucks.js: thickness in metres times a figure for the
                   material, so 1.5 mm of steel is 750): `skin` for each face crossed, `fill` for each metre inside it;
                   and the battle system it serves (the engine, the fuel, the steering, a seat's station).
     THE SUMS      the mass, the centre of mass and the moments of inertia are the parts' sums (massOf). The body the
                   battle drives (chassis.ts makeBody) takes them, so a lorry's weight is where its parts put it, not
                   at the middle of its box.

   Five carriers are built: the 3-tonner (places.js, a forward-control 4x4 with a cargo body under a tilt), the field
   transport and the low-loader (the convoys' lorries, trucks.js: a bonneted 6x6 and a rigid plant lorry on four axles),
   the bowser and the crash tender (airbase.ts). The tug is drawn whole as it was and is not a load carrier. Each is a
   set of choices (BUILD) passed to builders shared by all of them (cab, running gear, bodies), so a new carrier is a new
   row, and a row may add parts of its own (`extra`) or take any part out (`drop`) by its key.

   The masses are EST, set by the types each is drawn from (a Bedford MK or MAN 4x4 of four to six tonnes' payload
   unladen 5.6 to 6.4 t; a 6x6 refueller of 11,000 litres; a 6x6 airfield crash tender of 6,000 litres of water), each
   part by what such parts weigh (a six-cylinder diesel with its ancillaries about 700 kg, a driven beam axle 430 to 480
   kg, a 14.00R20 wheel and tyre 125 kg). The skins and fills are the battle's own figures where it has them (sheet 750,
   glass 400, an engine block 25,000, a tyre 2,500: trucks.js) and EST elsewhere. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;

  /* ---- what a round's path pays ----------------------------------------------------------------------------------- */

  /* For each face crossed (skin) and each metre inside (fill). A sheet's skin is its steel; a solid's fill is its
     material as it is packed in the part (an engine block 25,000 over the 0.8 m a round crosses of it). */
  const SKIN = { sheet: 750, screen: 400, pane: 250, canvas: 40, tyre: 1250, plate: 3000, tank: 1000, guard: 600 };
  const FILL = { air: 0, engine: 31000, iron: 32000, rail: 40000, fuel: 4500, water: 4500, battery: 20000, timber: 4000,
    seat: 3000, dash: 5000, core: 8000, tyre: 1000, pump: 12000, kit: 6000, spare: 3000 };
  /* What the fluids weigh, kg a litre */
  const RHO = { diesel: 0.84, jet: 0.8, water: 1.0, foam: 1.02 };

               
                                                          
                                                                     
                                                                               
                                                             
    

  /* ---- the builders ------------------------------------------------------------------------------------------------- */

  function add(L        , k        , kind        , shape        , label        , x        , y        , z        ,
    l        , w        , h        , m        , o      )       {
    const p       = {
      k, kind, shape, label, x, y, z, l, w, h, m, fl: 0, skin: 0, fill: 0, sys: '', st: '', ax: -1, sd: 0, tw: 0,
      i: L.length, form: null,
    };
    if (o) { for (const key in o) (p       )[key] = o[key]; }
    L.push(p);
    return p;
  }
  /* a box from its extents (x0..x1, y0..y1, z0..z1) */
  function span(L        , k        , kind        , label        , x0        , x1        , y0        , y1        ,
    z0        , z1        , m        , o      )       {
    return add(L, k, kind, 'box', label, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0),
      Math.abs(z1 - z0), m, o);
  }

  /* THE CAB. A forward-control cab ('fc') sits over the front axle with the engine under its floor, its front a flat face
     from the bumper to the windscreen's foot and the windscreen raked back over it; a bonneted one ('bonnet') stands
     behind the engine, which has its own bonnet and wings over the front wheels; a crew cab ('crew') is a long
     forward-control one with a second row. Its glass (the windscreen and each door's window), its seats by the
     stations the class has, the dash, and the steering box on the frame. */
  function cab(L        , B     , run     , cls     )       {
    const c = B.cab, half = c.w / 2, top = c.roof;
    const shell = span(L, 'cab', 'cab', 'Cab', c.x0, c.x1, -half, half, c.floor, top, c.m,
      { skin: SKIN.sheet, fill: FILL.air, sys: 'cab', form: c });
    shell.form = c;
    /* the windscreen: a pane across the raked face between its foot and top, set back `rake` at the top */
    span(L, 'glass.ws', 'glass', 'Windscreen', c.x1 - c.rake - 0.03, c.x1 - 0.01, -half + 0.12, half - 0.12, c.ws0, c.ws1, 34,
      { skin: SKIN.screen, sys: 'glass' });
    for (const s of [-1, 1]) {
      span(L, s > 0 ? 'glass.R' : 'glass.L', 'glass', s > 0 ? 'Right door window' : 'Left door window',
        c.door[0] + 0.12, c.door[1] - 0.1, s * half - 0.01, s * half + 0.01, c.belt, c.ws1 - 0.04, 8, { skin: SKIN.pane, sys: 'glass' });
    }
    /* the seats: the driver on his class's side (Real sides 7.239: boarding.js driveSide; every lorry's had been on the
       right, the M35's too), the commander beside him, a crew cab's second row */
    const stations           = (cls.stations || ['Driver', 'Commander']).slice(0, c.seats || 2);
    const DS = S.boardingModel && S.boardingModel.driveSide ? S.boardingModel.driveSide(cls) : -1;
    const sx = c.seatX, sy = Math.min(0.55, half - 0.55);
    stations.forEach((st, i) => {
      const row = c.rows === 2 && i >= 2 ? 1 : 0, y = row ? (i === 2 ? sy : -sy) : (i === 0 ? DS * sy : i === 1 ? -DS * sy : 0);
      const x = sx - row * 1.0;
      span(L, 'seat.' + st.toLowerCase(), 'seat', st + "'s seat", x - 0.25, x + 0.25, y - 0.25, y + 0.25, c.floor + 0.15,
        c.floor + 1.0, 28, { fill: FILL.seat, sys: 'seat', st });
    });
    span(L, 'dash', 'dash', 'Dashboard', c.x1 - c.rake - 0.42, c.x1 - c.rake - 0.12, -half + 0.12, half - 0.12, c.ws0 - 0.3,
      c.ws0 + 0.02, 35, { fill: FILL.dash, sys: 'dash' });
    /* the steering box on the frame rail on the driver's side, ahead of the front axle; the column from it up to the wheel
       is drawn */
    const fx = run.axles[0].x, ry0 = DS * (B.frameY - 0.02), ry1 = DS * (B.frameY + 0.24);
    span(L, 'steering', 'steering', 'Steering box', fx + 0.35, fx + 0.65, Math.min(ry0, ry1), Math.max(ry0, ry1), B.railZ - 0.2,
      B.railZ + 0.08, 42, { fill: FILL.iron, sys: 'steering' });
    if (c.kind === 'bonnet') {
      /* the bonnet over the engine, and the wings over the front wheels out to the full width */
      span(L, 'bonnet', 'bonnet', 'Bonnet', c.x1 + 0.02, B.front - 0.12, -c.bw / 2, c.bw / 2, c.bz0, c.bz1, 60,
        { skin: SKIN.sheet, sys: 'cab', form: c });
      for (const s of [-1, 1]) span(L, s > 0 ? 'wing.R' : 'wing.L', 'wing', s > 0 ? 'Right wing' : 'Left wing', c.x1 + 0.02,
        B.front - 0.1, s * c.bw / 2, s * (B.Bw / 2), c.wz0, c.wz1, 22, { skin: SKIN.sheet, sys: 'body', sd: s, form: c });
    }
  }

  /* THE RUNNING GEAR AND THE CHASSIS. The frame's two rails from the bumper to the tail; each axle the body has, with its
     springs and its wheels (twins where the row says, each tyre a part of its own); the engine, gearbox and transfer box
     and the shafts; the radiator; the fuel tank, the batteries, the air tanks and the exhaust; the bumper, the spare. */
  function running(L        , B     , run     , eng     )       {
    const front = B.front, tail = B.tail, fy = B.frameY, rz = B.railZ;
    span(L, 'bumper', 'bumper', 'Front bumper', front - 0.16, front, -B.Bw / 2 + 0.06, B.Bw / 2 - 0.06, rz - 0.42, rz - 0.1, 70,
      { skin: SKIN.plate, sys: 'frame' });
    for (const s of [-1, 1]) span(L, s > 0 ? 'rail.R' : 'rail.L', 'rail', s > 0 ? 'Right frame rail' : 'Left frame rail',
      tail + 0.08, front - 0.12, s * fy - 0.04, s * fy + 0.04, rz - 0.14, rz + 0.14, B.railKg, { fill: FILL.rail, sys: 'frame', sd: s });
    span(L, 'cross', 'cross', 'Crossmembers', tail + 0.05, tail + 0.2, -fy, fy, rz - 0.12, rz + 0.12, B.crossKg,
      { fill: FILL.rail, sys: 'frame' });
    const drive           = eng && eng.drive ? eng.drive : [];
    run.axles.forEach((A     , ai        ) => {
      const driven = (drive[ai] || 0) > 0, r = run.r;
      span(L, 'axle.' + ai, 'axle', (A.steer ? 'Front' : 'Rear') + ' axle ' + (ai + 1), A.x - 0.13, A.x + 0.13,
        -run.half + 0.25, run.half - 0.25, r - 0.13, r + 0.13, driven ? (A.steer ? 430 : 480) : 340,
        { fill: FILL.iron, sys: A.steer ? 'steering' : 'drive', ax: ai, form: { driven } });
      for (const s of [-1, 1]) span(L, 'spring.' + ai + (s > 0 ? 'R' : 'L'), 'spring', 'Leaf spring', A.x - 0.65, A.x + 0.65,
        s * fy - 0.045, s * fy + 0.045, r + 0.13, rz - 0.14, 55, { fill: FILL.rail, sys: 'suspension', ax: ai, sd: s });
      const twin = !!(B.twin && B.twin[ai]), tw = twin ? B.twinW : B.tyreW, kg = twin ? B.twinKg : B.tyreKg;
      for (const s of [-1, 1]) {
        const ys = twin ? [run.half - (tw / 2 + 0.02), run.half + (tw / 2 + 0.02)] : [run.half];
        ys.forEach((y, ti) => add(L, 'tyre.' + ai + (s > 0 ? 'R' : 'L') + (twin ? (ti ? 'o' : 'i') : ''), 'tyre', 'cy',
          (s > 0 ? 'Right' : 'Left') + ' tyre, axle ' + (ai + 1) + (twin ? (ti ? ', outer' : ', inner') : ''), A.x, s * y, r, 2 * r,
          tw, 2 * r, kg, { skin: SKIN.tyre, fill: FILL.tyre, sys: 'tyre', ax: ai, sd: s, tw: twin ? ti + 1 : 0 }));
      }
    });
    const E = B.engine;
    span(L, 'engine', 'engine', 'Engine', E[0], E[1], -E[2] / 2, E[2] / 2, E[3], E[4], E[5], { fill: FILL.engine, sys: 'engine' });
    const R = B.radiator;
    span(L, 'radiator', 'radiator', 'Radiator', R[0], R[0] + 0.14, -R[1] / 2, R[1] / 2, R[2], R[3], 45,
      { fl: 22, skin: 200, fill: FILL.core, sys: 'radiator' });
    const G = B.gearbox;
    span(L, 'gearbox', 'gearbox', 'Gearbox', G[0], G[1], -0.28, 0.28, rz - 0.36, rz + 0.12, G[2], { fill: FILL.iron, sys: 'drive' });
    if (B.transfer) span(L, 'transfer', 'transfer', 'Transfer box', B.transfer[0], B.transfer[1], -0.38, 0.18, rz - 0.5, rz - 0.1,
      140, { fill: FILL.iron, sys: 'drive' });
    const F = B.fuel;
    span(L, 'fuel', 'fuel', 'Fuel tank', F.x0, F.x1, F.side * (fy + 0.12), F.side * (fy + 0.12 + F.w), rz - 0.4, rz + 0.1,
      F.kg, { fl: F.litres * RHO.diesel, skin: SKIN.sheet, fill: FILL.fuel, sys: 'fuel', sd: F.side, form: { cap: F.cap, litres: F.litres } });
    const Bt = B.battery;
    span(L, 'battery', 'battery', 'Batteries', Bt.x0, Bt.x0 + 0.6, Bt.side * (fy + 0.14), Bt.side * (fy + 0.58), rz - 0.36,
      rz + 0.02, 95, { fill: FILL.battery, sys: 'electrics', sd: Bt.side });
    (B.air || []).forEach((x        , i        ) => add(L, 'air.' + i, 'air', 'cx', 'Air tank', x,
      B.airSide * (B.airY != null ? B.airY : fy + 0.3), rz - 0.12, 0.7, 0.27, 0.27, 22, { skin: 1500, sys: 'brakes', sd: B.airSide }));
    const X = B.exhaust;
    add(L, 'silencer', 'exhaust', 'cx', 'Silencer', X.x, X.side * (X.y != null ? X.y : fy + 0.3), rz - (X.dz != null ? X.dz : 0.24),
      0.7, 0.32, 0.32, 30, { skin: SKIN.sheet, sys: 'exhaust', sd: X.side });
    if (X.stack) add(L, 'stack', 'stack', 'cz', 'Exhaust stack', X.stack[0], X.side * X.stack[1], (rz + X.stack[2]) / 2, 0.1,
      0.1, X.stack[2] - rz, 12, { skin: SKIN.sheet, sys: 'exhaust', sd: X.side });
    const Sp = B.spare;
    if (Sp) {
      const r = Sp.r || run.r, w = B.twin && B.twin.some((t         ) => t) ? B.twinW : B.tyreW;
      if (Sp.axis === 'x') add(L, 'spare', 'spare', 'cx', 'Spare wheel', Sp.x, Sp.y || 0, Sp.z, w, 2 * r, 2 * r, B.tyreKg,
        { skin: SKIN.tyre, fill: FILL.spare, sys: 'spare', form: Sp });
      else add(L, 'spare', 'spare', 'cy', 'Spare wheel', Sp.x, Sp.y, Sp.z, 2 * r, w, 2 * r, B.tyreKg,
        { skin: SKIN.tyre, fill: FILL.spare, sys: 'spare', form: Sp });
    }
    /* the shafts from the gearbox to each driven axle (drawn as shafts; a round seldom finds one) */
    span(L, 'shafts', 'shaft', 'Propeller shafts', run.axles[run.axles.length - 1].x, G[0], -0.06, 0.06, rz - 0.42, rz - 0.3, 70,
      { fill: FILL.iron, sys: 'drive' });
  }

  /* THE BODIES. What the lorry is for. */
  function cargoBody(L        , B     , run     )       {
    const D = B.body, x0 = D.x0, x1 = D.x1, half = B.Bw / 2, f = D.floor, sideTop = f + 0.08 + D.side;
    span(L, 'bed', 'bed', 'Cargo floor', x0, x1, -half, half, f, f + 0.08, D.floorKg, { fill: FILL.timber, sys: 'body' });
    span(L, 'subframe', 'subframe', 'Subframe', x0 + 0.1, x1 - 0.05, -B.frameY - 0.05, B.frameY + 0.05, f - 0.14, f, 120,
      { fill: FILL.rail, sys: 'frame' });
    for (const s of [-1, 1]) span(L, s > 0 ? 'side.R' : 'side.L', 'side', s > 0 ? 'Right drop side' : 'Left drop side', x0, x1,
      s * half - 0.02, s * half + 0.02, f + 0.08, sideTop, D.sideKg, { skin: SKIN.tank, sys: 'body', sd: s });
    span(L, 'head', 'head', 'Headboard', x1 - 0.04, x1, -half, half, f + 0.08, D.headTop, 60, { skin: SKIN.tank, sys: 'body' });
    span(L, 'tail', 'tailgate', 'Tailgate', x0, x0 + 0.04, -half, half, f + 0.08, sideTop, 70, { skin: SKIN.tank, sys: 'body' });
    if (D.benches) for (const s of [-1, 1]) span(L, s > 0 ? 'bench.R' : 'bench.L', 'bench', 'Troop seat', x0 + 0.25, x1 - 0.25,
      s * (half - 0.4), s * (half - 0.06), f + 0.08, f + 0.52, 40, { fill: FILL.seat, sys: 'body', sd: s });
    if (D.tilt) span(L, 'tilt', 'tilt', 'Tilt', x0, x1, -half, half, sideTop, D.tilt, D.tiltKg,
      { skin: SKIN.canvas, sys: 'body', form: { hoops: D.hoops, sideTop, top: D.tilt, x0, x1, rolled: true } });
    for (const s of [-1, 1]) {
      run.axles.forEach((A     , ai        ) => {
        if (A.steer || A.x - run.r < x0 - 0.1 || A.x + run.r > x1 + 0.1) return;
        span(L, 'guard.' + ai + (s > 0 ? 'R' : 'L'), 'guard', 'Mudguard', A.x - run.r - 0.12, A.x + run.r + 0.12,
          s * (run.half - B.tyreW / 2 - 0.05), s * (run.half + B.tyreW / 2 + 0.05), f - 0.06, f - 0.01, 14,
          { skin: SKIN.guard, sys: 'body', sd: s, ax: ai });
      });
    }
  }
  function tankerBody(L        , B     )       {
    const D = B.body, rho = RHO[D.fluid                    ] || 0.8;
    add(L, 'barrel', 'barrel', 'cx', 'Fuel barrel', (D.x0 + D.x1) / 2, 0, (D.z0 + D.z1) / 2, D.x1 - D.x0, D.bw, D.z1 - D.z0,
      D.kg, { fl: D.litres * D.fill0 * rho, skin: SKIN.plate * 0.6, fill: FILL.fuel, sys: 'cargo',
        form: { ellipse: true, litres: D.litres, fluid: D.fluid, domes: D.domes, walkway: true } });
    span(L, 'pump', 'pump', 'Pump cabinet', D.px0, D.px1, -B.Bw / 2 + 0.06, B.Bw / 2 - 0.06, B.railZ + 0.14, D.ptop, 420,
      { skin: SKIN.sheet, fill: FILL.pump, sys: 'pump', form: { reels: 2 } });
    span(L, 'cradle', 'subframe', 'Barrel cradle', D.x0 + 0.1, D.x1 - 0.1, -B.frameY - 0.06, B.frameY + 0.06, B.railZ + 0.14,
      D.z0, 260, { fill: FILL.rail, sys: 'frame' });
  }
  function tenderBody(L        , B     )       {
    const D = B.body, half = B.Bw / 2;
    span(L, 'body', 'tbody', 'Body and lockers', D.x0, D.x1, -half, half, D.z0, D.z1, D.kg,
      { skin: SKIN.sheet, fill: FILL.kit * 0.35, sys: 'body', form: { lockers: D.lockers } });
    span(L, 'water', 'water', 'Water tank', D.wx0, D.wx1, -D.ww / 2, D.ww / 2, D.wz0, D.wz1, 650,
      { fl: D.water * RHO.water, skin: SKIN.tank, fill: FILL.water, sys: 'cargo', form: { litres: D.water } });
    span(L, 'foam', 'foam', 'Foam tank', D.fx0, D.fx1, -D.ww / 2, D.ww / 2, D.wz0, D.wz0 + 0.75, 120,
      { fl: D.foam * RHO.foam, skin: SKIN.tank, fill: FILL.water, sys: 'cargo', form: { litres: D.foam } });
    span(L, 'pump', 'pump', 'Fire pump', D.px0, D.px1, -0.6, 0.6, B.railZ + 0.14, B.railZ + 1.0, 380, { fill: FILL.pump, sys: 'pump' });
    add(L, 'monitor', 'monitor', 'cz', 'Roof monitor', D.mx, 0, D.mz + 0.18, 0.4, 0.4, 0.36, 90,
      { fill: FILL.pump, sys: 'pump' });
  }
  function deckBody(L        , B     )       {
    const D = B.body, half = B.Bw / 2;
    span(L, 'deck', 'deck', 'Deck', D.x0, D.x1, -half, half, D.z - 0.24, D.z, D.kg, { fill: FILL.timber * 3, sys: 'body',
      form: { beaver: D.beaver, bz: D.bz } });
    span(L, 'beaver', 'beaver', 'Beavertail', D.x0 - D.beaver, D.x0, -half, half, D.bz - 0.2, D.z, 380,
      { fill: FILL.timber * 3, sys: 'body', form: { from: D.z, to: D.bz } });
    for (const s of [-1, 1]) span(L, s > 0 ? 'ramp.R' : 'ramp.L', 'ramp', 'Loading ramp', D.x0 - D.beaver - 0.12,
      D.x0 - D.beaver, s * (half - 0.75), s * (half - 0.15), D.bz, D.bz + D.rampL, 210, { fill: FILL.rail, sys: 'body', sd: s,
        form: { up: true, len: D.rampL } });
    span(L, 'rack', 'rack', 'Headboard and chains', D.x1 - 0.02, D.x1 + 0.13, -half + 0.1, half - 0.1, D.z, D.z + 1.0, 160,
      { skin: SKIN.tank, fill: FILL.kit * 0.2, sys: 'body' });
  }

  /* (articulated) THE FIFTH WHEEL on a tractor unit: its plate on its mounting over the bogie, at the height the trailer's
     kingpin plate rides */
  function fifthBody(L        , B     )       {
    const D = B.body;
    span(L, 'fifth', 'fifth', 'Fifth wheel', D.x0, D.x1, -0.45, 0.45, D.z - 0.14, D.z, D.kg, { fill: FILL.iron, sys: 'coupling' });
    span(L, 'mount', 'subframe', 'Fifth wheel mounting', D.x0 - 0.1, D.x1 + 0.1, -B.frameY - 0.05, B.frameY + 0.05, B.railZ + 0.14,
      D.z - 0.14, 120, { fill: FILL.rail, sys: 'frame' });
  }
  /* (articulated) A SEMI-TRAILER'S RUNNING GEAR: its two rails the trailer's length, its crossmembers, the kingpin and its
     plate under the nose, the landing legs wound up behind them, its axles with their springs and tyres, its air tanks. No
     engine, no cab, nothing that steers. */
  function trailerRunning(L        , B     , run     )       {
    const front = B.front, tail = B.tail, fy = B.frameY, rz = B.railZ, K = run.king;
    for (const s of [-1, 1]) span(L, s > 0 ? 'rail.R' : 'rail.L', 'rail', s > 0 ? 'Right main beam' : 'Left main beam',
      tail + 0.05, front - 0.05, s * fy - 0.05, s * fy + 0.05, rz - 0.25, rz + 0.15, B.railKg, { fill: FILL.rail, sys: 'frame', sd: s });
    span(L, 'cross', 'cross', 'Crossmembers', tail + 0.1, front - 0.1, -fy, fy, rz - 0.1, rz + 0.1, B.crossKg, { fill: FILL.rail, sys: 'frame' });
    span(L, 'kingplate', 'kingplate', 'Kingpin plate', K.x - 0.65, K.x + 0.65, -fy - 0.15, fy + 0.15, K.z, K.z + 0.1, 160,
      { fill: FILL.iron, sys: 'coupling' });
    add(L, 'kingpin', 'kingpin', 'cz', 'Kingpin', K.x, 0, K.z - 0.04, 0.09, 0.09, 0.08, 12, { fill: FILL.iron, sys: 'coupling' });
    const lx = K.x - (B.legsBack || 1.7), legLow = 0.35;
    for (const s of [-1, 1]) add(L, 'leg.' + (s > 0 ? 'R' : 'L'), 'leg', 'cz', s > 0 ? 'Right landing leg' : 'Left landing leg', lx,
      s * (fy + 0.1), (legLow + rz) / 2, 0.14, 0.14, rz - legLow, 85, { fill: FILL.iron, sys: 'legs', sd: s, form: { foot: legLow } });
    run.axles.forEach((A     , ai        ) => {
      const r = run.r;
      span(L, 'axle.' + ai, 'axle', 'Trailer axle ' + (ai + 1), A.x - 0.12, A.x + 0.12, -run.half + 0.25, run.half - 0.25, r - 0.12, r + 0.12,
        320, { fill: FILL.iron, sys: 'running', ax: ai });
      for (const s of [-1, 1]) span(L, 'spring.' + ai + (s > 0 ? 'R' : 'L'), 'spring', 'Air spring and arm', A.x - 0.55, A.x + 0.35,
        s * fy - 0.06, s * fy + 0.06, r + 0.12, rz - 0.25, 45, { fill: FILL.rail, sys: 'suspension', ax: ai, sd: s });
      const twin = !!(B.twin && B.twin[ai]), tw = twin ? B.twinW : B.tyreW, kg = twin ? B.twinKg : B.tyreKg;
      for (const s of [-1, 1]) {
        const ys = twin ? [run.half - (tw / 2 + 0.02), run.half + (tw / 2 + 0.02)] : [run.half];
        ys.forEach((y, ti) => add(L, 'tyre.' + ai + (s > 0 ? 'R' : 'L') + (twin ? (ti ? 'o' : 'i') : ''), 'tyre', 'cy',
          (s > 0 ? 'Right' : 'Left') + ' tyre, trailer axle ' + (ai + 1) + (twin ? (ti ? ', outer' : ', inner') : ''), A.x, s * y, r, 2 * r,
          tw, 2 * r, kg, { skin: SKIN.tyre, fill: FILL.tyre, sys: 'tyre', ax: ai, sd: s, tw: twin ? ti + 1 : 0 }));
      }
    });
    (B.air || []).forEach((x        , i        ) => add(L, 'air.' + i, 'air', 'cx', 'Air tank', x, 0, rz - 0.3, 0.8, 0.3, 0.3, 24,
      { skin: 1500, sys: 'brakes' }));
  }
  /* (articulated) THE TRAILERS' BODIES */
  function flatBody(L        , B     )       {
    const D = B.body, half = B.Bw / 2;
    span(L, 'deck', 'deck', 'Flat deck', B.tail, B.front, -half, half, D.z - 0.1, D.z, D.kg, { fill: FILL.timber * 3, sys: 'body', form: { flat: true } });
    span(L, 'head', 'head', 'Headboard', B.front - 0.08, B.front, -half, half, D.z, D.z + D.head, 160, { skin: SKIN.tank, sys: 'body' });
  }
  function vanBody(L        , B     )       {
    const D = B.body, half = B.Bw / 2;
    span(L, 'floor', 'bed', 'Van floor', B.tail, B.front, -half, half, D.z - 0.1, D.z, D.floorKg, { fill: FILL.timber, sys: 'body' });
    span(L, 'box', 'van', 'Van body', B.tail, B.front, -half, half, D.z, D.top, D.kg, { skin: SKIN.sheet, fill: FILL.air, sys: 'body',
      form: { doors: true, top: D.top } });
  }
  function semiTankBody(L        , B     )       {
    const D = B.body, rho = RHO[D.fluid                    ] || 0.84;
    add(L, 'barrel', 'barrel', 'cx', 'Tank barrel', (D.x0 + D.x1) / 2, 0, (D.z0 + D.z1) / 2, D.x1 - D.x0, D.bw, D.z1 - D.z0,
      D.kg, { fl: D.litres * D.fill0 * rho, skin: SKIN.plate * 0.5, fill: FILL.fuel, sys: 'cargo',
        form: { ellipse: true, litres: D.litres, fluid: D.fluid, domes: D.domes, walkway: true } });
  }
  function lowBody(L        , B     )       {
    const D = B.body, half = B.Bw / 2;
    span(L, 'gooseneck', 'gooseneck', 'Gooseneck', D.gx, B.front, -half + 0.2, half - 0.2, D.gz0, D.gz1, D.gKg,
      { fill: FILL.rail, skin: SKIN.plate, sys: 'frame', form: { from: D.z, to: D.gz1 } });
    span(L, 'deck', 'deck', 'Low deck', B.tail, D.gx, -half, half, D.z - 0.22, D.z, D.kg, { fill: FILL.timber * 3, sys: 'body',
      form: { beaver: 0, bz: D.z } });
    for (const s of [-1, 1]) span(L, s > 0 ? 'ramp.R' : 'ramp.L', 'ramp', 'Loading ramp', B.tail - 0.12, B.tail, s * (half - 0.75),
      s * (half - 0.15), D.z, D.z + D.rampL, 230, { fill: FILL.rail, sys: 'body', sd: s, form: { up: true, len: D.rampL } });
  }

  /* ---- the carriers ------------------------------------------------------------------------------------------------- */

  /* Each a row of choices for the builders. Lengths in metres in the lorry's frame (x from the box's middle), masses kg.
     engine [x0, x1, width, z0, z1, kg]; radiator [x, width, z0, z1]; gearbox [x0, x1, kg]; transfer [x0, x1]. */
  const BUILD                      = {
    /* THE 3-TONNER: a forward-control 4x4 load carrier, the cab over the front axle and the engine under its floor, a
       steel cargo body with drop sides, a headboard and a tailgate, troop seats down its sides, a canvas tilt on five
       hoops, the spare standing between the cab and the body. Single tyres all round (14.00R20). */
    lorry: {
      payload: 3000, frameY: 0.43, railZ: 0.9, railKg: 290, crossKg: 110, tyreW: 0.38, tyreKg: 125,
      cab: { kind: 'fc', x0: 1.5, x1: 3.56, w: 2.32, floor: 1.15, roof: 2.9, ws0: 1.95, ws1: 2.62, rake: 0.12, belt: 1.95,
        door: [1.68, 3.0], step: [2.68, 3.12], seatX: 2.45, seats: 2, m: 480, hatch: [2.4, -0.55] },
      engine: [1.45, 2.75, 0.72, 0.72, 1.5, 720], radiator: [3.2, 0.95, 0.72, 1.55], gearbox: [0.82, 1.42, 240], transfer: [0.2, 0.65],
      fuel: { x0: -0.15, x1: 1.05, side: -1, w: 0.48, litres: 150, kg: 45, cap: 0.85 },
      battery: { x0: 0.1, side: 1 }, air: [-0.3, -0.98], airSide: 1,
      exhaust: { x: 1.15, side: 1, stack: [1.44, 1.06, 3.05] },
      spare: { axis: 'x', x: 1.26, y: 0, z: 1.66 },
      body: { kind: 'cargo', x0: -3.6, x1: 1.02, floor: 1.2, side: 0.5, headTop: 2.2, tilt: 2.9, tiltKg: 190, hoops: 5,
        benches: true, floorKg: 380, sideKg: 90 },
    },
    /* THE FIELD TRANSPORT: a short bonneted 6x6, the engine ahead of the cab under its own bonnet and wings, a flat
       two-pane windscreen, a cargo body with a tilt on three hoops; the spare standing between the cab and the body (hung
       under the body's side, its foot 10 cm off the ground, it was taken for a fourth wheel), the fuel tank and the
       batteries on the left. */
    truck: {
      payload: 2500, frameY: 0.42, railZ: 0.88, railKg: 220, crossKg: 90, tyreW: 0.36, tyreKg: 115,
      cab: { kind: 'bonnet', x0: 0.05, x1: 1.3, w: 2.1, floor: 1.05, roof: 2.55, ws0: 1.68, ws1: 2.28, rake: 0.05, belt: 1.7,
        door: [0.12, 1.22], step: [0.2, 1.1], seatX: 0.55, seats: 2, m: 360, bw: 1.0, bz0: 1.0, bz1: 1.58, wz0: 1.16, wz1: 1.32,
        hatch: [0.55, -0.48] },
      engine: [1.35, 2.38, 0.72, 0.72, 1.48, 640], radiator: [2.4, 0.9, 0.75, 1.5], gearbox: [0.7, 1.3, 220], transfer: [0.05, 0.5],
      fuel: { x0: -0.1, x1: 0.6, side: -1, w: 0.42, litres: 110, kg: 34, cap: 0.3 },
      battery: { x0: 0.65, side: -1 }, air: [], airSide: 1,
      exhaust: { x: -0.05, side: 1, y: 0.62, dz: 0.3, stack: null },
      spare: { axis: 'x', x: -0.18, y: 0, z: 1.56, r: 0.5 },
      /* (the hill round) the tilt's ridge 1.65 m over the bed, as an M35's (EST): at 2.6 it was 1.4, and a man on the bench
         (seat at the floor and 0.52) had his helmet 11 cm through the canvas (the Vehicle crew session's measure) */
      body: { kind: 'cargo', x0: -2.75, x1: -0.4, floor: 1.2, side: 0.5, headTop: 1.95, tilt: 2.85, tiltKg: 115, hoops: 3,
        benches: true, floorKg: 210, sideKg: 50 },
    },
    /* THE LOW-LOADER: a rigid plant lorry, a day cab over the front axle, a headboard rack with its chains behind it, a
       timber-planked steel deck over the three rear axles (twin tyres), a beavertail at the back and two ramps standing
       up on their hinges. */
    lowloader: {
      payload: 16000, frameY: 0.45, railZ: 0.92, railKg: 520, crossKg: 220, tyreW: 0.38, tyreKg: 125, twin: [false, true, true, true],
      twinW: 0.3, twinKg: 95,
      cab: { kind: 'fc', x0: 2.25, x1: 3.97, w: 2.36, floor: 1.15, roof: 2.6, ws0: 1.78, ws1: 2.4, rake: 0.1, belt: 1.78,
        door: [2.4, 3.6], step: [3.55, 3.95], seatX: 3.2, seats: 2, m: 520 },
      engine: [2.2, 3.55, 0.76, 0.74, 1.55, 980], radiator: [3.72, 1.0, 0.72, 1.55], gearbox: [1.5, 2.15, 380], transfer: null,
      fuel: { x0: 0.6, x1: 1.85, side: -1, w: 0.55, litres: 300, kg: 60, cap: 1.65 },
      battery: { x0: 1.0, side: 1 }, air: [0.6, -0.65], airSide: 1, airY: 0.22,
      exhaust: { x: 2.05, side: 1, stack: [2.12, 1.08, 3.0] },
      spare: { axis: 'x', x: 2.1, y: 0, z: 1.95, r: 0.5 },
      body: { kind: 'deck', x0: -3.15, x1: 1.8, z: 1.42, kg: 1650, beaver: 0.85, bz: 0.9, rampL: 1.6 },
    },
    /* THE BOWSER: a forward-control 6x4 refueller, its elliptical barrel of 11,000 litres on a cradle with domes and a
       walkway along the top, the pump cabinet with its hose reels behind, twin tyres on the two driven rear axles. */
    bowser: {
      payload: 9000, frameY: 0.43, railZ: 0.9, railKg: 400, crossKg: 160, tyreW: 0.38, tyreKg: 125, twin: [false, true, true],
      twinW: 0.3, twinKg: 95,
      cab: { kind: 'fc', x0: 2.38, x1: 4.27, w: 2.36, floor: 1.15, roof: 2.9, ws0: 1.92, ws1: 2.6, rake: 0.12, belt: 1.92,
        door: [2.55, 3.85], step: [3.4, 3.95], seatX: 3.3, seats: 1, m: 500 },
      engine: [2.42, 3.72, 0.74, 0.72, 1.52, 860], radiator: [3.92, 0.95, 0.72, 1.55], gearbox: [1.6, 2.2, 300], transfer: null,
      fuel: { x0: 0.6, x1: 1.75, side: -1, w: 0.5, litres: 200, kg: 50, cap: 1.55 },
      battery: { x0: 0.85, side: 1 }, air: [0.5, -0.25], airSide: 1,
      exhaust: { x: 1.9, side: 1, stack: [2.22, 1.05, 3.05] },
      spare: { axis: 'x', x: 2.2, y: 0, z: 1.66, r: 0.5 },
      body: { kind: 'tanker', x0: -3.25, x1: 1.98, z0: 1.24, z1: 2.55, bw: 2.32, litres: 11000, fill0: 1, fluid: 'jet', kg: 1900,
        domes: [0.95, -1.2], px0: -4.28, px1: -3.32, ptop: 2.35 },
    },
    /* THE CRASH TENDER: a forward-control 6x6 with a crew cab, its body of lockers round a 6,000-litre water tank and a
       foam tank, the pump at the back, a monitor on the cab roof and a lamp bar over the windscreen. Single tyres. */
    tender: {
      payload: 6800, frameY: 0.45, railZ: 0.98, railKg: 460, crossKg: 180, tyreW: 0.45, tyreKg: 160,
      cab: { kind: 'crew', x0: 2.0, x1: 4.57, w: 2.5, floor: 1.3, roof: 3.0, ws0: 2.0, ws1: 2.78, rake: 0.16, belt: 2.0,
        door: [3.68, 4.42], step: [3.72, 4.45], seatX: 3.75, seats: 4, rows: 2, m: 780 },
      engine: [1.55, 2.85, 0.76, 0.62, 1.62, 1150], radiator: [3.35, 1.05, 0.8, 1.7], gearbox: [0.9, 1.5, 420], transfer: [0.3, 0.8],
      fuel: { x0: 0.0, x1: 1.2, side: -1, w: 0.5, litres: 250, kg: 55, cap: 1.1 },
      battery: { x0: 0.45, side: 1 }, air: [-0.4], airSide: 1,
      exhaust: { x: 1.55, side: 1, stack: null },
      spare: null,
      body: { kind: 'tender', x0: -4.58, x1: 1.95, z0: 1.15, z1: 3.15, kg: 2400, lockers: 3, wx0: -1.5, wx1: 1.6, ww: 2.0, wz0: 1.55,
        wz1: 2.55, water: 6000, foam: 750, fx0: -2.25, fx1: -1.6, px0: -4.4, px1: -3.5, mx: 3.6, mz: 3.0 },
    },
    /* (articulated) THE TRACTOR UNIT: a forward-control 6x4 with a sleeper cab over its engine, a 500-litre tank, the
       exhaust stack behind the cab, twin tyres on the two driven axles and the fifth wheel over them. Its springs are made
       for the 13 t a laden trailer's nose puts on the fifth wheel (`payload`, at the plate). */
    tractor: {
      payload: 13000, frameY: 0.43, railZ: 0.95, railKg: 450, crossKg: 160, tyreW: 0.32, tyreKg: 75, twin: [false, true, true],
      twinW: 0.3, twinKg: 68,
      cab: { kind: 'fc', x0: 1.05, x1: 3.38, w: 2.48, floor: 1.4, roof: 3.25, ws0: 2.05, ws1: 2.9, rake: 0.1, belt: 2.05,
        door: [1.95, 3.1], step: [2.9, 3.35], seatX: 2.6, seats: 2, m: 1300 },
      engine: [1.25, 2.95, 0.82, 0.6, 1.55, 1350], radiator: [3.15, 1.05, 0.65, 1.65], gearbox: [0.35, 1.2, 380], transfer: null,
      fuel: { x0: -0.35, x1: 1.0, side: -1, w: 0.62, litres: 500, kg: 85, cap: 1.45 },
      battery: { x0: 0.1, side: 1 }, air: [0.6, 0.0], airSide: 1, airY: 0.25,
      exhaust: { x: 0.75, side: 1, stack: [0.92, 1.0, 3.55] },
      spare: null,
      body: { kind: 'fifth', x0: -1.55, x1: -0.65, z: 1.2, kg: 180 },
    },
    /* THE SEMI-TRAILERS, 13.6 m and 2.55 m wide (the low-bed 14.2 and 2.5): a flatbed with its timber deck and headboard; a
       box van to the 4 m limit; a fuel tanker of 32,000 litres in an elliptical barrel; a low-bed whose deck rides at 0.9 m
       behind a gooseneck over the kingpin, on small wheels, with ramps at its tail. */
    semiflat: {
      trailer: true, payload: 27000, frameY: 0.5, railZ: 1.15, railKg: 650, crossKg: 260, tyreW: 0.39, tyreKg: 80, air: [2.6, 1.9],
      body: { kind: 'flat', z: 1.48, kg: 1250, head: 1.2 },
    },
    semivan: {
      trailer: true, payload: 25000, frameY: 0.5, railZ: 1.1, railKg: 600, crossKg: 260, tyreW: 0.39, tyreKg: 80, air: [2.6, 1.9],
      body: { kind: 'van', z: 1.32, top: 4.0, floorKg: 950, kg: 2400 },
    },
    semitank: {
      trailer: true, payload: 0, frameY: 0.5, railZ: 1.05, railKg: 300, crossKg: 160, tyreW: 0.39, tyreKg: 80, air: [2.6],
      body: { kind: 'stank', x0: -6.5, x1: 6.3, z0: 1.25, z1: 3.55, bw: 2.5, litres: 32000, fill0: 1, fluid: 'diesel', kg: 3600,
        domes: [4.5, 2.2, 0, -2.2, -4.5] },
    },
    semilow: {
      trailer: true, payload: 30000, frameY: 0.48, railZ: 0.72, railKg: 1050, crossKg: 420, tyreW: 0.3, tyreKg: 55,
      twin: [true, true], twinW: 0.24, twinKg: 45, air: [-1.0], legsBack: 1.4,
      body: { kind: 'lowbed', z: 0.92, kg: 2100, gx: 3.6, gz0: 0.95, gz1: 1.5, gKg: 1500, rampL: 2.2 },
    },
  };

  /* ---- the sheet ------------------------------------------------------------------------------------------------- */

  /* The running gear the battle drives for a class (chassis.ts RUN), asked for when the sheet is made (the chassis loads
     after this file). */
  function runFor(cls     )      {
    const CM = S.chassisModel, api = CM && CM.api;
    return api && api.runOf ? api.runOf(cls) : null;
  }
  function engFor(cls     )      {
    const CM = S.chassisModel, api = CM && CM.api;
    return api && api.engOf ? api.engOf(cls, runFor(cls), (cls.mass || 10) * 1000) : null;
  }

  /* The sheet for a class: built once, kept. `B` its row, `parts` every part, `by` the parts by key, `kerb` its sums
     unladen with its own fuel (massOf), `L`, `Bw`, `H` the class's box. */
  const SHEETS                      = {};
  function sheetFor(cls     )      {
    if (!cls || !cls.key) return null;
    const row = BUILD[cls.key];
    if (!row) return null;
    const have = SHEETS[cls.key];
    if (have) return have;
    const run = runFor(cls);
    if (!run || !run.axles) return null;
    const L = cls.w || 6, Bw = cls.d || 2.4, H = cls.h || 2.8;
    const B = { ...row, front: L / 2, tail: -L / 2, Bw, H, L };
    const parts         = [];
    /* (articulated) a trailer has no cab and no engine: its own running gear */
    if (B.cab) cab(parts, B, run, cls);
    if (row.trailer) trailerRunning(parts, B, run); else running(parts, B, run, engFor(cls));
    const kind = B.body && B.body.kind;
    if (kind === 'cargo') cargoBody(parts, B, run);
    else if (kind === 'tanker') tankerBody(parts, B);
    else if (kind === 'tender') tenderBody(parts, B);
    else if (kind === 'deck') deckBody(parts, B);
    else if (kind === 'fifth') fifthBody(parts, B);
    else if (kind === 'flat') flatBody(parts, B);
    else if (kind === 'van') vanBody(parts, B);
    else if (kind === 'stank') semiTankBody(parts, B);
    else if (kind === 'lowbed') lowBody(parts, B);
    if (row.drop) for (const k of row.drop) { const i = parts.findIndex(p => p.k === k); if (i >= 0) parts.splice(i, 1); }
    if (row.extra) for (const e of row.extra) add(parts, e.k, e.kind || 'extra', e.shape || 'box', e.label || e.k, e.x, e.y, e.z,
      e.l, e.w, e.h, e.m, e.o);
    parts.forEach((p, i) => { p.i = i; });
    const by                       = {};
    for (const p of parts) by[p.k] = p;
    const sh = { key: cls.key, B, run, parts, by, L, Bw, H, kerb: massOf(parts, null), payload: row.payload || 0 };
    SHEETS[cls.key] = sh;
    return sh;
  }

  /* THE SUMS. The mass, the centre of mass, and the moments of inertia about it along the lorry's own axes: each part a
     mass at its centre with its own inertia as a solid box of its size (a cylinder as its box: EST, within a few per
     cent of the whole), and anything else aboard (`more`: [{m, x, y, z, l, w, h}]) the same. Products of inertia are left
     out: a lorry is near enough symmetric about its middle plane, and the body the battle drives turns about its own
     axes. */
  function massOf(parts        , more              )      {
    let m = 0, mx = 0, my = 0, mz = 0;
    const each = (q        , x        , y        , z        ) => { m += q; mx += q * x; my += q * y; mz += q * z; };
    for (const p of parts) each(p.m + p.fl, p.x, p.y, p.z);
    if (more) for (const o of more) each(o.m, o.x, o.y, o.z);
    const cx = mx / m, cy = my / m, cz = mz / m;
    let Ix = 0, Iy = 0, Iz = 0;
    const inertia = (q        , x        , y        , z        , l        , w        , h        ) => {
      const dx = x - cx, dy = y - cy, dz = z - cz;
      Ix += q * (dy * dy + dz * dz) + q * (w * w + h * h) / 12;
      Iy += q * (dx * dx + dz * dz) + q * (l * l + h * h) / 12;
      Iz += q * (dx * dx + dy * dy) + q * (l * l + w * w) / 12;
    };
    for (const p of parts) inertia(p.m + p.fl, p.x, p.y, p.z, p.l, p.w, p.h);
    if (more) for (const o of more) inertia(o.m, o.x, o.y, o.z, o.l || 0.5, o.w || 0.5, o.h || 0.5);
    return { m, cx, cy, cz, Ix, Iy, Iz };
  }

  /* What a lorry has aboard that the battle already knows of, as masses where they sit: a convoy lorry's men (trucks.js
     roles: 95 kg a man with his kit, sat on the troop seats). Not yet the vehicle a convoy delivers (reinforcements.js
     cargoVehicle): the battle sends a Kestrel in the 5.5 m field transport and a 62 t Basilisk on the 8 m low-loader,
     neither of which could carry it, so a carried vehicle becomes a load with the manifest and the tank transporter
     (pieces three and eight), not here. The 3-tonner's passengers and loads join with the manifest too. */
  const MAN_KG = 95;
  /* (articulated) Where a load stands on a body: its floor's length and height, and whether it is a deck for a machine
     (a low-loader's, a low-bed's: a machine stands a metre up on it) or a floor stores are stacked on. A flatbed's and a
     van's run the trailer's length. */
  function floorOf(sh     )                                                          {
    const B = sh.B, D = B.body || {};
    if (D.kind === 'deck') return { x0: D.x0, x1: D.x1, z: D.z, machine: true };
    if (D.kind === 'lowbed') return { x0: B.tail + 0.3, x1: D.gx, z: D.z, machine: true };
    if (D.kind === 'flat' || D.kind === 'van') return { x0: B.tail + 0.1, x1: B.front - 0.15, z: D.z, machine: false };
    if (D.kind === 'fifth') return { x0: D.x0, x1: D.x1, z: D.z, machine: false };
    return { x0: D.x0 != null ? D.x0 : -1, x1: D.x1 != null ? D.x1 : 1, z: (D.floor || D.z0 || 1.2) + 0.08, machine: false };
  }
  function aboardOf(sim     , v     , sh     )        {
    const out        = [];
    if (!v || !sh) return out;
    const D = sh.B.body || {};
    /* (the proving ground) a load in its body, `v.load` { kg, what, h }: stores stacked on the cargo floor to h (0.9 m)
       over the middle of the body, or a machine on a deck, its own weight a metre over the deck. The manifest (piece four)
       makes a load its things; until then it is its weight where it sits. */
    /* (Heave) a load to be made its things (stow.ts: a cargo body, a flatbed or a van, with the things' models on) is marked
       so as its body is made, and is not its weight here: the things press on the bed themselves. Marked here, not by a
       system run before the chassis: such a system would put itself ahead of the chassis in the engine's order and move
       every system named between them, whether it ran or not. */
    if (v.load && v.load.kg > 0 && v.load.things === undefined && S.stowModel && S.stowModel.on && S.thingsModel && S.thingsModel.on &&
      (D.kind === 'cargo' || D.kind === 'flat' || D.kind === 'van')) v.load.things = 'pending';
    if (v.load && v.load.kg > 0 && !(v.load.things && v.load.things !== null)) {
      const L = v.load, kg = L.kg, F = floorOf(sh), machine = F.machine;
      const lh = L.h || (machine ? 2 : 0.9), x = (F.x0 + F.x1) / 2;
      const len = machine ? Math.min(F.x1 - F.x0 - 0.4, L.len || 5) : F.x1 - F.x0 - 0.3;
      out.push({ m: kg, x, y: 0, z: F.z + (machine ? Math.min(1, lh / 2) : lh / 2), l: len, w: sh.Bw - 0.3, h: lh, what: L.what || 'stores' });
    }
    if (v.transport && v.roles && v.roles.length && D.kind === 'cargo') {
      const n = v.roles.length, x = (D.x0 + D.x1) / 2, z = D.floor + 0.08 + 0.5;
      out.push({ m: n * MAN_KG, x, y: 0, z, l: D.x1 - D.x0 - 0.5, w: sh.Bw - 0.4, h: 0.9, what: n + ' men' });
    }
    return out;
  }

  /* The class a vehicle of the battle is: a convoy lorry by trucks.js, any other by its class. */
  function classOfVehicle(sim     , v     )      {
    if (!v) return null;
    if (v.transport) return sim.truckClass ? sim.truckClass(v) : null;
    return sim.vehicleClass ? sim.vehicleClass(v) : null;
  }
  function sheetOf(sim     , v     )      { return sheetFor(classOfVehicle(sim, v)); }

  /* What the body the battle drives takes from the sheet (chassis.ts makeBody): its mass and where it is now (the
     lorry with its own fuel and what is aboard), and the mass its springs were made for (laden to its payload, the load at
     the middle of its body at the height a load stands: a lorry's leaf springs are made for it laden, so empty it rides
     high and stiff, as an empty lorry does). */
  function bodyOf(sim     , v     , cls     )      {
    const sh = sheetFor(cls && cls.key && BUILD[cls.key] ? cls : classOfVehicle(sim, v));
    if (!sh) return null;
    /* (the proving ground) a tanker's barrel or a tender's tanks as full as `v.fill` says (0 to 1; full without it) */
    const fill = v && v.fill != null ? Math.max(0, Math.min(1, v.fill)) : 1;
    const parts = fill < 1 ? sh.parts.map((p      ) => p.sys === 'cargo' && p.fl > 0 ? { ...p, fl: p.fl * fill } : p) : sh.parts;
    const now = massOf(parts, aboardOf(sim, v, sh));
    const D = sh.B.body || {};
    let design = now;
    if (sh.payload > 0 && D.kind !== 'tanker' && D.kind !== 'tender' && D.kind !== 'stank') {
      /* (articulated) a tractor unit's design load is the trailer's nose on its fifth wheel, at the plate */
      const F = floorOf(sh), x = (F.x0 + F.x1) / 2, z = D.kind === 'fifth' ? D.z : F.z + 0.6;
      design = massOf(sh.parts, [{ m: sh.payload, x, y: 0, z, l: 2, w: 2, h: 1.2 }]);
    } else if (fill < 1) {
      /* a part-filled tanker's springs are still made for it full */
      design = massOf(sh.parts, null);
    }
    return { m: now.m, cx: now.cx, cy: now.cy, cz: now.cz, Ix: now.Ix, Iy: now.Iy, Iz: now.Iz, dm: design.m, dcx: design.cx, dcz: design.cz,
      sheet: sh };
  }

  /* The axle loads standing on level ground: a rigid frame on springs that share its weight as a straight line along it
     (the body's own rule, chassis.ts wheelsOf), per axle, kg. */
  function axleLoads(sh     , M     )           {
    const xs           = sh.run.axles.map((a     ) => a.x), n = xs.length;
    let sx = 0, sxx = 0;
    for (const x of xs) { sx += x; sxx += x * x; }
    const det = n * sxx - sx * sx, A = det ? (M.m * sxx - M.m * M.cx * sx) / det : M.m / n, Bc = det ? (n * M.m * M.cx - sx * M.m) / det : 0;
    return xs.map(x => A + Bc * x);
  }

  /* The static stability factor: the lateral acceleration in g at which the wheels on the inside of a steady turn on level
     ground carry nothing, half the track over the height of the centre of mass (rigid; a sprung body leans out and tips
     a little sooner). */
  function tipG(sh     , M     )         { return sh.run.half / M.cz; }

  /* A point in the lorry's frame: which parts hold it (for overlays and, in piece two, hits). */
  function partsAt(sh     , x        , y        , z        )         {
    return sh.parts.filter((p      ) => inside(p, x, y, z));
  }
  function inside(p      , x        , y        , z        )          {
    const dx = x - p.x, dy = y - p.y, dz = z - p.z;
    if (p.shape === 'cx') return Math.abs(dx) <= p.l / 2 && (dy * dy) / (p.w * p.w / 4) + (dz * dz) / (p.h * p.h / 4) <= 1;
    if (p.shape === 'cy') return Math.abs(dy) <= p.w / 2 && (dx * dx) / (p.l * p.l / 4) + (dz * dz) / (p.h * p.h / 4) <= 1;
    if (p.shape === 'cz') return Math.abs(dz) <= p.h / 2 && (dx * dx) / (p.l * p.l / 4) + (dy * dy) / (p.w * p.w / 4) <= 1;
    return Math.abs(dx) <= p.l / 2 && Math.abs(dy) <= p.w / 2 && Math.abs(dz) <= p.h / 2;
  }

  P.lorrySheet = function (v     ) { return sheetOf(this, v); };

  /* (the proving ground) The convoys' two lorries as vehicles of the battle as well (trucks.js keeps them for its
     convoys): the field transport and the low-loader, unarmed, soft, as the 3-tonner is (places.js), so anything that
     fields vehicles can field them; their mass the sheet's, which the body takes. */
  const VC = S.vehicleClasses;
  if (VC && VC.lorry && !VC.truck) {
    const L0 = VC.lorry;
    /* (Real sides 7.239) each driven from its left (boarding.js driveSide), not the 3-tonner's right it is copied from: the
       field transport an M35's, the low-loader a plant lorry of a country that keeps to the right */
    VC.truck = { ...L0, drive: -1, key: 'truck', name: 'field transport', role: 'Load-carrying lorry, 6x6', w: 5.5, d: 2.5, h: 2.85, mass: 6, speed: 3.8, seats: 10,
      label: '▭ FIELD TRANSPORT' };
    VC.lowloader = { ...L0, drive: -1, key: 'lowloader', name: 'low-loader', role: 'Plant lorry', w: 8, d: 2.5, h: 2.6, mass: 10.2, speed: 3.3, seats: 0,
      stations: ['Driver'], label: '▭ LOW-LOADER' };
  }
  /* (articulated) The tractor unit and its semi-trailers, vehicles of the battle each: the tractor driven, the trailer
     drawn (chassis.ts hitchTrailer). A trailer has nobody aboard and no engine (`trailer`). */
  if (VC && VC.lorry && !VC.tractor) {
    const L0 = VC.lorry;
    VC.tractor = { ...L0, drive: -1, key: 'tractor', name: 'tractor unit', role: 'Articulated tractor, 6x4', w: 6.8, d: 2.5, h: 3.6, mass: 8.5, speed: 3.9,
      seats: 2, stations: ['Driver', 'Commander'], label: '▭ TRACTOR UNIT' };
    const T0 = { ...L0, seats: 0, stations: [], trailer: true, speed: 0 };
    VC.semiflat = { ...T0, key: 'semiflat', runKey: 'semi', name: 'flatbed trailer', role: 'Semi-trailer, flatbed', w: 13.6, d: 2.55, h: 1.6, mass: 5.5, label: '▭ FLATBED' };
    VC.semivan = { ...T0, key: 'semivan', runKey: 'semi', name: 'box van trailer', role: 'Semi-trailer, box van', w: 13.6, d: 2.55, h: 4.0, mass: 7, label: '▭ BOX VAN' };
    VC.semitank = { ...T0, key: 'semitank', runKey: 'semi', name: 'tanker trailer', role: 'Semi-trailer, fuel tanker', w: 13.6, d: 2.55, h: 3.6, mass: 6.5, label: '▭ TANKER' };
    VC.semilow = { ...T0, key: 'semilow', name: 'low-bed trailer', role: 'Semi-trailer, low-bed', w: 14.2, d: 2.5, h: 1.5, mass: 9, label: '▭ LOW-BED' };
  }

  S.lorryModel = { BUILD, SKIN, FILL, RHO, MAN_KG, sheetFor, sheetOf, massOf, aboardOf, bodyOf, axleLoads, tipG, partsAt, inside,
    classOf: classOfVehicle, reset: () => { for (const k in SHEETS) delete SHEETS[k]; } };
  root.CinderLorry = S.lorryModel;
  if (typeof module !== 'undefined') module.exports = root.CinderLorry;
})(typeof globalThis !== 'undefined' ? globalThis : this);

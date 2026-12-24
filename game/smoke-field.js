/* GENERATED from src/smoke-field.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* smoke-field.ts (Seed 7.1): smoke as a field, the thing itself, knowing nothing of the battle.

   Until now a cloud of smoke was a disc: a man was hidden if the line to him passed within its radius of its middle,
   and seen if it passed a centimetre outside. Smoke is not like that. It is a cloud of fine particles that the wind
   carries off the canister in a plume, that the air's own stirring widens as it goes, that lifts by day and hugs the
   ground at night, that fills a room through its door and leaves by its windows, and that dims a line of sight by how
   much of it the line goes through: thin at the edge, thick in the middle. That is what this file keeps.

   What a cell holds is the extinction coefficient sigma (1/m): how much a metre of this air dims light. Extinction
   is proportional to the mass of smoke in the cell, so it is carried and spread exactly as the mass is. What the cells
   hold is the smoke's mean; (Through the gaps 7.290) the smoke a line meets is that mean torn into billows
   (smoke-billows.ts), and the optical depth tau of a line is all it meets added up along it, the share of light that
   gets through exp(-tau) (Beer and Lambert, as the leaves already work, trees.js).

   The ground is cut into 1 m cells in tiles of 16 x 16. Only tiles with smoke in them or beside them are kept (the
   active set): a battle with one grenade burning keeps a dozen tiles, not a whole map. Each cell has three layers
   that follow the ground:

     L0  0 - 0.8 m    the prone world: a man lying down has his eye at 0.35 m
     L1  0.8 - 2.2 m  crouching and standing eyes (1.05, 1.6); indoors, everything up to the ceiling
     L2  2.2 - 8 m    over heads: a commander in a hatch, an upper window, a lofted pall, a fire's plume

   so a prone man under a pall in L2 sees under it, and cold canister smoke stays low until the air mixes it up.
   Three fixed slabs rather than a free "layer height", because mixing two slabs of different heights has no honest
   average, and fixed slabs keep the step a plain stencil.

   Two kinds of particle are kept apart: smoke (fine, it never settles) and dust (grit, it falls), each in its own
   set of tiles, so a battle with no dust keeps no dust tiles at all.

   Each step: (1) smoke is carried by the wind of its layer and spread by the air's stirring, one flux through each
   face of each cell, computed the same way from both sides so that what leaves one cell is exactly what enters the
   next (nothing is made or lost by arithmetic); (2) each column exchanges smoke between its layers, the top layer
   loses some to the free air above, and dust falls; (3) what is too thin to see is set to nothing, and tiles empty
   for five seconds are handed back. The buffers are read from one and written to the other, so the order in which
   tiles are stepped cannot change the answer, and a worker could later take a band of them.

   Walls: each face between two cells has an openness per layer, from the standing things its centre-to-centre line
   crosses (a 1 m garden wall shuts L0 only; a window's sill and lintel leave most of L1 open), laid when the tile is
   made and laid again when one of those things falls. Under a roof there is no wind and no L2 (the ceiling).

   No dice anywhere here, and only the deterministic maths kit's logarithm (CinderDMath), so a field is the same in
   every engine and on every machine. */
/* (Through the gaps 7.290) A line meets the billows (smoke-billows.ts): the page loads them first, Node here. */
if (typeof CinderSmokeBillows === 'undefined' && typeof require === 'function' && typeof module === 'object') require('./smoke-billows.js');
(function (root     ) {
  'use strict';

  /* ---- the shape of the grid ------------------------------------------------------------------------------------ */

  const TILE = 16;                       // cells along a tile's side
  const CELLS = TILE * TILE;             // cells in a tile
  const LAYERS = 3;
  const PER_TILE = CELLS * LAYERS;       // values in a tile (one per cell per layer)
  const FACES_PER_TILE = CELLS * 2 * LAYERS; // two faces per cell (east, south), an openness per layer
  const PAD = 1;                         // one tile of air all round the map: smoke blows into it and is gone

  /* The layers, in metres above the cell's ground. */
  const LAYER_LO = [0, 0.8, 2.2];
  const LAYER_HI = [0.8, 2.2, 8];
  const LAYER_H = [0.8, 1.4, 5.8];
  const LAYER_MID = [0.4, 1.5, 5];

  /* Below this a cell holds nothing (1/m): over a hundred metres it is an optical depth of 0.02, which nobody sees. */
  const FLOOR = 2e-4;
  /* A tile with nothing in it is handed back after this long (s). */
  const FREE_AFTER = 5;
  const INV255 = 1 / 255;

  /* ---- what the field is told, and what it keeps ------------------------------------------------------------------ */

  /* A standing thing, as the sight test has it (sim.ts segmentBox): an axis-aligned box from z (or the ground) up h. */
                                                                                          

  /* What the field asks of the world, once, when it lays a tile. */
                           
                                           
                                            
                                                                         
                                                                                      
                                  
   

  /* The air this step: the 10 m wind (m/s, a vector), the ground's roughness (z0, m) and whether it is night. Living
     ground: `gust`, when the wind comes in gusts (sward.js S.gustTurn, gustModel), the gust at a point as a turn and a
     stretch of that wind, [f cos a, f sin a] (the wind there is (wx c - wy s, wx s + wy c)), and `gustMax` the most f can
     be; without it the wind is the same everywhere, as before. */
  /* (Downwash) The air the battle's own machines stir, on top of the wind: `flows`, the discs it reaches (a rotor's wash
     along the ground, downwash.ts), and `flow`, its velocity at a cell's middle in a layer, written into out[0], out[1]
     (m/s; nothing outside every disc); `stir`, the friction velocity it puts on the ground at a point (m/s), which stirs
     the column there as the wind's own does. Without them the field is stepped exactly as before. */
  /* (Lighter air 7.195) `flowTile`, the same air for a whole tile at once: every cell's middle of the n x n cells from
     (x0, y0), each layer's velocity into a as [layer][cell][x, y], and the most |u| + |v| it found returned; the field
     asks it in place of `flow` when it is there (a reader working the whole tile can share what each cell's distance to
     the source costs among its layers). */
                 
                                                                                                                    
                                                                                                                                                                
                                                                              
                                                                                                                        
                     
   

  /* What the air does to each layer, worked out once a step from Air. */
                      
                                                   
                                                                                                           
                                                    
   
                       
                                                                                                          
                                                                         
                                                             
   

  /* One kind of particle (smoke or dust): its tiles, their values and their faces. */
                  
                 
                     
                     
                                                                                      
                   
                                                            
                                                                      
                                                         
                                                            
                                                                                               
                                                                                 
                                                            
                                                 
                                                                                        
                                                                         
                                                                                                  
                                                                               
                                                                
                                                                                          
                                                                              
                      
                                                                                                       
   

                        
                           
                            
                            
                            
                            
                
               
                            
                    
                 
             
                                                                                                                          
                                        
                                                                                                               
   

  /* Where a line's optical depth was greatest, if asked. */
                                                           

  /* ---- arrays -------------------------------------------------------------------------------------------------- */

  function floats(n        , shared         )               {
    return shared && typeof SharedArrayBuffer !== 'undefined' ? new Float32Array(new SharedArrayBuffer(n * 4)) : new Float32Array(n);
  }
  function bytes(n        , shared         )             {
    return shared && typeof SharedArrayBuffer !== 'undefined' ? new Uint8Array(new SharedArrayBuffer(n)) : new Uint8Array(n);
  }
  function grown                                                  (old   , make                  , n        )    {
    const a = make(n);
    a.set(old       );
    return a;
  }

  function makeGrid(name        , settles         , tiles        , shared         )       {
    const dir = new Int32Array(tiles);
    dir.fill(-1);
    return {
      name, settles, capacity: 0, count: 0, free: [], dir,
      tileOf: new Int32Array(0), cur: floats(0, shared), next: floats(0, shared),
      faces: bytes(0, shared), indoor: bytes(0, shared), ground: floats(0, shared),
      roofed: bytes(0, shared), outside: bytes(0, shared), edge: new Uint8Array(0), live: new Uint8Array(0),
      dirty: new Uint8Array(0), emptyFor: new Float32Array(0), nb: new Int32Array(0), solids: [],
      liveCount: 0, box: { x0: 0, y0: 0, x1: 0, y1: 0 },
    };
  }

  /* Room for more slots: every per-slot array is made again at twice the size, and what was there copied over. */
  function growGrid(g      , capacity        , shared         )       {
    if (capacity <= g.capacity) return;
    const F = (n        ) => floats(n, shared), B = (n        ) => bytes(n, shared);
    g.cur = grown(g.cur, F, capacity * PER_TILE);
    g.next = grown(g.next, F, capacity * PER_TILE);
    g.faces = grown(g.faces, B, capacity * FACES_PER_TILE);
    g.indoor = grown(g.indoor, B, capacity * CELLS * 2);
    g.ground = grown(g.ground, F, capacity * CELLS);
    g.roofed = grown(g.roofed, B, capacity * CELLS);
    g.outside = grown(g.outside, B, capacity * CELLS);
    g.edge = grown(g.edge, (n) => new Uint8Array(n), capacity);
    g.live = grown(g.live, (n) => new Uint8Array(n), capacity);
    g.dirty = grown(g.dirty, (n) => new Uint8Array(n), capacity);
    g.emptyFor = grown(g.emptyFor, (n) => new Float32Array(n), capacity);
    g.nb = grown(g.nb, (n) => new Int32Array(n), capacity * 4);
    const tileOf = new Int32Array(capacity);
    tileOf.fill(-1);
    tileOf.set(g.tileOf);
    g.tileOf = tileOf;
    g.capacity = capacity;
  }

  /* ---- the field ----------------------------------------------------------------------------------------------- */

  function createField(width        , height        , geometry               , options                       = {})             {
    const tilesX = Math.ceil(width / TILE) + 2 * PAD, tilesY = Math.ceil(height / TILE) + 2 * PAD;
    const shared = !!options.shared;
    return {
      width, height, tilesX, tilesY, origin: -PAD * TILE,
      smoke: makeGrid('smoke', false, tilesX * tilesY, shared),
      dust: makeGrid('dust', true, tilesX * tilesY, shared),
      geometry, shared, time: 0,
      air: { wx: 0, wy: 0, z0: 0.1, night: false },
      billow: { along: 0, rise: 0, dx: 1, dy: 0, speed: 0, oc: [0, 0, 0], of: [0, 0, 0] },
    };
  }

  /* The tile a world point is in, or -1 off the grid. */
  function tileAt(F            , x        , y        )         {
    const tx = Math.floor((x - F.origin) / TILE), ty = Math.floor((y - F.origin) / TILE);
    if (!(tx >= 0 && ty >= 0 && tx < F.tilesX && ty < F.tilesY)) return -1; // NaN lands here too
    return ty * F.tilesX + tx;
  }

  /* A tile's slot, making it (and laying its faces) if it has none. -1 off the grid. */
  function ensureTile(F            , g      , tile        )         {
    if (tile < 0) return -1;
    const have = g.dir[tile];
    if (have >= 0) return have;
    let s        ;
    if (g.free.length) s = g.free.pop() ;
    else {
      if (g.count === g.capacity) growGrid(g, Math.max(8, g.capacity * 2), F.shared);
      s = g.count++;
    }
    g.dir[tile] = s;
    g.tileOf[s] = tile;
    g.cur.fill(0, s * PER_TILE, (s + 1) * PER_TILE);
    g.next.fill(0, s * PER_TILE, (s + 1) * PER_TILE);
    g.live[s] = 0;
    g.dirty[s] = 0;
    g.emptyFor[s] = 0;
    layTile(F, g, s);
    return s;
  }

  function freeTile(g      , s        )       {
    g.dir[g.tileOf[s]] = -1;
    g.tileOf[s] = -1;
    g.live[s] = 0;
    g.solids[s] = null;
    g.free.push(s);
  }

  /* ---- faces from geometry -------------------------------------------------------------------------------------- */

  /* The share of a layer's height that a standing thing covers on a face whose ground is g. Things are boxes in
     the battle's own heights (the sight test's), so a face is shut where a line of sight at that height is. */
  function covered(o          , ground        , layer        )         {
    const lo = ground + LAYER_LO[layer], hi = ground + LAYER_HI[layer];
    const bottom = o.z || 0, top = bottom + o.h;
    const overlap = Math.min(hi, top) - Math.max(lo, bottom);
    return overlap > 0 ? overlap / (hi - lo) : 0;
  }

  /* Does the segment from (ax, ay) one metre east (dx = 1) or south (dy = 1) cross the box? */
  function crosses(o          , ax        , ay        , east         )          {
    const x0 = o.x - o.w / 2, x1 = x0 + o.w, y0 = o.y - o.d / 2, y1 = y0 + o.d;
    if (east) return ay >= y0 && ay <= y1 && ax + 1 >= x0 && ax <= x1;
    return ax >= x0 && ax <= x1 && ay + 1 >= y0 && ay <= y1;
  }

  /* A tile's cells (ground, roof, on the map or not) and the openness of their east and south faces. */
  function layTile(F            , g      , s        )       {
    const tile = g.tileOf[s], tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
    const x0 = F.origin + tx * TILE, y0 = F.origin + ty * TILE;
    const G = F.geometry;
    let edge = 0;
    /* The cells, and the roof one cell beyond on the east and south, which the faces there need. */
    const roofEast = new Uint8Array(TILE), roofSouth = new Uint8Array(TILE);
    for (let j = 0; j < TILE; j++) {
      for (let i = 0; i < TILE; i++) {
        const c = s * CELLS + j * TILE + i, x = x0 + i + 0.5, y = y0 + j + 0.5;
        const off = x < 0 || y < 0 || x >= F.width || y >= F.height;
        g.outside[c] = off ? 1 : 0;
        if (off) edge = 1;
        g.ground[c] = off ? 0 : G.groundAt(x, y);
        g.roofed[c] = !off && G.roofedAt(x, y) ? 1 : 0;
      }
      const ex = x0 + TILE + 0.5, ey = y0 + j + 0.5;
      roofEast[j] = ex < F.width && ey < F.height && G.roofedAt(ex, ey) ? 1 : 0;
      const sx = x0 + j + 0.5, sy = y0 + TILE + 0.5;
      roofSouth[j] = sx < F.width && sy < F.height && G.roofedAt(sx, sy) ? 1 : 0;
    }
    g.edge[s] = edge;

    /* What stands in or next to the tile; each face asks only these. */
    const list = G.solidsIn(x0 - 1, y0 - 1, x0 + TILE + 1, y0 + TILE + 1);
    const used             = [];
    const share = new Float32Array(LAYERS);
    for (let face = 0; face < 2; face++) {
      const east = face === 0;
      for (let j = 0; j < TILE; j++) {
        for (let i = 0; i < TILE; i++) {
          const c = j * TILE + i, ax = x0 + i + 0.5, ay = y0 + j + 0.5;
          const roofHere = g.roofed[s * CELLS + c] === 1;
          const roofThere = east ? (i < TILE - 1 ? g.roofed[s * CELLS + c + 1] === 1 : roofEast[j] === 1)
            : (j < TILE - 1 ? g.roofed[s * CELLS + c + TILE] === 1 : roofSouth[i] === 1);
          const groundHere = g.ground[s * CELLS + c];
          share[0] = share[1] = share[2] = 0;
          for (const o of list) {
            if (!crosses(o, ax, ay, east)) continue;
            const k = G.solidity(o);
            if (k <= 0) continue;
            for (let L = 0; L < LAYERS; L++) share[L] += covered(o, groundHere, L) * k;
            if (used.indexOf(o) < 0) used.push(o);
          }
          const indoor = roofHere || roofThere;
          g.indoor[s * CELLS * 2 + face * CELLS + c] = indoor ? 1 : 0;
          for (let L = 0; L < LAYERS; L++) {
            /* Under a roof the top layer is the ceiling's: nothing goes into it or along it. */
            const open = L === 2 && indoor ? 0 : 1 - Math.min(1, share[L]);
            g.faces[s * FACES_PER_TILE + (face * LAYERS + L) * CELLS + c] = Math.round(open * 255);
          }
        }
      }
    }
    g.solids[s] = used;
  }

  /* ---- the air -------------------------------------------------------------------------------------------------- */

  const KARMAN = 0.4;

  /* The wind at height z from the 10 m wind, by the log profile over ground of roughness z0 (Wieringa's classes:
     open country 0.1 m, a town 0.5). Inside the roughness (z below a few z0) the profile means nothing; the wind
     there is kept to a twentieth of the 10 m wind, the air moving between the houses. */
  function windShare(z        , z0        )         {
    const ln = CinderDMath.ln;
    return Math.max(0.05, ln(z / z0) / ln(10 / z0));
  }

  /* Friction velocity, the scale of the air's stirring near the ground. By day the sun's heating keeps it stirring
     even in no wind (convection); at night the air settles, and smoke hugs the ground. */
  function frictionVelocity(air     )         {
    const u10 = Math.sqrt(air.wx * air.wx + air.wy * air.wy);
    return Math.max(air.night ? 0.03 : 0.12, KARMAN * u10 / CinderDMath.ln(10 / air.z0));
  }

  /* Horizontal spreading outdoors (m2/s): 0.2 + 0.25 u10. The Pasquill-Gifford spreads at 100 m (sigma_y 8-16 m in
     classes D to B) give K = sigma^2 / 2t of 1-4 m2/s; this line is fitted through them (EST). Indoors 0.3 (EST, a
     room stirred by heat and men). */
  const K_INDOOR = 0.3;
  const KZ_INDOOR = 0.02;
  function spreading(air     )         {
    const u10 = Math.sqrt(air.wx * air.wx + air.wy * air.wy);
    return 0.2 + 0.25 * u10;
  }

  /* Each layer's wind and spreading for a sweep of length dt. Donor-cell upwinding spreads smoke by itself, by
     u dx (1 - C) / 2 (C the Courant number u dt / dx); that is counted as part of the spreading, not added on top. */
  function layerAir(air     , dt        )             {
    const K = spreading(air);
    const out             = [];
    for (let L = 0; L < LAYERS; L++) {
      const share = windShare(LAYER_MID[L], air.z0);
      const ux = air.wx * share, uy = air.wy * share;
      const ax = Math.abs(ux), ay = Math.abs(uy);
      out.push({
        ux, uy,
        kx: Math.max(0, K - ax * (1 - ax * dt) / 2),
        ky: Math.max(0, K - ay * (1 - ay * dt) / 2),
        kIn: K_INDOOR,
      });
    }
    return out;
  }

  /* How many sweeps a step needs so that no cell gives away more than it has: advection and spreading together
     (|ux| + |uy|) dt + 4 K dt <= 1 per sweep (cells of 1 m). One sweep in most weather, two or three in a storm. */
  function sweepsFor(air     , dt        )         {
    for (let n = 1; n < 16; n++) {
      const sub = dt / n;
      let worst = 0;
      for (const A of layerAir(air, sub)) worst = Math.max(worst, (Math.abs(A.ux) + Math.abs(A.uy)) * sub + 2 * (A.kx + A.ky) * sub, 4 * A.kIn * sub);
      if (worst <= 0.9) return n;
    }
    return 16;
  }

  /* Exchange between the layers of a column. In the surface layer the stirring grows with height,
     Kz = 0.4 u* z (Monin-Obukhov, neutral); the flux between two layer middles is Kz at their boundary times the
     difference over the distance between the middles. The top layer vents to the free air above at the rate the
     stirring at its top (8 m) clears a slab its own depth. Indoors the air is still (EST). */
  function columnAir(air     )            { return columnAirAt(frictionVelocity(air)); }
  /* (Downwash) the same for a given friction velocity: a column stirred harder than the wind stirs it */
  function columnAirAt(us        )            {
    const kz = (z        ) => KARMAN * us * z;
    return {
      k01: kz(LAYER_HI[0]) / (LAYER_MID[1] - LAYER_MID[0]),
      k12: kz(LAYER_HI[1]) / (LAYER_MID[2] - LAYER_MID[1]),
      vent: kz(LAYER_HI[2]) / (LAYER_H[2] * 4),
      k01In: KZ_INDOOR / (LAYER_MID[1] - LAYER_MID[0]),
    };
  }

  /* ---- the horizontal step ------------------------------------------------------------------------------------- */

  /* The smoke through one face in one sweep, from the left (or upper) cell l to the right (or lower) cell r, per
     square metre of face: the wind carries what is upwind of it, and the stirring carries down the difference.
     `open` is the face's openness 0-255. */
  function flux(l        , r        , open        , u        , k        , dt        )         {
    if (open === 0) return 0;
    const upwind = u > 0 ? l : r;
    return open * INV255 * (u * upwind - k * (r - l)) * dt;
  }

  /* Who is next to whom, for every slot, before a sweep. */
  function linkNeighbours(F            , g      )       {
    for (let s = 0; s < g.count; s++) {
      const tile = g.tileOf[s];
      if (tile < 0) continue;
      const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
      g.nb[s * 4] = tx > 0 ? g.dir[tile - 1] : -1;
      g.nb[s * 4 + 1] = tx < F.tilesX - 1 ? g.dir[tile + 1] : -1;
      g.nb[s * 4 + 2] = ty > 0 ? g.dir[tile - F.tilesX] : -1;
      g.nb[s * 4 + 3] = ty < F.tilesY - 1 ? g.dir[tile + F.tilesX] : -1;
    }
  }

  /* Smoke spreads at most a cell a sweep, so a tile with smoke must have its four neighbours ready to take it. */
  function makeRoom(F            , g      )       {
    const n = g.count;
    for (let s = 0; s < n; s++) {
      if (!g.live[s]) continue;
      const tile = g.tileOf[s], tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
      if (tx > 0) ensureTile(F, g, tile - 1);
      if (tx < F.tilesX - 1) ensureTile(F, g, tile + 1);
      if (ty > 0) ensureTile(F, g, tile - F.tilesX);
      if (ty < F.tilesY - 1) ensureTile(F, g, tile + F.tilesX);
    }
  }

  /* The fluxes of one layer of one tile, each face once: across[j * 17 + i] through the face west of cell (i, j)
     (i = 16 is the tile's east edge), down[j * 16 + i] through the face north of it (j = 16 the south edge). */
  const across = new Float64Array(TILE * (TILE + 1)), down = new Float64Array((TILE + 1) * TILE);

  /* (Only what changed 7.346) A slab with nothing in it. A tile is swept when it or a tile beside it holds smoke, and in a
     battle of guns and shells about half the slabs swept hold none of their own: the ring round each puff of a muzzle's
     blast, kept so that the smoke has somewhere to go. Every cell of such a slab is nothing, so every face inside the
     tile has nothing on either side and passes nothing, and a sweep (never more than a cell's worth along: sweepsFor)
     can only bring smoke into the cells on the tile's rim, through the faces it shares with the tiles beside. So only
     those 64 faces are worked out, each exactly as the full sweep works it out (its own wind, spreading, openness and
     roof), and given to the rim cells in the full sweep's order: in from the west and out to the east, then in from the
     north and out to the south. A cell's new value is then what the full sweep gives it, to the bit, but for the sign of
     a nothing (+0 or -0, which no reader of the field can tell apart). In the battle of guns, 1 km across, that was 323
     of the 666 slabs swept each tenth of a second.
     ZC: which slabs (slot * 3 + layer) hold nothing in the values a sweep reads, known from the tiles' `live` before the
     step's first sweep and from what each sweep wrote before the next; ZN: the same for what this sweep writes. Null in a
     step whose tiles sweep at their own levels (sweepLevels hands smoke across edges between sweeps), and with
     MODEL.rim off: every slab then swept whole, as before. RW, RE, RN, RS: the fluxes through the west, east, north and
     south edges' faces of the slab in hand. */
  let ZC                    = null, ZN                    = null;
  const RW = new Float64Array(TILE), RE = new Float64Array(TILE), RN = new Float64Array(TILE), RS = new Float64Array(TILE);
  /* The rim cells' new values from RW..RS, every other cell nothing; whether anything came in. */
  function rim(next              , base        )          {
    next.fill(0, base, base + CELLS);
    let any = false;
    for (let k = 0; k < TILE; k++) if (RW[k] !== 0 || RE[k] !== 0 || RN[k] !== 0 || RS[k] !== 0) { any = true; break; }
    if (!any) return false;
    const T1 = TILE - 1;
    for (let j = 0; j < TILE; j++) {
      /* the west cell (0, j) and the east cell (15, j); the corners take the north or south face as well */
      let w = 0 + RW[j], e = 0 - RE[j];
      if (j === 0) { w += RN[0]; e += RN[T1]; } else if (j === T1) { w -= RS[0]; e -= RS[T1]; }
      next[base + j * TILE] = w;
      next[base + j * TILE + T1] = e;
    }
    for (let i = 1; i < T1; i++) { next[base + i] = 0 + RN[i]; next[base + T1 * TILE + i] = 0 - RS[i]; }
    return true;
  }

  /* A face's flux, indoors (no wind, the room's own stirring) or out. */
  function faceFlux(l        , r        , open        , indoor        , u        , k        , kIn        , dt        )         {
    return indoor ? flux(l, r, open, 0, kIn, dt) : flux(l, r, open, u, k, dt);
  }

  /* One sweep of one tile: every cell's new value is its old one plus what came in through its four faces less what
     went out. Each face's flux is worked out once and given to both cells, so what one loses the other gains. A face
     to a tile that is not kept passes nothing (there is nothing there, and by makeRoom nothing here next to it). */
  /* Living ground: in gusts each tile has its own turn and stretch of the wind (GC, GS by slot, made each step by
     stepGrid), the faces inside a tile carry its wind, and a face on its edge the mean of its wind and its neighbour's,
     so that both tiles reckon the one flux through it and what one loses the other gains. The spreading left after the
     scheme's own is worked out for each such wind as layerAir does. Without gusts (GC null) the tile's faces carry the
     layer's own wind, exactly as before. */
  let GC                      = null, GS                      = null, GUST_K = 0;
  const kOf = (u        , dt        )         => { const a = Math.abs(u); return Math.max(0, GUST_K - a * (1 - a * dt) / 2); };
  function sweepTile(g      , s        , air            , dt        , layers        )       {
    const cur = g.cur, next = g.next, faces = g.faces, indoor = g.indoor;
    const W = g.nb[s * 4], E = g.nb[s * 4 + 1], N = g.nb[s * 4 + 2], S = g.nb[s * 4 + 3];
    const eastIn = s * CELLS * 2, southIn = eastIn + CELLS;
    const C = GC, Sn = GS, cT = C ? C[s] : 1, sT = Sn ? Sn[s] : 0;
    const cW = C && W >= 0 ? (cT + C[W]) / 2 : cT, sW = Sn && W >= 0 ? (sT + Sn[W]) / 2 : sT;
    const cE = C && E >= 0 ? (cT + C[E]) / 2 : cT, sE = Sn && E >= 0 ? (sT + Sn[E]) / 2 : sT;
    const cN = C && N >= 0 ? (cT + C[N]) / 2 : cT, sN = Sn && N >= 0 ? (sT + Sn[N]) / 2 : sT;
    const cS = C && S >= 0 ? (cT + C[S]) / 2 : cT, sS = Sn && S >= 0 ? (sT + Sn[S]) / 2 : sT;
    /* (7.195) whose each edge's face is: both tiles' (0), the faster neighbour's (EDGE_TAKE), or ours to hand on */
    const em = EM, mW = em ? em[s * 4] : 0, mE = em ? em[s * 4 + 1] : 0, mN = em ? em[s * 4 + 2] : 0, mS = em ? em[s * 4 + 3] : 0;
    const wOK = W >= 0 && mW !== EDGE_TAKE, eOK = E >= 0 && mE !== EDGE_TAKE, nOK = N >= 0 && mN !== EDGE_TAKE, sOK = S >= 0 && mS !== EDGE_TAKE;
    const zc = em ? null : ZC, zn = em ? null : ZN;
    for (let L = 0; L < LAYERS; L++) {
      const A = air[L];
      const base = s * PER_TILE + L * CELLS;
      /* a layer empty here and in the tiles beside stays empty */
      if (!(layers & (1 << L))) { next.fill(0, base, base + CELLS); if (zn) zn[s * LAYERS + L] = 1; continue; }
      const eastFaces = s * FACES_PER_TILE + L * CELLS, southFaces = s * FACES_PER_TILE + (LAYERS + L) * CELLS;
      /* the wind and the spreading through this tile's faces: its own inside, the shared one on each edge */
      let ux = A.ux, kx = A.kx, uy = A.uy, ky = A.ky, uxW = ux, kxW = kx, uxE = ux, kxE = kx, uyN = uy, kyN = ky, uyS = uy, kyS = ky;
      if (C) {
        /* the across-faces carry the turned wind's x, the down-faces its y */
        ux = A.ux * cT - A.uy * sT; kx = kOf(ux, dt); uy = A.ux * sT + A.uy * cT; ky = kOf(uy, dt);
        uxW = A.ux * cW - A.uy * sW; kxW = kOf(uxW, dt); uxE = A.ux * cE - A.uy * sE; kxE = kOf(uxE, dt);
        uyN = A.ux * sN + A.uy * cN; kyN = kOf(uyN, dt); uyS = A.ux * sS + A.uy * cS; kyS = kOf(uyS, dt);
      }
      /* (7.346) a slab with nothing in it: its rim alone (above) */
      if (zc !== null && zc[s * LAYERS + L] === 1) {
        for (let j = 0; j < TILE; j++) {
          const row = j * TILE, wc = row + TILE - 1;
          RW[j] = wOK ? faceFlux(cur[W * PER_TILE + L * CELLS + wc], cur[base + row], faces[W * FACES_PER_TILE + L * CELLS + wc], indoor[W * CELLS * 2 + wc], uxW, kxW, A.kIn, dt) : 0;
          RE[j] = eOK ? faceFlux(cur[base + wc], cur[E * PER_TILE + L * CELLS + row], faces[eastFaces + wc], indoor[eastIn + wc], uxE, kxE, A.kIn, dt) : 0;
        }
        for (let i = 0; i < TILE; i++) {
          const nc = (TILE - 1) * TILE + i;
          RN[i] = nOK ? faceFlux(cur[N * PER_TILE + L * CELLS + nc], cur[base + i], faces[N * FACES_PER_TILE + (LAYERS + L) * CELLS + nc], indoor[N * CELLS * 2 + CELLS + nc], uyN, kyN, A.kIn, dt) : 0;
          RS[i] = sOK ? faceFlux(cur[base + nc], cur[S * PER_TILE + L * CELLS + i], faces[southFaces + nc], indoor[southIn + nc], uyS, kyS, A.kIn, dt) : 0;
        }
        zn [s * LAYERS + L] = rim(next, base) ? 0 : 1;
        STATS.rimSweeps++;
        continue;
      }
      if (zn) zn[s * LAYERS + L] = 0;

      // the faces running north-south: west edge (the west tile's east faces), inside, east edge (ours, to the east tile)
      for (let j = 0; j < TILE; j++) {
        const row = j * TILE, at = j * (TILE + 1);
        if (wOK) {
          const wc = row + TILE - 1;
          across[at] = faceFlux(cur[W * PER_TILE + L * CELLS + wc], cur[base + row], faces[W * FACES_PER_TILE + L * CELLS + wc], indoor[W * CELLS * 2 + wc], uxW, kxW, A.kIn, dt);
          if (mW === EDGE_GIVE) give(W, L, 1, j, -across[at]);
        } else across[at] = 0;
        for (let i = 0; i < TILE - 1; i++) {
          const c = row + i;
          across[at + i + 1] = faceFlux(cur[base + c], cur[base + c + 1], faces[eastFaces + c], indoor[eastIn + c], ux, kx, A.kIn, dt);
        }
        const ec = row + TILE - 1;
        across[at + TILE] = eOK ? faceFlux(cur[base + ec], cur[E * PER_TILE + L * CELLS + row], faces[eastFaces + ec], indoor[eastIn + ec], uxE, kxE, A.kIn, dt) : 0;
        if (mE === EDGE_GIVE) give(E, L, 0, j, across[at + TILE]);
      }

      // the faces running east-west: north edge (the north tile's south faces), inside, south edge
      for (let i = 0; i < TILE; i++) {
        if (nOK) {
          const nc = (TILE - 1) * TILE + i;
          down[i] = faceFlux(cur[N * PER_TILE + L * CELLS + nc], cur[base + i], faces[N * FACES_PER_TILE + (LAYERS + L) * CELLS + nc], indoor[N * CELLS * 2 + CELLS + nc], uyN, kyN, A.kIn, dt);
          if (mN === EDGE_GIVE) give(N, L, 3, i, -down[i]);
        } else down[i] = 0;
        for (let j = 0; j < TILE - 1; j++) {
          const c = j * TILE + i;
          down[(j + 1) * TILE + i] = faceFlux(cur[base + c], cur[base + c + TILE], faces[southFaces + c], indoor[southIn + c], uy, ky, A.kIn, dt);
        }
        const sc = (TILE - 1) * TILE + i;
        down[TILE * TILE + i] = sOK ? faceFlux(cur[base + sc], cur[S * PER_TILE + L * CELLS + i], faces[southFaces + sc], indoor[southIn + sc], uyS, kyS, A.kIn, dt) : 0;
        if (mS === EDGE_GIVE) give(S, L, 2, i, down[TILE * TILE + i]);
      }

      // each cell: in through its west and north faces, out through its east and south
      for (let j = 0; j < TILE; j++) {
        const row = j * TILE, at = j * (TILE + 1);
        for (let i = 0; i < TILE; i++) {
          const c = row + i;
          next[base + c] = cur[base + c] + across[at + i] - across[at + i + 1] + down[c] - down[c + TILE];
        }
      }
    }
    g.dirty[s] = 1;
    STATS.tileSweeps++;
  }

  /* (Downwash) the air the battle's own machines stir, added to the wind where it reaches: FX by slot, each cell's own
     velocity along x and y in each layer (null where none reaches), made each step by stepGrid from the air's `flow`; FN
     the slots it reaches or that border one. A face there carries the tile's wind (as above) and the mean of the stirred
     air in the two cells either side of it, so both tiles reckon the one flux through it, and the spreading the scheme
     leaves for that speed (kOf). Anywhere else a tile is swept as above. */
  let FX                                    = null, FN                    = null;
  const FLOW_L = CELLS * 2;
  /* (Lighter air 7.195) The stirred air of each tile, kept by the field rather than by each grid: the smoke and the dust
     are carried by one air, so a tile's is worked out once a step for both (until now each grid worked out its own, the
     same numbers twice). Kept while the air's flowKey stands (`ver` moves on when it changes, or every step when there is
     none), and forgotten when no grid has asked for a tile for two seconds. */
                                                                                 
                                                                                       
  const FLOWS = new WeakMap                       ();
  function flowCacheOf(F            )            {
    let c = FLOWS.get(F);
    if (!c) { c = { key: null, ver: 0, tiles: new Map() }; FLOWS.set(F, c); }
    return c;
  }
  const FLOW_OUT = [0, 0];
  function tileFlow(F            , FC           , tile        , air     )           {
    let e = FC.tiles.get(tile);
    if (e && e.ver === FC.ver) { e.used = F.time; return e; }
    if (!e) { e = { a: new Float32Array(LAYERS * FLOW_L), most: 0, ver: -1, used: 0 }; FC.tiles.set(tile, e); }
    const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX, x0 = F.origin + tx * TILE, y0 = F.origin + ty * TILE;
    if (air.flowTile) e.most = air.flowTile(x0, y0, TILE, e.a);
    else {
      /* (a reader with only the point form) */
      let most = 0;
      for (let L = 0; L < LAYERS; L++) {
        for (let c = 0; c < CELLS; c++) {
          const i = c % TILE, j = (c - i) / TILE;
          air.flow (x0 + i + 0.5, y0 + j + 0.5, L, FLOW_OUT);
          e.a[L * FLOW_L + c * 2] = FLOW_OUT[0]; e.a[L * FLOW_L + c * 2 + 1] = FLOW_OUT[1];
          const q = Math.abs(FLOW_OUT[0]) + Math.abs(FLOW_OUT[1]);
          if (q > most) most = q;
        }
      }
      e.most = most;
    }
    e.ver = FC.ver; e.used = F.time;
    STATS.flowTiles++;
    return e;
  }
  /* A stirred tile's faces once a step (the wind and its stirred air do not change between its sweeps): each face's speed
     and its spreading, laid out as the sweep's own across and down arrays, a layer after another. (7.195) Into arrays kept
     by the grid's slot from step to step, not made anew each time. */
  const FPL = 2 * TILE * (TILE + 1), DOWN0 = TILE * (TILE + 1);
  let FF                                                            = null;
  const FF_POOL = new WeakMap                                                               ();
  function faceFlowOf(g      , s        , air            , dt        )                                       {
    let pool = FF_POOL.get(g);
    if (!pool) { pool = []; FF_POOL.set(g, pool); }
    let ff = pool[s];
    if (!ff) { ff = { U: new Float32Array(LAYERS * FPL), K: new Float32Array(LAYERS * FPL) }; pool[s] = ff; }
    const X = FX , U = ff.U, K = ff.K;
    const W = g.nb[s * 4], E = g.nb[s * 4 + 1], N = g.nb[s * 4 + 2], S = g.nb[s * 4 + 3];
    const C = GC, Sn = GS, cT = C ? C[s] : 1, sT = Sn ? Sn[s] : 0;
    const cW = C && W >= 0 ? (cT + C[W]) / 2 : cT, sW = Sn && W >= 0 ? (sT + Sn[W]) / 2 : sT;
    const cE = C && E >= 0 ? (cT + C[E]) / 2 : cT, sE = Sn && E >= 0 ? (sT + Sn[E]) / 2 : sT;
    const cN = C && N >= 0 ? (cT + C[N]) / 2 : cT, sN = Sn && N >= 0 ? (sT + Sn[N]) / 2 : sT;
    const cS = C && S >= 0 ? (cT + C[S]) / 2 : cT, sS = Sn && S >= 0 ? (sT + Sn[S]) / 2 : sT;
    const fs = X[s], fW = W >= 0 ? X[W] : null, fE = E >= 0 ? X[E] : null, fN = N >= 0 ? X[N] : null, fS = S >= 0 ? X[S] : null;
    for (let L = 0; L < LAYERS; L++) {
      const A = air[L], o = L * FLOW_L, q = L * FPL, d = q + DOWN0;
      let ux = A.ux, uy = A.uy, uxW = ux, uxE = ux, uyN = uy, uyS = uy;
      if (C) {
        ux = A.ux * cT - A.uy * sT; uy = A.ux * sT + A.uy * cT;
        uxW = A.ux * cW - A.uy * sW; uxE = A.ux * cE - A.uy * sE;
        uyN = A.ux * sN + A.uy * cN; uyS = A.ux * sS + A.uy * cS;
      }
      /* (each face carries the wind and the mean of the stirred air in the cells either side of it; none where a tile
         beside has none) */
      for (let j = 0; j < TILE; j++) {
        const row = j * TILE, at = q + j * (TILE + 1);
        let u = uxW + ((fW ? fW[o + (row + TILE - 1) * 2] : 0) + (fs ? fs[o + row * 2] : 0)) / 2;
        U[at] = u; K[at] = kOf(u, dt);
        for (let i = 0; i < TILE - 1; i++) {
          u = ux + ((fs ? fs[o + (row + i) * 2] : 0) + (fs ? fs[o + (row + i + 1) * 2] : 0)) / 2;
          U[at + i + 1] = u; K[at + i + 1] = kOf(u, dt);
        }
        u = uxE + ((fs ? fs[o + (row + TILE - 1) * 2] : 0) + (fE ? fE[o + row * 2] : 0)) / 2;
        U[at + TILE] = u; K[at + TILE] = kOf(u, dt);
      }
      for (let i = 0; i < TILE; i++) {
        let u = uyN + ((fN ? fN[o + ((TILE - 1) * TILE + i) * 2 + 1] : 0) + (fs ? fs[o + i * 2 + 1] : 0)) / 2;
        U[d + i] = u; K[d + i] = kOf(u, dt);
        for (let j = 0; j < TILE - 1; j++) {
          u = uy + ((fs ? fs[o + (j * TILE + i) * 2 + 1] : 0) + (fs ? fs[o + ((j + 1) * TILE + i) * 2 + 1] : 0)) / 2;
          U[d + (j + 1) * TILE + i] = u; K[d + (j + 1) * TILE + i] = kOf(u, dt);
        }
        u = uyS + ((fs ? fs[o + ((TILE - 1) * TILE + i) * 2 + 1] : 0) + (fS ? fS[o + i * 2 + 1] : 0)) / 2;
        U[d + TILE * TILE + i] = u; K[d + TILE * TILE + i] = kOf(u, dt);
      }
    }
    return ff;
  }

  /* (Lighter air 7.195) Each tile its own sweeps. A tile under a hovering rotor's hub needs as many sweeps a step as the
     fastest air in it and beside it asks (|u| dt per sweep under a cell's width); one a hundred metres out, where the
     outwash is a few metres a second, needs one. Until now every busy tile in the field was swept as often as the fastest
     cell anywhere needed: the hub set the work for the whole cloud. Now each busy tile has its `level`, the sweeps the air
     in it and in the four tiles beside it needs (so every face it reckons is slow enough for its own sweep), and a step
     is N micro-steps, N the most any tile needs; a tile of level k sweeps at k of them, spread through the step (the
     j-th at floor(j N / k)), each its step's k-th part.
     A face between two tiles of the same level is reckoned by both, from the same values at the same micro-step, as
     before. A face between a faster tile and a slower one belongs to the faster: it works it out at each of its own
     sweeps, gives it to its own cell, and hands it to the slower tile's cell beside (EDGE_GIVE, into ACC, added once the
     micro-step's sweeps are all done, so no tile's sweep sees another's half-finished); the slower tile leaves that face
     out of its own sweeps (EDGE_TAKE). So what one loses the other gains, face by face, as before. A cell never gives away
     more than it holds: every face it has is slow enough for its own level, which is never more than its faster
     neighbour's. Where every busy tile has the same level, the step is the one it always was. */
  const EDGE_TAKE = 1, EDGE_GIVE = 2;
  let EM                    = null;
  let ACC                      = null, TOUCHED                    = null;
  /* what each slot's edge cells are given: [slot][layer][west, east, north, south][16] */
  const ACC_L = 4 * TILE, ACC_S = LAYERS * ACC_L;
  const ACC_POOL = new WeakMap                    ();
  function give(n        , L        , edge        , k        , v        )       {
    ACC [n * ACC_S + L * ACC_L + edge * TILE + k] += v;
    TOUCHED [n] = 1;
  }
  /* (counts for the checks and the paper: tiles swept, stirred air worked out; (7.346) slabs swept at their rim alone) */
  const STATS = { steps: 0, tileSweeps: 0, flowTiles: 0, multi: 0, rimSweeps: 0 };
  /* `levels`: each tile its own sweeps (on); off, every busy tile as often as the fastest, as before 7.195 (for the checks
     to set the two side by side). (7.346) `rim`: a slab with nothing in it swept at its rim alone (on); off, swept whole,
     as before, for the checks to set the two side by side. */
  const MODEL = { levels: true, rim: true };
  /* (7.346) The two buffers ZC and ZN point into for a step, kept between steps (both grids step one after the other). */
  let ZA = new Uint8Array(0), ZB = new Uint8Array(0);
  function zeroSlabs(g      )       {
    const n = g.count * LAYERS;
    if (ZA.length < n) { ZA = new Uint8Array(n * 2); ZB = new Uint8Array(n * 2); }
    for (let s = 0; s < g.count; s++) {
      const l = g.live[s], o = s * LAYERS;
      ZA[o] = l & 1 ? 0 : 1; ZA[o + 1] = l & 2 ? 0 : 1; ZA[o + 2] = l & 4 ? 0 : 1;
    }
    ZC = ZA; ZN = ZB;
  }
  function sweepTileFlow(g      , s        , air            , dt        , layers        )       {
    const cur = g.cur, next = g.next, faces = g.faces, indoor = g.indoor, ff = FF [s] , U = ff.U, K = ff.K;
    const W = g.nb[s * 4], E = g.nb[s * 4 + 1], N = g.nb[s * 4 + 2], S = g.nb[s * 4 + 3];
    const eastIn = s * CELLS * 2, southIn = eastIn + CELLS;
    const em = EM, mW = em ? em[s * 4] : 0, mE = em ? em[s * 4 + 1] : 0, mN = em ? em[s * 4 + 2] : 0, mS = em ? em[s * 4 + 3] : 0;
    const wOK = W >= 0 && mW !== EDGE_TAKE, eOK = E >= 0 && mE !== EDGE_TAKE, nOK = N >= 0 && mN !== EDGE_TAKE, sOK = S >= 0 && mS !== EDGE_TAKE;
    const zc = em ? null : ZC, zn = em ? null : ZN;
    for (let L = 0; L < LAYERS; L++) {
      const A = air[L], q = L * FPL, d = q + DOWN0;
      const base = s * PER_TILE + L * CELLS;
      if (!(layers & (1 << L))) { next.fill(0, base, base + CELLS); if (zn) zn[s * LAYERS + L] = 1; continue; }
      const eastFaces = s * FACES_PER_TILE + L * CELLS, southFaces = s * FACES_PER_TILE + (LAYERS + L) * CELLS;
      /* (7.346) a slab with nothing in it: its rim alone, each edge face with its own stirred air (as sweepTile) */
      if (zc !== null && zc[s * LAYERS + L] === 1) {
        for (let j = 0; j < TILE; j++) {
          const row = j * TILE, wc = row + TILE - 1, fa = q + j * (TILE + 1);
          RW[j] = wOK ? faceFlux(cur[W * PER_TILE + L * CELLS + wc], cur[base + row], faces[W * FACES_PER_TILE + L * CELLS + wc], indoor[W * CELLS * 2 + wc], U[fa], K[fa], A.kIn, dt) : 0;
          RE[j] = eOK ? faceFlux(cur[base + wc], cur[E * PER_TILE + L * CELLS + row], faces[eastFaces + wc], indoor[eastIn + wc], U[fa + TILE], K[fa + TILE], A.kIn, dt) : 0;
        }
        for (let i = 0; i < TILE; i++) {
          const nc = (TILE - 1) * TILE + i, fd = d + TILE * TILE + i;
          RN[i] = nOK ? faceFlux(cur[N * PER_TILE + L * CELLS + nc], cur[base + i], faces[N * FACES_PER_TILE + (LAYERS + L) * CELLS + nc], indoor[N * CELLS * 2 + CELLS + nc], U[d + i], K[d + i], A.kIn, dt) : 0;
          RS[i] = sOK ? faceFlux(cur[base + nc], cur[S * PER_TILE + L * CELLS + i], faces[southFaces + nc], indoor[southIn + nc], U[fd], K[fd], A.kIn, dt) : 0;
        }
        zn [s * LAYERS + L] = rim(next, base) ? 0 : 1;
        STATS.rimSweeps++;
        continue;
      }
      if (zn) zn[s * LAYERS + L] = 0;
      for (let j = 0; j < TILE; j++) {
        const row = j * TILE, at = j * (TILE + 1), fa = q + at;
        if (wOK) {
          const wc = row + TILE - 1;
          across[at] = faceFlux(cur[W * PER_TILE + L * CELLS + wc], cur[base + row], faces[W * FACES_PER_TILE + L * CELLS + wc], indoor[W * CELLS * 2 + wc], U[fa], K[fa], A.kIn, dt);
          if (mW === EDGE_GIVE) give(W, L, 1, j, -across[at]);
        } else across[at] = 0;
        for (let i = 0; i < TILE - 1; i++) {
          const c = row + i;
          across[at + i + 1] = faceFlux(cur[base + c], cur[base + c + 1], faces[eastFaces + c], indoor[eastIn + c], U[fa + i + 1], K[fa + i + 1], A.kIn, dt);
        }
        const ec = row + TILE - 1;
        across[at + TILE] = eOK ? faceFlux(cur[base + ec], cur[E * PER_TILE + L * CELLS + row], faces[eastFaces + ec], indoor[eastIn + ec], U[fa + TILE], K[fa + TILE], A.kIn, dt) : 0;
        if (mE === EDGE_GIVE) give(E, L, 0, j, across[at + TILE]);
      }
      for (let i = 0; i < TILE; i++) {
        if (nOK) {
          const nc = (TILE - 1) * TILE + i;
          down[i] = faceFlux(cur[N * PER_TILE + L * CELLS + nc], cur[base + i], faces[N * FACES_PER_TILE + (LAYERS + L) * CELLS + nc], indoor[N * CELLS * 2 + CELLS + nc], U[d + i], K[d + i], A.kIn, dt);
          if (mN === EDGE_GIVE) give(N, L, 3, i, -down[i]);
        } else down[i] = 0;
        for (let j = 0; j < TILE - 1; j++) {
          const c = j * TILE + i, fd = d + (j + 1) * TILE + i;
          down[(j + 1) * TILE + i] = faceFlux(cur[base + c], cur[base + c + TILE], faces[southFaces + c], indoor[southIn + c], U[fd], K[fd], A.kIn, dt);
        }
        const sc = (TILE - 1) * TILE + i, fd = d + TILE * TILE + i;
        down[TILE * TILE + i] = sOK ? faceFlux(cur[base + sc], cur[S * PER_TILE + L * CELLS + i], faces[southFaces + sc], indoor[southIn + sc], U[fd], K[fd], A.kIn, dt) : 0;
        if (mS === EDGE_GIVE) give(S, L, 2, i, down[TILE * TILE + i]);
      }
      for (let j = 0; j < TILE; j++) {
        const row = j * TILE, at = j * (TILE + 1);
        for (let i = 0; i < TILE; i++) {
          const c = row + i;
          next[base + c] = cur[base + c] + across[at + i] - across[at + i + 1] + down[c] - down[c + TILE];
        }
      }
    }
    g.dirty[s] = 1;
    STATS.tileSweeps++;
  }

  /* One sweep of the whole grid. A tile with nothing in it and nothing beside it cannot change; it is skipped, once
     its `next` holds nothing old. */
  function sweep(g      , air            , dt        , busy            )       {
    const zn = ZN;
    for (let s = 0; s < g.count; s++) {
      if (g.tileOf[s] < 0) continue;
      if (busy[s] && FF && FF[s]) sweepTileFlow(g, s, air, dt, busy[s]);
      else if (busy[s]) sweepTile(g, s, air, dt, busy[s]);
      else {
        if (g.dirty[s]) { g.next.fill(0, s * PER_TILE, (s + 1) * PER_TILE); g.dirty[s] = 0; }
        /* (7.346) a tile not swept holds nothing in either buffer */
        if (zn) { const o = s * LAYERS; zn[o] = 1; zn[o + 1] = 1; zn[o + 2] = 1; }
      }
    }
    const t = g.cur;
    g.cur = g.next;
    g.next = t;
    /* (7.346) what this sweep wrote is what the next one reads */
    if (zn) { ZN = ZC; ZC = zn; }
  }

  /* (Lighter air 7.195) A step of the grid with each busy tile at its own level (above): N micro-steps; at each, every
     tile due a sweep works its faces from the values as they stand (its own new values into `next`, what it hands a
     slower neighbour into ACC); then the swept tiles take their new values and the slower ones what was handed them.
     `airOf(k)` is the layers' air for a sweep of dt / k. */
  function sweepLevels(g      , busy            , level            , N        , dt        , airOf                           )       {
    const count = g.count;
    /* each edge's face: whose it is */
    const em = new Uint8Array(count * 4);
    for (let s = 0; s < count; s++) {
      if (!busy[s] || g.tileOf[s] < 0) continue;
      for (let k = 0; k < 4; k++) {
        const n = g.nb[s * 4 + k];
        if (n < 0 || !busy[n]) continue;
        if (level[n] > level[s]) em[s * 4 + k] = EDGE_TAKE;
        else if (level[n] < level[s]) em[s * 4 + k] = EDGE_GIVE;
      }
    }
    /* which micro-steps each level sweeps at */
    const at                                = [];
    for (let s = 0; s < count; s++) {
      const k = level[s];
      if (!busy[s] || g.tileOf[s] < 0 || at[k]) continue;
      const a = new Uint8Array(N);
      for (let j = 0; j < k; j++) a[Math.floor(j * N / k)] = 1;
      at[k] = a;
    }
    let acc = ACC_POOL.get(g);
    if (!acc || acc.length < count * ACC_S) { acc = new Float64Array(Math.max(count, 8) * 2 * ACC_S); ACC_POOL.set(g, acc); }
    const touched = new Uint8Array(count), cur = g.cur, next = g.next;
    EM = em; ACC = acc; TOUCHED = touched;
    try {
      for (let i = 0; i < N; i++) {
        for (let s = 0; s < count; s++) {
          if (!busy[s] || g.tileOf[s] < 0 || !at[level[s]] [i]) continue;
          const k = level[s];
          if (FF && FF[s]) sweepTileFlow(g, s, airOf(k), dt / k, busy[s]);
          else sweepTile(g, s, airOf(k), dt / k, busy[s]);
        }
        for (let s = 0; s < count; s++) {
          if (!busy[s] || g.tileOf[s] < 0 || !at[level[s]] [i]) continue;
          cur.set(next.subarray(s * PER_TILE, (s + 1) * PER_TILE), s * PER_TILE);
        }
        for (let s = 0; s < count; s++) {
          if (!touched[s]) continue;
          touched[s] = 0;
          const a0 = s * ACC_S;
          for (let L = 0; L < LAYERS; L++) {
            const b = s * PER_TILE + L * CELLS, o = a0 + L * ACC_L;
            for (let j = 0; j < TILE; j++) {
              /* west edge (0, j), east edge (15, j), north edge (j, 0), south edge (j, 15) */
              cur[b + j * TILE] += acc[o + j]; acc[o + j] = 0;
              cur[b + j * TILE + TILE - 1] += acc[o + TILE + j]; acc[o + TILE + j] = 0;
              cur[b + j] += acc[o + 2 * TILE + j]; acc[o + 2 * TILE + j] = 0;
              cur[b + (TILE - 1) * TILE + j] += acc[o + 3 * TILE + j]; acc[o + 3 * TILE + j] = 0;
            }
          }
        }
      }
    } finally { EM = null; ACC = null; TOUCHED = null; }
    STATS.multi++;
  }

  /* ---- the vertical step: layers, the sky, and falling grit ------------------------------------------------------- */

  /* Dust falls at 0.25 m/s (Stokes' law for grit of about 70 micrometres, EST) from each layer into the one below,
     and out of the lowest onto the ground. */
  const SETTLE = 0.25;

  /* (Only what changed 7.346) The column step also does what tidy did after it, cell by cell as it writes each one: a value
     too thin to see (below FLOOR once it is stored as a float) is nothing, a cell off the map's edge is emptied, and the
     layers left with anything in them are returned. The same values as a pass of its own over every kept cell made
     after, but for the sign of a nothing; and a tile that was not swept holds nothing (its own smoke and its neighbours'
     were nothing at the step's start), so tidy need not read it at all. */
  function columnTile(g      , s        , C           , dt        )         {
    const v = g.cur, b0 = s * PER_TILE, b1 = b0 + CELLS, b2 = b1 + CELLS;
    const H0 = LAYER_H[0], H1 = LAYER_H[1], H2 = LAYER_H[2];
    const off = g.edge[s] === 1 ? g.outside : null, o = s * CELLS;
    let live = 0;
    for (let c = 0; c < CELLS; c++) {
      let c0 = v[b0 + c], c1 = v[b1 + c], c2 = v[b2 + c];
      if (c0 === 0 && c1 === 0 && c2 === 0) continue;
      if (g.roofed[s * CELLS + c]) {
        const m01 = C.k01In * (c1 - c0) * dt;
        c0 += m01 / H0;
        c1 -= m01 / H1;
      } else {
        const m01 = C.k01 * (c1 - c0) * dt, m12 = C.k12 * (c2 - c1) * dt;
        c0 += m01 / H0;
        c1 += (m12 - m01) / H1;
        c2 -= m12 / H2;
        c2 -= c2 * C.vent * dt;
      }
      if (g.settles) {
        const f2 = SETTLE * c2 * dt, f1 = SETTLE * c1 * dt, f0 = SETTLE * c0 * dt; // per square metre, out of each layer's floor
        c2 -= f2 / H2;
        c1 += (f2 - f1) / H1;
        c0 += f1 / H0 - f0 / H0;
      }
      if (off !== null && off[o + c]) { v[b0 + c] = 0; v[b1 + c] = 0; v[b2 + c] = 0; continue; }
      if (Math.fround(c0) < FLOOR) v[b0 + c] = 0; else { v[b0 + c] = c0; live |= 1; }
      if (Math.fround(c1) < FLOOR) v[b1 + c] = 0; else { v[b1 + c] = c1; live |= 2; }
      if (Math.fround(c2) < FLOOR) v[b2 + c] = 0; else { v[b2 + c] = c2; live |= 4; }
    }
    return live;
  }

  /* After the step: each tile learns whether it has anything in it (the column step has said, above), and tiles empty
     long enough, with no neighbour that has anything, are handed back. `layers`: what each swept tile has left, by
     slot; a tile not swept has nothing. */
  function tidy(F            , g      , dt        , busy            , layers            )       {
    let live = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let s = 0; s < g.count; s++) {
      const tile = g.tileOf[s];
      if (tile < 0) continue;
      const any = busy[s] ? layers[s] : 0;
      g.live[s] = any;
      if (any) {
        g.emptyFor[s] = 0;
        live++;
        const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
        x0 = Math.min(x0, tx); x1 = Math.max(x1, tx + 1); y0 = Math.min(y0, ty); y1 = Math.max(y1, ty + 1);
      } else g.emptyFor[s] += dt;
    }
    for (let s = 0; s < g.count; s++) {
      if (g.tileOf[s] < 0 || g.live[s] || g.emptyFor[s] < FREE_AFTER) continue;
      let near = false;
      for (let k = 0; k < 4; k++) { const n = g.nb[s * 4 + k]; if (n >= 0 && g.live[n]) near = true; }
      if (!near) freeTile(g, s);
    }
    g.liveCount = live;
    g.box.x0 = F.origin + x0 * TILE; g.box.x1 = F.origin + x1 * TILE;
    g.box.y0 = F.origin + y0 * TILE; g.box.y1 = F.origin + y1 * TILE;
  }

  function stepGrid(F            , g      , dt        )       {
    if (!g.count) return;
    makeRoom(F, g);
    linkNeighbours(F, g);
    /* Which layers of which tiles a sweep must work: those with smoke, and those beside them. */
    const busy = new Uint8Array(g.count);
    for (let s = 0; s < g.count; s++) {
      if (g.tileOf[s] < 0) continue;
      let layers = g.live[s];
      for (let k = 0; k < 4; k++) { const n = g.nb[s * 4 + k]; if (n >= 0) layers |= g.live[n]; }
      busy[s] = layers;
    }
    /* (Living ground) in gusts: each tile's turn and stretch of the wind, at its middle, for this step; the sweeps enough
       for the strongest gust there could be */
    const gust = F.air.gust;
    if (gust) {
      const gc = new Float64Array(g.count), gs = new Float64Array(g.count);
      for (let s = 0; s < g.count; s++) {
        const tile = g.tileOf[s];
        if (tile < 0) { gc[s] = 1; continue; }
        const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
        const v = gust(F.origin + (tx + 0.5) * TILE, F.origin + (ty + 0.5) * TILE);
        gc[s] = v[0]; gs[s] = v[1];
      }
      GC = gc; GS = gs; GUST_K = spreading(F.air);
    }
    const gm = gust ? Math.max(1, F.air.gustMax || 1) : 1;
    let n = sweepsFor(gm > 1 ? { wx: F.air.wx * gm, wy: F.air.wy * gm, z0: F.air.z0, night: F.air.night } : F.air, dt);
    /* (Downwash) the stirred air in each busy tile a disc of it reaches, at each cell's middle and layer; the sweeps enough
       that no face carries more than a cell gives in one. (7.195) Each busy tile's sweeps by the air in it and beside it
       (its level), its stirred air the field's (shared with the other grid, kept while the flowKey stands). */
    const flows = F.air.flows;
    let stirred                    = null, level                    = null, N = n;
    if (flows && flows.length && (F.air.flowTile || F.air.flow)) {
      const FC = flowCacheOf(F);
      const X                             = new Array(g.count).fill(null), most = new Float64Array(g.count);
      let anyMost = 0;
      stirred = new Uint8Array(g.count);
      for (let s = 0; s < g.count; s++) {
        const tile = g.tileOf[s];
        if (tile < 0 || !busy[s]) continue;
        const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX, x0 = F.origin + tx * TILE, y0 = F.origin + ty * TILE;
        let reached = false;
        for (const d of flows) {
          const ex = Math.max(x0 - d.x, 0, d.x - x0 - TILE), ey = Math.max(y0 - d.y, 0, d.y - y0 - TILE);
          if (ex * ex + ey * ey < d.r * d.r) { reached = true; break; }
        }
        if (!reached) continue;
        const e = tileFlow(F, FC, tile, F.air);
        X[s] = e.a; stirred[s] = 1; most[s] = e.most;
        if (e.most > anyMost) anyMost = e.most;
      }
      if (anyMost > 0) {
        const N1 = new Uint8Array(g.count);
        for (let s = 0; s < g.count; s++) {
          if (!stirred[s]) continue;
          N1[s] = 1;
          for (let k = 0; k < 4; k++) { const m = g.nb[s * 4 + k]; if (m >= 0) N1[m] = 1; }
        }
        FX = X; FN = N1; GUST_K = spreading(F.air);
        const base = Math.abs(F.air.wx * gm) + Math.abs(F.air.wy * gm), K4 = 4 * spreading(F.air);
        /* each busy tile's level: the sweeps the fastest stirred air in it or in a busy tile beside it needs, and never
           fewer than the wind's own */
        level = new Uint8Array(g.count);
        for (let s = 0; s < g.count; s++) {
          if (!busy[s] || g.tileOf[s] < 0) continue;
          let m = most[s];
          for (let k = 0; k < 4; k++) { const q = g.nb[s * 4 + k]; if (q >= 0 && busy[q] && most[q] > m) m = most[q]; }
          const need = m > 0 ? Math.min(16, Math.ceil((m + base + K4) * dt / 0.9)) : 0;
          const L = need > n ? need : n;
          level[s] = L;
          if (L > N) N = L;
        }
      } else stirred = null;
    }
    /* (every busy tile at one level: the plain step, as it always was) */
    let even = true;
    if (level && MODEL.levels) for (let s = 0; s < g.count; s++) if (busy[s] && g.tileOf[s] >= 0 && level[s] !== N) { even = false; break; }
    STATS.steps++;
    try {
      if (even) {
        const sub = dt / N, air = layerAir(F.air, sub);
        /* (each stirred tile's faces for this step's sweeps, worked out once) */
        if (FN) {
          const ff                                                     = new Array(g.count).fill(null);
          for (let s = 0; s < g.count; s++) if (FN[s] && busy[s] && g.tileOf[s] >= 0) ff[s] = faceFlowOf(g, s, air, sub);
          FF = ff;
        }
        if (MODEL.rim) zeroSlabs(g);
        for (let k = 0; k < N; k++) sweep(g, air, sub, busy);
      } else {
        const airs                                = [];
        const airOf = (k        )             => airs[k] || (airs[k] = layerAir(F.air, dt / k));
        const ff                                                     = new Array(g.count).fill(null);
        for (let s = 0; s < g.count; s++) if (FN [s] && busy[s] && g.tileOf[s] >= 0) ff[s] = faceFlowOf(g, s, airOf(level [s]), dt / level [s]);
        FF = ff;
        sweepLevels(g, busy, level , N, dt, airOf);
      }
    } finally { GC = null; GS = null; FX = null; FN = null; FF = null; ZC = null; ZN = null; }
    const C = columnAir(F.air), us = stirred ? frictionVelocity(F.air) : 0;
    const left = new Uint8Array(g.count);
    for (let s = 0; s < g.count; s++) {
      if (!busy[s] || g.tileOf[s] < 0) continue;
      /* (a column the stirred air runs through is stirred by it, where it stirs harder than the wind) */
      if (stirred && stirred[s] && F.air.stir) {
        const tile = g.tileOf[s], tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
        const w = F.air.stir(F.origin + (tx + 0.5) * TILE, F.origin + (ty + 0.5) * TILE);
        if (w > us) { left[s] = columnTile(g, s, columnAirAt(w), dt); continue; }
      }
      left[s] = columnTile(g, s, C, dt);
    }
    tidy(F, g, dt, busy, left);
  }

  /* The field's step: dt seconds of the air given. */
  function step(F            , dt        , air     )       {
    F.air = air;
    F.time += dt;
    /* (Through the gaps 7.290) the billows ride the upper slabs' wind, as the drawing had them ride it */
    const B = root.CinderSmokeBillows;
    if (B) { const w1 = layerWind(air, 1), w2 = layerWind(air, 2); B.advance(F.billow, (w1.x + w2.x) / 2, (w1.y + w2.y) / 2, dt); }
    /* (7.195) the stirred air the two grids share: new when the air's key has moved on, or every step without one */
    const stirs = !!(air.flows && air.flows.length && (air.flowTile || air.flow));
    const FC = stirs || FLOWS.has(F) ? flowCacheOf(F) : null;
    if (FC && stirs && (air.flowKey == null || air.flowKey !== FC.key)) { FC.ver++; FC.key = air.flowKey == null ? null : air.flowKey; }
    stepGrid(F, F.smoke, dt);
    stepGrid(F, F.dust, dt);
    if (FC && FC.tiles.size) for (const [t, e] of FC.tiles) if (F.time - e.used > 2) FC.tiles.delete(t);
  }

  /* ---- putting smoke in ------------------------------------------------------------------------------------------ */

  /* `amount` square metres of extinction (sigma times volume) into one layer, spread over the 3 x 3 cells round
     (x, y): the canister's own jet (EST). Under a roof the top layer is the ceiling: no face lets smoke along it and
     nothing vents it, so what a jet beside a wall would put up there stays in the room, in L1. (Put into L2, it hung
     under the ceiling for ever and its tile was never handed back.) */
  function inject(F            , x        , y        , layer        , amount        , dust          )       {
    if (!(amount > 0)) return;
    const g = dust ? F.dust : F.smoke;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        const cx = x + di, cy = y + dj;
        const s = ensureTile(F, g, tileAt(F, cx, cy));
        if (s < 0) continue;
        const i = Math.floor(cx - F.origin) % TILE, j = Math.floor(cy - F.origin) % TILE;
        const L = layer === 2 && g.roofed[s * CELLS + j * TILE + i] === 1 ? 1 : layer;
        g.cur[s * PER_TILE + L * CELLS + j * TILE + i] += amount / (9 * LAYER_H[L]);
        g.live[s] |= 1 << L;
        g.emptyFor[s] = 0;
        widenBox(F, g, s);
      }
    }
  }

  /* (Lighter air 7.195) `amount` square metres of extinction put evenly over a square of ground, size x size cells from
     (x0, y0) (whole metres): what a square of ground gives up all over itself, as a rotor's wash lifts dust from it. Until
     now such a square was put in as four points, each spread over the 3 x 3 cells round it (a canister's jet), 24 puts of
     nine cells for each square and each layer of each grid; the same mass now goes where the ground gave it, once. Under a
     roof the top layer is the ceiling's, as inject has it. */
  function injectSquare(F            , x0        , y0        , size        , layer        , amount        , dust          )       {
    if (!(amount > 0)) return;
    const g = dust ? F.dust : F.smoke, n = Math.max(1, Math.round(size)), per = amount / (n * n);
    let last = -1;
    for (let dj = 0; dj < n; dj++) {
      for (let di = 0; di < n; di++) {
        const cx = x0 + di + 0.5, cy = y0 + dj + 0.5;
        const s = ensureTile(F, g, tileAt(F, cx, cy));
        if (s < 0) continue;
        const i = Math.floor(cx - F.origin) % TILE, j = Math.floor(cy - F.origin) % TILE;
        const L = layer === 2 && g.roofed[s * CELLS + j * TILE + i] === 1 ? 1 : layer;
        g.cur[s * PER_TILE + L * CELLS + j * TILE + i] += per / LAYER_H[L];
        g.live[s] |= 1 << L;
        g.emptyFor[s] = 0;
        if (s !== last) { widenBox(F, g, s); last = s; }
      }
    }
  }

  /* (The mayfly 7.348) One cell's three layers at once: a0, a1 and a2 square metres of extinction into the cell that holds
     (x, y); under a roof the top layer's goes to the one below. What injectSquare puts in a square a metre a side, a layer
     at a time, in one visit to its tile (a jet a hand across lifts dust from some fifty cells ten times a second, and
     three visits to each for the smoke and three for the grit were more than half of its work). */
  function injectCell(F            , x        , y        , a0        , a1        , a2        , dust          )       {
    const g = dust ? F.dust : F.smoke;
    const s = ensureTile(F, g, tileAt(F, x, y));
    if (s < 0) return;
    const c = (Math.floor(y - F.origin) % TILE) * TILE + Math.floor(x - F.origin) % TILE, b = s * PER_TILE + c;
    if (a2 > 0 && g.roofed[s * CELLS + c] === 1) { a1 += a2; a2 = 0; }
    let live = 0;
    if (a0 > 0) { g.cur[b] += a0 / LAYER_H[0]; live |= 1; }
    if (a1 > 0) { g.cur[b + CELLS] += a1 / LAYER_H[1]; live |= 2; }
    if (a2 > 0) { g.cur[b + 2 * CELLS] += a2 / LAYER_H[2]; live |= 4; }
    if (!live) return;
    g.live[s] |= live;
    g.emptyFor[s] = 0;
    widenBox(F, g, s);
  }

  /* (Plume 7.280) A footprint at once: a0, a1 and a2 square metres of extinction, one for each layer, over the cells round
     (x, y) by the weights w, a square 2m + 1 cells a side (w[(b + m) * (2m + 1) + a + m] for the cell a, b whole metres
     from x, y), which sum to one. The cells and the amounts are those that inject puts a point at a time. A source with a
     footprint (a shell's soot, its skirt's rings, its fines, each up to 8 m across) was laid as one inject for each of its
     cells and each layer, every one spread over the 3 x 3 cells round it: some fifteen thousand writes, and as many boxes
     widened, for each source every tenth of a second it burnt, and a shell lays thirty and more of them. In the step a
     salvo landed in that was a fifth of a second's work. Each cell is now reached once, each tile once as the rows cross
     it. Under a roof the top layer's share goes to the one below, cell by cell, as inject has it. */
  function injectWeights(F            , x        , y        , m        , w                   , a0        , a1        , a2        , dust          )       {
    if (!(a0 > 0 || a1 > 0 || a2 > 0)) return;
    const g = dust ? F.dust : F.smoke, side = 2 * m + 1, A0 = a0 > 0 ? a0 : 0, A1 = a1 > 0 ? a1 : 0, A2 = a2 > 0 ? a2 : 0;
    let lastTile = -2, s = -1;
    for (let b = -m; b <= m; b++) {
      for (let a = -m; a <= m; a++) {
        const k = w[(b + m) * side + a + m];
        if (!(k > 0)) continue;
        const cx = x + a, cy = y + b, tile = tileAt(F, cx, cy);
        if (tile !== lastTile) { lastTile = tile; s = ensureTile(F, g, tile); if (s >= 0) { g.emptyFor[s] = 0; widenBox(F, g, s); } }
        if (s < 0) continue;
        const c = (Math.floor(cy - F.origin) % TILE) * TILE + Math.floor(cx - F.origin) % TILE, o = s * PER_TILE + c;
        if (A0 > 0) { g.cur[o] += A0 * k / LAYER_H[0]; g.live[s] |= 1; }
        if (A1 > 0) { g.cur[o + CELLS] += A1 * k / LAYER_H[1]; g.live[s] |= 2; }
        if (A2 > 0) {
          if (g.roofed[s * CELLS + c] === 1) { g.cur[o + CELLS] += A2 * k / LAYER_H[1]; g.live[s] |= 2; }
          else { g.cur[o + 2 * CELLS] += A2 * k / LAYER_H[2]; g.live[s] |= 4; }
        }
      }
    }
  }

  function widenBox(F            , g      , s        )       {
    const tile = g.tileOf[s], tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
    const x0 = F.origin + tx * TILE, y0 = F.origin + ty * TILE;
    if (!g.liveCount) { g.box.x0 = x0; g.box.y0 = y0; g.box.x1 = x0 + TILE; g.box.y1 = y0 + TILE; g.liveCount = 1; return; }
    g.box.x0 = Math.min(g.box.x0, x0); g.box.y0 = Math.min(g.box.y0, y0);
    g.box.x1 = Math.max(g.box.x1, x0 + TILE); g.box.y1 = Math.max(g.box.y1, y0 + TILE);
  }

  /* (Already fought) A tile laid as it was written down where the battle was fought (fought.ts), not stepped here: where its
     cells' values begin in the field's own list (`cur`, layer by layer), for whoever lays it to write, and then which of its
     layers have anything in them; one with nothing left in it is handed back. Its ground and its walls are this field's own, so
     everything that asks of the smoke, and a battle taken up again from here, has them. After the last of them `settle`: what is
     live, the box round it, and the field's time, by which every reader knows that it has changed. */
  function cellsOf(F            , tile        , dust          )         { const s = ensureTile(F, dust ? F.dust : F.smoke, tile); return s < 0 ? -1 : s * PER_TILE; }
  function laidCells(F            , tile        , live        , dust          )       {
    const g = dust ? F.dust : F.smoke, s = g.dir[tile]; if (s === undefined || s < 0) return;
    if (!live) { freeTile(g, s); return; } g.live[s] = live; g.emptyFor[s] = 0;
  }
  function settle(F            , time        )       {
    for (const g of [F.smoke, F.dust]) { g.liveCount = 0; let n = 0; for (let s = 0; s < g.count; s++) if (g.tileOf[s] >= 0 && g.live[s]) { widenBox(F, g, s); n++; } g.liveCount = n; }
    F.time = time;
  }

  /* Whether a cell is under a roof, for an emitter deciding where its hot smoke can go. */
  function roofedAt(F            , x        , y        )          {
    const g = F.smoke, s = g.dir[tileAt(F, x, y)];
    if (s === undefined || s < 0) return F.geometry.roofedAt(x, y);
    const i = Math.floor(x - F.origin) % TILE, j = Math.floor(y - F.origin) % TILE;
    return g.roofed[s * CELLS + j * TILE + i] === 1;
  }

  /* ---- reading it: a line's optical depth ------------------------------------------------------------------------- */

  /* (Through the gaps 7.290) The longest step of a line through the smoke (m), and the thinnest column whose billows
     it walks (1/m): see depth. */
  const LINE = { step: 1, thin: 0.01 };

  /* What a line's walk keeps between the field's steps: each tile's billow strengths, worked out once each time the
     field steps (as the drawing's light pass works them out each time it is sent the field), and the ground of tiles no
     grid keeps (as the drawing sends them, once). Kept by tile number, and a tile's buffer kept from step to step with
     the step it was worked out for: a walk asks for them at every sample, so nothing is looked up by key or made anew.
     The last field asked for is held, so a battle's walks find theirs at once. */
                                                                                                                                                 
  const LINES = new WeakMap                       ();
  let LAST_F                    = null, LAST_C                   = null;
  function lineCacheOf(F            )            {
    let c                       ;
    if (F === LAST_F && LAST_C) c = LAST_C;
    else {
      c = LINES.get(F);
      if (!c) { const n = F.tilesX * F.tilesY; c = { time: -1, stamp: 0, sStamp: new Int32Array(n), sBuf: new Array(n), gBuf: new Array(n) }; LINES.set(F, c); }
      LAST_F = F; LAST_C = c;
    }
    if (c.time !== F.time) { c.time = F.time; c.stamp++; }
    return c;
  }

  /* The ground of a tile no grid keeps, as the drawing sends it (smoke-look.ts groundOf): the field's own ground at the
     middle of each cell. */
  function groundTile(F            , tile        )               {
    const lc = lineCacheOf(F);
    let g = lc.gBuf[tile];
    if (g) return g;
    g = lc.gBuf[tile] = new Float32Array(CELLS);
    const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX, ox = F.origin + tx * TILE, oy = F.origin + ty * TILE;
    for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) g[j * TILE + i] = F.geometry.groundAt(ox + i + 0.5, oy + j + 0.5);
    return g;
  }

  /* One cell as the card holds it (smoke-look.ts packTile): its three slabs' sigma, smoke and dust together, and its
     ground; cell (i, j) counted from the field's corner. Into CELL. */
  const CELL = new Float64Array(4);
  function cellAt(F            , i        , j        , ground         )       {
    const tile = (j >> 4) * F.tilesX + (i >> 4), c = (j & 15) * TILE + (i & 15);
    const S = F.smoke, G = F.dust, ss = S.dir[tile], ds = G.dir[tile];
    let a = 0, b = 0, e = 0, g = 0;
    if (ss >= 0) { const o = ss * PER_TILE + c; a = S.cur[o]; b = S.cur[o + CELLS]; e = S.cur[o + 2 * CELLS]; g = S.ground[ss * CELLS + c]; }
    if (ds >= 0) { const o = ds * PER_TILE + c; a += G.cur[o]; b += G.cur[o + CELLS]; e += G.cur[o + 2 * CELLS]; if (ss < 0) g = G.ground[ds * CELLS + c]; }
    else if (ss < 0 && ground) g = groundTile(F, tile)[c];
    CELL[0] = a; CELL[1] = b; CELL[2] = e; CELL[3] = g;
  }

  /* The billows' strength in each cell of a tile, as the drawing's light pass works it out (smoke-look.ts LIGHT_FS): the
     larger of how young the cell's smoke is (its thickest slab) and how sharp its edge (its column's slope over two
     metres either way, over the column), the field's picture clamped at its edge as the card clamps it. */
  const COLS = new Float64Array(400), THICK = new Float64Array(CELLS);
  function strengthTile(F            , tile        )               {
    const lc = lineCacheOf(F);
    let a = lc.sBuf[tile];
    if (a && lc.sStamp[tile] === lc.stamp) return a;
    if (!a) a = lc.sBuf[tile] = new Float32Array(CELLS);
    lc.sStamp[tile] = lc.stamp;
    const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX, i0 = tx * TILE - 2, j0 = ty * TILE - 2, W = F.tilesX * TILE - 1, H = F.tilesY * TILE - 1;
    for (let jj = 0; jj < 20; jj++) for (let ii = 0; ii < 20; ii++) {
      cellAt(F, Math.min(W, Math.max(0, i0 + ii)), Math.min(H, Math.max(0, j0 + jj)), false);
      COLS[jj * 20 + ii] = CELL[0] * 0.8 + CELL[1] * 1.4 + CELL[2] * 5.8;
      if (ii >= 2 && ii < 18 && jj >= 2 && jj < 18) THICK[(jj - 2) * TILE + ii - 2] = Math.max(CELL[0], CELL[1], CELL[2]);
    }
    const B = root.CinderSmokeBillows;
    for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) {
      const o = (j + 2) * 20 + i + 2, gx = COLS[o + 2] - COLS[o - 2], gy = COLS[o + 40] - COLS[o - 40];
      a[j * TILE + i] = B.strength(THICK[j * TILE + i], 0, 0, Math.sqrt(gx * gx + gy * gy) * 0.25 / Math.max(COLS[o], 1e-4));
    }
    return a;
  }

  /* The field at (x, y) as the card's own filter reads its picture: between the middles of the four cells round the
     point, smoke and dust together, with their ground and their billows' strength. Into AT: s0, s1, s2, ground, s.
     Fifteen times in sixteen the four cells are in one tile, read straight from its slots; otherwise each on its own. */
  const AT = new Float64Array(5);
  function readAt(F            , x        , y        )       {
    const W = F.tilesX * TILE - 1, H = F.tilesY * TILE - 1;
    const u = x - F.origin - 0.5, v = y - F.origin - 0.5, iu = Math.floor(u), jv = Math.floor(v), fx = u - iu, fy = v - jv;
    if (iu >= 0 && jv >= 0 && iu < W && jv < H && (iu & 15) !== 15 && (jv & 15) !== 15) {
      const tile = (jv >> 4) * F.tilesX + (iu >> 4), c = (jv & 15) * TILE + (iu & 15);
      const S = F.smoke, G = F.dust, ss = S.dir[tile], ds = G.dir[tile];
      if (ss < 0 && ds < 0) { AT[0] = AT[1] = AT[2] = AT[3] = AT[4] = 0; return; }
      const w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
      let a = 0, b = 0, e = 0, g = 0;
      if (ss >= 0) {
        const v0 = S.cur, o = ss * PER_TILE + c, p = o + CELLS, q = p + CELLS, gr = S.ground, og = ss * CELLS + c;
        a = w0 * v0[o] + w1 * v0[o + 1] + w2 * v0[o + 16] + w3 * v0[o + 17];
        b = w0 * v0[p] + w1 * v0[p + 1] + w2 * v0[p + 16] + w3 * v0[p + 17];
        e = w0 * v0[q] + w1 * v0[q + 1] + w2 * v0[q + 16] + w3 * v0[q + 17];
        g = w0 * gr[og] + w1 * gr[og + 1] + w2 * gr[og + 16] + w3 * gr[og + 17];
      }
      if (ds >= 0) {
        const v0 = G.cur, o = ds * PER_TILE + c, p = o + CELLS, q = p + CELLS;
        a += w0 * v0[o] + w1 * v0[o + 1] + w2 * v0[o + 16] + w3 * v0[o + 17];
        b += w0 * v0[p] + w1 * v0[p + 1] + w2 * v0[p + 16] + w3 * v0[p + 17];
        e += w0 * v0[q] + w1 * v0[q + 1] + w2 * v0[q + 16] + w3 * v0[q + 17];
        if (ss < 0) { const gr = G.ground, og = ds * CELLS + c; g = w0 * gr[og] + w1 * gr[og + 1] + w2 * gr[og + 16] + w3 * gr[og + 17]; }
      }
      const st = strengthTile(F, tile);
      AT[0] = a; AT[1] = b; AT[2] = e; AT[3] = g; AT[4] = w0 * st[c] + w1 * st[c + 1] + w2 * st[c + 16] + w3 * st[c + 17];
      return;
    }
    const i0 = Math.min(W, Math.max(0, iu)), i1 = Math.min(W, Math.max(0, iu + 1)), j0 = Math.min(H, Math.max(0, jv)), j1 = Math.min(H, Math.max(0, jv + 1));
    AT[0] = AT[1] = AT[2] = AT[3] = AT[4] = 0;
    corner(F, i0, j0, (1 - fx) * (1 - fy)); corner(F, i1, j0, fx * (1 - fy));
    corner(F, i0, j1, (1 - fx) * fy); corner(F, i1, j1, fx * fy);
  }
  function corner(F            , i        , j        , w        )       {
    cellAt(F, i, j, true);
    AT[0] += w * CELL[0]; AT[1] += w * CELL[1]; AT[2] += w * CELL[2]; AT[3] += w * CELL[3];
    AT[4] += w * strengthTile(F, (j >> 4) * F.tilesX + (i >> 4))[(j & 15) * TILE + (i & 15)];
  }

  /* Whether a tile or one of the eight round it holds smoke: the field is read between cells' middles, so a tile's
     smoke reaches half a metre into the next. */
  function nearSmoke(F            , tx        , ty        )          {
    const S = F.smoke, G = F.dust;
    for (let j = Math.max(0, ty - 1); j <= Math.min(F.tilesY - 1, ty + 1); j++) {
      for (let i = Math.max(0, tx - 1); i <= Math.min(F.tilesX - 1, tx + 1); i++) {
        const t = j * F.tilesX + i, s = S.dir[t], d = G.dir[t];
        if ((s >= 0 && S.live[s]) || (d >= 0 && G.live[d])) return true;
      }
    }
    return false;
  }

  /* (Through the gaps 7.290) The optical depth of the straight line from a to b (world metres, z absolute): the smoke
     it meets, added up along it. That is the field's mean torn into its billows (smoke-billows.ts dense), exactly the
     smoke the drawing shows, so a man sees through a gap the player sees him through, and not through a lump.
     The line is cut to the smoke's box and walked over the tiles (Amanatides and Woo's grid walk); along each run of
     tiles that hold smoke or touch one that does, in even steps of at most LINE.step, each read at its middle over the
     heights it runs between (the column's profile had exactly over them, as the drawing's walk has it). A step in a
     column with no smoke, or all of it over the column's top even with the top lifted, is passed without the noise.
     A step through a column nowhere thicker than LINE.thin (a hundredth per metre: a metre of it takes a hundredth of
     the light) meets its mean, which is what its billows average: in a screen's battle such steps are three in ten of
     all the walks take and three in a thousand of the depth they find, and the billows would move that by less than
     the walk's own error.
     Past an optical depth of 20 (two billionths of the light) the line stops counting: every reader is long done. A
     reader that asks only whether a line is past some depth gives it as `stop`, and the walk ends there: whatever lies
     beyond cannot change its answer.
     If `hit` is given it is told where the line met the thickest smoke.
     It was walked cell by cell through the even mean, each slab a flat layer: a man saw no further along a gap
     between two billows than through the middle of one, and he and the player looked through different smoke. */
  function depth(F            , ax        , ay        , az        , bx        , by        , bz        , hit           , stop = 20)         {
    if (hit) { hit.peak = 0; hit.x = ax; hit.y = ay; }
    const S = F.smoke, G = F.dust;
    if (!S.liveCount && !G.liveCount) return 0;
    /* the smoke's box, and a metre round it */
    const bs = S.box, bd = G.box;
    const x0 = Math.min(S.liveCount ? bs.x0 : Infinity, G.liveCount ? bd.x0 : Infinity) - 1;
    const y0 = Math.min(S.liveCount ? bs.y0 : Infinity, G.liveCount ? bd.y0 : Infinity) - 1;
    const x1 = Math.max(S.liveCount ? bs.x1 : -Infinity, G.liveCount ? bd.x1 : -Infinity) + 1;
    const y1 = Math.max(S.liveCount ? bs.y1 : -Infinity, G.liveCount ? bd.y1 : -Infinity) + 1;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (length === 0) return 0;
    let t0 = 0, t1 = 1;
    if (dx !== 0) { const ta = (x0 - ax) / dx, tb = (x1 - ax) / dx; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb)); }
    else if (ax < x0 || ax > x1) return 0;
    if (dy !== 0) { const ta = (y0 - ay) / dy, tb = (y1 - ay) / dy; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb)); }
    else if (ay < y0 || ay > y1) return 0;
    if (!(t1 > t0)) return 0;
    const nz = root.CinderSmokeBillows.noise();
    /* the tile walk, in tile units, from where the line comes into the box */
    const X0 = (ax - F.origin) / TILE, Y0 = (ay - F.origin) / TILE, DX = dx / TILE, DY = dy / TILE;
    const tIn = t0 + (t1 - t0) * 1e-9;
    let tx = Math.floor(X0 + DX * tIn), ty = Math.floor(Y0 + DY * tIn);
    const stepX = DX > 0 ? 1 : -1, stepY = DY > 0 ? 1 : -1;
    const tDeltaX = DX !== 0 ? Math.abs(1 / DX) : Infinity, tDeltaY = DY !== 0 ? Math.abs(1 / DY) : Infinity;
    let tMaxX = DX > 0 ? (tx + 1 - X0) / DX : DX < 0 ? (tx - X0) / DX : Infinity;
    let tMaxY = DY > 0 ? (ty + 1 - Y0) / DY : DY < 0 ? (ty - Y0) / DY : Infinity;
    let t = t0, runA = -1, runB = -1, tau = 0;
    for (let guard = 0; guard < 4096; guard++) {
      const tEnd = Math.min(tMaxX, tMaxY, t1);
      if (tEnd > t) {
        if (nearSmoke(F, tx, ty)) { if (runA < 0) runA = t; runB = tEnd; }
        else if (runA >= 0) { tau += walkRun(F, nz, ax, ay, az, dx, dy, dz, length, runA, runB, tau, hit, stop); runA = -1; }
      }
      if (tEnd >= t1 || tau > stop) break;
      t = tEnd;
      if (tMaxX < tMaxY) { tx += stepX; tMaxX += tDeltaX; } else { ty += stepY; tMaxY += tDeltaY; }
    }
    if (runA >= 0 && tau <= stop) tau += walkRun(F, nz, ax, ay, az, dx, dy, dz, length, runA, runB, tau, hit, stop);
    return tau;
  }

  /* One run of the line, from line parameter ta to tb, in even steps: the smoke it meets (optical depth). */
  function walkRun(F            , nz     , ax        , ay        , az        , dx        , dy        , dz        , length        ,
    ta        , tb        , before        , hit                      , stop        )         {
    const L = (tb - ta) * length;
    if (!(L > 0)) return 0;
    const B = root.CinderSmokeBillows, ph = F.billow, n = Math.ceil(L / LINE.step), dl = L / n, dp = (tb - ta) / n, half = dl * 0.5 * dz / length;
    let tau = 0;
    for (let k = 0; k < n; k++) {
      const tm = ta + (k + 0.5) * dp, x = ax + dx * tm, y = ay + dy * tm, z = az + dz * tm;
      readAt(F, x, y);
      const s0 = AT[0], s1 = AT[1], s2 = AT[2];
      if (s0 + s1 + s2 < 1e-5) continue;
      const h = z - AT[3], ha = h - half, hb = h + half;
      if (Math.min(ha, hb) - 1.3 * B.smooth(1.5, 3.2, h) > B.columnTop(s1, s2)) continue;
      const sig = B.columnMax(s0, s1, s2) < LINE.thin ? B.profileMean(s0, s1, s2, ha, hb) : B.dense(nz, ph, s0, s1, s2, x, y, z, h, ha, hb, AT[4]);
      if (!(sig > 0)) continue;
      tau += sig * dl;
      if (hit && sig > hit.peak) { hit.peak = sig; hit.x = x; hit.y = y; }
      if (before + tau > stop) break;
    }
    return tau;
  }

  /* The smoke (1/m) at a point, billows and all: what a line through it meets there. */
  function densityAt(F            , x        , y        , z        )         {
    if (!F.smoke.liveCount && !F.dust.liveCount) return 0;
    readAt(F, x, y);
    if (AT[0] + AT[1] + AT[2] < 1e-5) return 0;
    const h = z - AT[3];
    return root.CinderSmokeBillows.dense(root.CinderSmokeBillows.noise(), F.billow, AT[0], AT[1], AT[2], x, y, z, h, h, h, AT[4]);
  }

  /* ---- reading it: points, columns, totals ------------------------------------------------------------------------ */

  /* sigma at a point in one layer, smoke and dust together. */
  function sigmaAt(F            , x        , y        , layer        )         {
    let sum = 0;
    const tile = tileAt(F, x, y);
    if (tile < 0) return 0;
    const i = Math.floor(x - F.origin) % TILE, j = Math.floor(y - F.origin) % TILE;
    for (const g of [F.smoke, F.dust]) {
      const s = g.dir[tile];
      if (s >= 0) sum += g.cur[s * PER_TILE + layer * CELLS + j * TILE + i];
    }
    return sum;
  }

  /* All the extinction in the field (m2): sigma times volume, summed. What an emitter puts in is in these units, so
     this is the field's ledger: in a closed box it stays what was put in. */
  function total(F            )         {
    let sum = 0;
    for (const g of [F.smoke, F.dust]) {
      for (let s = 0; s < g.count; s++) {
        if (g.tileOf[s] < 0) continue;
        for (let L = 0; L < LAYERS; L++) {
          let layer = 0;
          const base = s * PER_TILE + L * CELLS;
          for (let c = 0; c < CELLS; c++) layer += g.cur[base + c];
          sum += layer * LAYER_H[L];
        }
      }
    }
    return sum;
  }

  /* The mean of each layer over a block of `size` x `size` cells, for every block of every live tile, smoke and dust
     apart: what the drawing reads. fn(x, y, layer, smoke, dust) with x, y the block's middle. */
  function eachBlock(F            , size        , fn                                                                            )       {
    const per = TILE / size, inv = 1 / (size * size);
    const seen = new Set        ();
    const visit = (g      , other      ) => {
      for (let s = 0; s < g.count; s++) {
        const tile = g.tileOf[s];
        if (tile < 0 || !g.live[s] || seen.has(tile)) continue;
        seen.add(tile);
        const o = other.dir[tile];
        const tx = tile % F.tilesX, ty = (tile - tx) / F.tilesX;
        for (let L = 0; L < LAYERS; L++) {
          for (let bj = 0; bj < per; bj++) {
            for (let bi = 0; bi < per; bi++) {
              let a = 0, b = 0;
              for (let j = 0; j < size; j++) {
                for (let i = 0; i < size; i++) {
                  const c = (bj * size + j) * TILE + bi * size + i;
                  a += g.cur[s * PER_TILE + L * CELLS + c];
                  if (o >= 0) b += other.cur[o * PER_TILE + L * CELLS + c];
                }
              }
              if (a > 0 || b > 0) {
                const x = F.origin + tx * TILE + (bi + 0.5) * size, y = F.origin + ty * TILE + (bj + 0.5) * size;
                if (g === F.smoke) fn(x, y, L, a * inv, b * inv);
                else fn(x, y, L, b * inv, a * inv);
              }
            }
          }
        }
      }
    };
    visit(F.smoke, F.dust);
    visit(F.dust, F.smoke);
  }

  /* An FNV-1a over the bits of every live tile, in tile order: what a later digest folds in, so that a faster step
     (a worker, SIMD) is proved to the bit against this one. (7.346) A nothing is folded in as +0 whatever its sign: no
     reader of the field can tell -0 from +0, and the cheaper sweep of an empty slab (rim) may write either. */
  function checksum(F            )         {
    let h = 0x811c9dc5;
    const mix = (v        ) => { h = Math.imul(h ^ v, 16777619) >>> 0; };
    for (const g of [F.smoke, F.dust]) {
      const bits = new Uint32Array(g.cur.buffer, g.cur.byteOffset, g.cur.length);
      const tiles           = [];
      for (let s = 0; s < g.count; s++) if (g.tileOf[s] >= 0 && g.live[s]) tiles.push(g.tileOf[s]);
      tiles.sort((a, b) => a - b);
      for (const tile of tiles) {
        const s = g.dir[tile];
        mix(tile);
        for (let k = 0; k < PER_TILE; k++) { const b = bits[s * PER_TILE + k]; mix(b === 0x80000000 ? 0 : b); }
      }
    }
    return h;
  }

  /* The kept tiles and the things their faces were laid from, for smoke.solids to lay again when one falls. */
  function eachTile(F            , fn                                                               )       {
    for (const g of [F.smoke, F.dust]) for (let s = 0; s < g.count; s++) if (g.tileOf[s] >= 0) fn(g, s, g.solids[s]);
  }
  function relay(F            , g      , slot        )       {
    if (g.tileOf[slot] >= 0) layTile(F, g, slot);
  }

  function stats(F            )                                                                    {
    const count = (g      ) => { let n = 0; for (let s = 0; s < g.count; s++) if (g.tileOf[s] >= 0) n++; return n; };
    const size = (g      ) => g.cur.byteLength + g.next.byteLength + g.faces.byteLength + g.indoor.byteLength + g.ground.byteLength + g.roofed.byteLength + g.outside.byteLength;
    return { tiles: count(F.smoke), live: F.smoke.liveCount, dustTiles: count(F.dust), bytes: size(F.smoke) + size(F.dust) };
  }

  /* The wind of each layer for the air given (m/s, a vector): the drawing drifts its puffs with it. */
  function layerWind(air     , layer        )                           {
    const share = windShare(LAYER_MID[layer], air.z0);
    return { x: air.wx * share, y: air.wy * share };
  }

  const CinderSmokeField = {
    TILE, LAYERS, LAYER_LO, LAYER_HI, LAYER_H, LAYER_MID, FLOOR,
    create: createField, step, inject, injectSquare, injectCell, injectWeights, cellsOf, laidCells, settle, depth, densityAt, LINE, sigmaAt, total, eachBlock, checksum, eachTile, relay, stats,
    layerWind, roofedAt, windShare, frictionVelocity, STATS, MODEL,
  };
  root.CinderSmokeField = CinderSmokeField;
  if (typeof module !== 'undefined') module.exports = CinderSmokeField;
})(typeof globalThis !== 'undefined' ? globalThis : this);

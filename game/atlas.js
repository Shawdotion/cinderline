/* GENERATED from src/atlas.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* atlas.ts (The atlas, piece 1): the world's map, as data the game can read.

   The world is an Earth of its own (decided 2026-11-06): our sun, moon, year and seasons, on continents and oceans of
   its own. It is held in nested frames, so that every kind of battle the game will have finds a place in one that exists:

     a battle's map     metres, as every battle has always had them
     a sheet            kilometres on a conformal projection of one region of the planet: the Vir is the first sheet
     the planet         latitude, longitude and height, on a sphere of our Earth's size
     (later) orbit and the system, for the battles above the planet that are to come after the naval and intercontinental ones

   A sheet's data is grown once by tools/atlas/grow-<sheet>.cjs and kept as atlas-<sheet>-data.js, which is the canon: the
   same land on every machine, and no battle's dice spent on it. This file decodes it and answers questions of it: where
   is a place, what is the ground at a point, how far up the river is it, which bank. It draws nothing (atlas-map.ts does)
   and nothing a battle reads changes because of it.

     S.atlas.sheet(key)            the sheet, decoded on first ask (null if its data is not loaded)
     S.atlas.toLatLon(key, x, y)   a sheet's km to the planet's degrees, and back with fromLatLon
     S.atlas.at(key, x, y)         {elev (m), cover (its name), water, km (river km from the mouth, if near the river), bank}
     S.atlas.place(name)           a named place, on whichever sheet holds it
     S.atlas.nearest(key, x, y, f) the nearest place for which f(place) is true
     S.atlas.riverAt(key, km)      the point on the sheet's river at a river kilometre: {x, y, z, q (m3/s), w (m)}
     S.atlas.planet(), planetAt(lon, lat), land(key)   the planet, a point of it, and the lands the battles stand on */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim;
  const S = Sim ? Sim.Simulation : null;
  const DATA = root.CinderAtlasData || (root.CinderAtlasData = {});
  const RAD = Math.PI / 180;
  /* (the battle's maths kit where it is loaded: a placed battle reads its sheet's cone through sky.ts, and the page and the
     headless proofs must have it to the last bit (harness/gate-math.cjs); Math for the atlas's own tools, which load no kit) */
  const DM = root.CinderDMath, M = { ln: (x        ) => DM ? DM.ln(x) : Math.log(x), cos: (x        ) => DM ? DM.cos(x) : Math.cos(x), sin: (x        ) => DM ? DM.sin(x) : Math.sin(x), tan: (x        ) => DM ? DM.tan(x) : Math.tan(x), atan: (x        ) => DM ? DM.atan(x) : Math.atan(x), atan2: (y        , x        ) => DM ? DM.atan2(y, x) : Math.atan2(y, x) };

                                                                                      
                                                                                                                                                                                                                                                                              
                   
                                          
                                                                                                 
                                                             
                                                             
                                                                                   
                                                 
                    
   

  function bytes(b64        )             {
    const NB = root.Buffer;   // Node's, in the tests and the headless battles
    if (NB) { const b = NB.from(b64, 'base64'); return new Uint8Array(b.buffer, b.byteOffset, b.byteLength); }
    const s = atob(b64), out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  /* Lambert conformal conic on a sphere (Snyder 1987, eq. 15-1 to 15-5): true to scale on the two standard parallels */
  function cone(p      )                                         {
    const f1 = p.lat1 * RAD, f2 = p.lat2 * RAD, f0 = p.lat0 * RAD;
    const n = M.ln(M.cos(f1) / M.cos(f2)) / M.ln(M.tan(Math.PI / 4 + f2 / 2) / M.tan(Math.PI / 4 + f1 / 2));
    const F = M.cos(f1) * Math.pow(M.tan(Math.PI / 4 + f1 / 2), n) / n;
    return { n, F, rho0: p.R * F / Math.pow(M.tan(Math.PI / 4 + f0 / 2), n) };
  }

  const cache                        = {};
  function sheet(key        )               {
    if (cache[key]) return cache[key];
    const d = DATA[key]; if (!d || !d.grid || !d.grid.cell) return null;   // the planet is not a sheet (planet() below)
    const eb = bytes(d.elev), elev = new Int16Array(eb.buffer.slice(eb.byteOffset, eb.byteOffset + eb.byteLength));
    const along           = [0];
    for (let i = 1; i < d.river.pts.length; i++) along.push(along[i - 1] + Math.hypot(d.river.pts[i][0] - d.river.pts[i - 1][0], d.river.pts[i][1] - d.river.pts[i - 1][1]));
    const sh        = {
      key, name: d.name, proj: d.proj, grid: d.grid, elev, cover: bytes(d.coverGrid), coverKeys: d.cover,
      river: d.river, streams: d.streams, headstreams: d.headstreams || [], places: d.places.map((p       ) => ({ ...p, sheet: key })),
      roads: d.roads, rail: d.rail, cone: cone(d.proj), along
    };
    cache[key] = sh;
    return sh;
  }
  function toLatLon(key        , x        , y        )                                      {
    const sh = sheet(key); if (!sh) return null;
    const { n, F, rho0 } = sh.cone, R = sh.proj.R;
    const rho = Math.sign(n) * Math.hypot(x, rho0 - y), th = M.atan2(x, rho0 - y);
    return { lat: (2 * M.atan(Math.pow(R * F / rho, 1 / n)) - Math.PI / 2) / RAD, lon: sh.proj.lon0 + th / n / RAD };
  }
  function fromLatLon(key        , lat        , lon        )                                  {
    const sh = sheet(key); if (!sh) return null;
    const { n, F, rho0 } = sh.cone, R = sh.proj.R;
    const rho = R * F / Math.pow(M.tan(Math.PI / 4 + lat * RAD / 2), n), th = n * (lon - sh.proj.lon0) * RAD;
    return { x: rho * M.sin(th), y: rho0 - rho * M.cos(th) };
  }
  /* the height at a point, bilinear between the cells' centres */
  function elevAt(sh       , x        , y        )         {
    const g = sh.grid, fx = (x - g.x0) / g.cell - 0.5, fy = (g.y1 - y) / g.cell - 0.5;
    const c = Math.max(0, Math.min(g.W - 2, Math.floor(fx))), r = Math.max(0, Math.min(g.H - 2, Math.floor(fy)));
    const u = Math.max(0, Math.min(1, fx - c)), v = Math.max(0, Math.min(1, fy - r)), e = sh.elev, W = g.W;
    return (e[r * W + c] * (1 - u) + e[r * W + c + 1] * u) * (1 - v) + (e[(r + 1) * W + c] * (1 - u) + e[(r + 1) * W + c + 1] * u) * v;
  }
  function coverAt(sh       , x        , y        )         {
    const g = sh.grid, c = Math.floor((x - g.x0) / g.cell), r = Math.floor((g.y1 - y) / g.cell);
    if (c < 0 || r < 0 || c >= g.W || r >= g.H) return 'off';
    return sh.coverKeys[sh.cover[r * g.W + c]];
  }
  /* the nearest point of the river: its kilometre from the mouth, and the bank (the right hand of the flow is the east for
     a river running north) */
  function riverNear(sh       , x        , y        )                                          {
    const P = sh.river.pts; let best = Infinity, bi = 0, bt = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const ax = P[i][0], ay = P[i][1], bx = P[i + 1][0], by = P[i + 1][1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)), d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < best) { best = d; bi = i; bt = t; }
    }
    const a = P[bi], b = P[Math.min(P.length - 1, bi + 1)], cross = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    /* the kilometre the grower measured, between this point's and the next's */
    const km = a[5] + bt * (b[5] - a[5]);
    return { d: best, km: Math.round(km * 10) / 10, bank: cross < 0 ? 'east' : 'west' };
  }
  function at(key        , x        , y        )      {
    const sh = sheet(key); if (!sh) return null;
    const cv = coverAt(sh, x, y), rn = riverNear(sh, x, y);
    return { elev: Math.round(elevAt(sh, x, y)), cover: cv, water: cv === 'sea' || cv === 'lake' || cv === 'river' || cv === 'lagoon',
      km: rn.d < 15 ? rn.km : null, bank: rn.d < 15 ? rn.bank : null, fromRiver: Math.round(rn.d * 10) / 10 };
  }
  function riverAt(key        , km        )      {
    const sh = sheet(key); if (!sh) return null;
    const P = sh.river.pts;   // km falls along the river, from the snout to the mouth
    let i = 0; while (i < P.length - 2 && P[i + 1][5] > km) i++;
    const t = Math.max(0, Math.min(1, (P[i][5] - km) / ((P[i][5] - P[i + 1][5]) || 1))), a = P[i], b = P[i + 1], l = (k        ) => a[k] + (b[k] - a[k]) * t;
    return { x: l(0), y: l(1), z: l(2), q: l(3), w: l(4) };
  }
  function sheetKeys()           { return Object.keys(DATA).filter(k => DATA[k] && DATA[k].grid && DATA[k].grid.cell); }
  function allPlaces()          { const out          = []; for (const k of sheetKeys()) { const sh = sheet(k); if (sh) out.push(...sh.places); } return out; }
  /* the planet: a coarse grid of height and climate a degree a cell, its coasts as lines, and where each land the game's
     battles stand on is (atlas-planet-data.js) */
  let planetCache      = null;
  function planet()      {
    if (planetCache) return planetCache;
    const d = DATA.planet; if (!d) return null;
    const eb = bytes(d.elev);
    planetCache = { ...d, elevGrid: new Int16Array(eb.buffer.slice(eb.byteOffset, eb.byteOffset + eb.byteLength)), climGrid: bytes(d.climate) };
    return planetCache;
  }
  /* the planet at a point: height (m, the sea's depth below zero) and its climate's class */
  function planetAt(lon        , lat        )      {
    const P = planet(); if (!P) return null;
    const c = ((Math.floor((lon + 180) / P.res) % P.W) + P.W) % P.W, r = Math.max(0, Math.min(P.H - 1, Math.floor((90 - lat) / P.res))), i = r * P.W + c;
    return { elev: P.elevGrid[i], climate: P.climateKeys[P.climGrid[i]] };
  }
  /* a land the game's battles stand on, by its key (the Vir, the County, the Old Coast, the atolls, the canal coast, the
     green zone): its latitude and longitude, for the sun and the season */
  function land(key        )      { const P = planet(); if (!P) return null; const L = P.lands.find((l     ) => l.key === key); return L ? { ...L, lon: L.at[0], lat: L.at[1] } : null; }
  function place(name        )               { const n = String(name).toLowerCase(); return allPlaces().find(p => p.name.toLowerCase() === n || (p.alt && p.alt.toLowerCase() === n)) || null; }
  function nearest(key        , x        , y        , f                        )               {
    const sh = sheet(key); if (!sh) return null;
    let best               = null, bd = Infinity;
    for (const p of sh.places) { if (f && !f(p)) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
    return best;
  }

  const api = { sheet, toLatLon, fromLatLon, at, elevAt: (k        , x        , y        ) => { const sh = sheet(k); return sh ? elevAt(sh, x, y) : null; },
    coverAt: (k        , x        , y        ) => { const sh = sheet(k); return sh ? coverAt(sh, x, y) : null; },
    riverNear: (k        , x        , y        ) => { const sh = sheet(k); return sh ? riverNear(sh, x, y) : null; },
    riverAt, place, places: allPlaces, nearest, sheets: sheetKeys, planet, planetAt, land };
  root.CinderAtlas = api;
  if (S) S.atlas = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

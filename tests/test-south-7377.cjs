/* The broken south 7.37.7: the planet has a south of its own, sub-continents and islands where our Earth has South
   America, and its biomes come from the planet's climate rules, not from paint. Shape and direction, a second, no battle
   and no page (the battle reads none of it). Reads atlas-planet-data.js and atlas-map.js, the files the page runs:
   - the lands and islands are there, and the six lands the battles stand on are where they were
   - the old climate classes keep their numbers; the new ones (cloud forest, paramo, puna, salt, lake) are on the end
   - the high plains' water: a lake in the wet north, a salt flat in the dry south, from their runoff against evaporation
   - the rules put things where the winds put them: desert on Rumisuyu's west coast under the high, steppe in Willimapu's
     lee, rainforest in Ybyra's basin, cloud forest on the slopes, and the map has a colour for every class
   node tests/test-south-7377.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path'), vm = require('vm'), D = GAME;
const ctx = {}; ctx.globalThis = ctx; vm.runInNewContext(fs.readFileSync(path.join(D, 'atlas-planet-data.js'), 'utf8'), ctx);
const P = ctx.CinderAtlasData.planet, C = Buffer.from(P.climate, 'base64'), K = P.climateKeys;
const MAP = fs.readFileSync(path.join(D, 'atlas-map.js'), 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const cls = (lon, lat) => K[C[Math.floor(90 - lat) * P.W + Math.floor(lon + 180)]];
const box = (lo0, lo1, la0, la1) => { const t = {}; for (let lat = la0 + 0.5; lat < la1; lat++) for (let lon = lo0 + 0.5; lon < lo1; lon++) { const k = cls(lon, lat); t[k] = (t[k] || 0) + 1; } return t; };

const keys = P.coasts.map(c => c.key);
ok(['rumisuyu', 'ybyra', 'willimapu', 'tables1', 'mouths1', 'crescent1', 'channels1', 'fireland', 'horn1', 'bow1', 'cinder1', 'wool1', 'faraway'].every(k => keys.includes(k)),
  'the south has its lands and island groups as outlines (' + P.coasts.length + ' coasts, 7 before)');
const at = Object.fromEntries(P.lands.map(L => [L.key, L.at.join(',')]));
ok(at.vir === '24,50.5' && at.county === '-70.6,37.3' && at.oldcoast === '-0.5,49.5' && at.canal === '33.8,31.1' && at.greenzone === '13.4,27.6',
  'the lands the battles stand on are where they were');
ok(K.slice(0, 12).join() === 'ocean,ice,tundra,boreal,temperate,steppe,desert,mediterranean,subtropical,savanna,rainforest,mountain' &&
  ['cloudforest', 'paramo', 'puna', 'salt', 'lake'].every(k => K.indexOf(k) >= 12), 'the old classes keep their numbers; the new ones are on the end');

const B = Object.fromEntries((P.basins || []).map(b => [b.name, b]));
const N = B['the high plain, north'], S = B['the high plain, south'];
ok(N && S && N.runoffMm > S.runoffMm * 3 && /lake/.test(N.floor) && S.floor === 'salt',
  'the high plains: the wet north keeps a lake (runoff ' + (N && N.runoffMm) + ' mm), the dry south dries to salt (' + (S && S.runoffMm) + ' mm)');

const coastDesert = box(-72, -69, -27, -20), lee = box(-70, -64, -49, -42), basin = box(-66, -52, -6, 0);
ok((coastDesert.desert || 0) >= 3, 'Rumisuyu\'s west coast under the subtropical high is desert (' + (coastDesert.desert || 0) + ' cells at 20-27 S)');
ok((lee.steppe || 0) + (lee.desert || 0) > (lee.temperate || 0), 'Willimapu\'s lee of its range is drier than green (steppe ' + (lee.steppe || 0) + ', temperate ' + (lee.temperate || 0) + ')');
ok((basin.rainforest || 0) > 40, 'Ybyra\'s basin is rainforest (' + (basin.rainforest || 0) + ' cells)');
const all = {}; for (let i = 0; i < C.length; i++) all[K[C[i]]] = (all[K[C[i]]] || 0) + 1;
ok(all.cloudforest > 50 && all.paramo > 20 && all.puna > 30, 'the tropical mountains have their belts: cloud forest, paramo, puna');
ok(['cloudforest', 'paramo', 'puna', 'salt', 'lake'].every(k => new RegExp(k + ": '#[0-9a-f]{6}'").test(MAP)), 'the map has a colour for each new class');
console.log((fail ? fail + ' FAILED' : 'all passed'));
process.exitCode = fail ? 1 : 0;

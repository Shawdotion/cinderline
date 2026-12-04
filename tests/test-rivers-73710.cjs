/* Where the water goes 7.37.10: the south's rivers, each carrying what its own land sheds, flooding where it is big and
   flat. Shape and direction, a second, no battle and no page (the battle reads none of it). Reads atlas-planet-data.js
   and atlas-map.js, the files the page runs:
   - the rivers are there, a tributary named into its river, and a river's flow never falls on its way to the mouth
   - a tributary's whole flow is in its river below the join; the biggest are the wet basin's, the least the dry pampa's
   - the floodplains are where the big rivers run flat: flooded forest and marsh, and not on the steep Plains River
   - the high plains still keep a lake in the wet north and salt in the dry south
   - the map draws the rivers and has a colour for the flood plains
   node tests/test-rivers-73710.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path'), vm = require('vm'), D = GAME;
const ctx = {}; ctx.globalThis = ctx; vm.runInNewContext(fs.readFileSync(path.join(D, 'atlas-planet-data.js'), 'utf8'), ctx);
const P = ctx.CinderAtlasData.planet, C = Buffer.from(P.climate, 'base64'), K = P.climateKeys;
const MAP = fs.readFileSync(path.join(D, 'atlas-map.js'), 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const R = Object.fromEntries((P.rivers || []).map(r => [r.name, r])), mouth = r => r.q[r.q.length - 1];

ok(Object.keys(R).length >= 7 && R['the Southern Water'] && R['the Southern Water'].into === 'the Great River', 'seven rivers, the Southern Water running into the Great River');
ok(Object.values(R).every(r => r.q.every((q, j) => j === 0 || q >= r.q[j - 1])), 'no river\'s flow falls on its way to the mouth');
ok(mouth(R['the Great River']) > mouth(R['the Southern Water']) + 5000, 'the Great River below the join carries the Southern Water and more (' + mouth(R['the Great River']) + ' m3/s)');
ok(mouth(R['the Great River']) > 5 * mouth(R['the Long Water']), 'the wet basin\'s river is many times the dry pampa\'s (' + mouth(R['the Great River']) + ' against ' + mouth(R['the Long Water']) + ' m3/s)');
const n = k => { let c = 0; for (let i = 0; i < C.length; i++) if (K[C[i]] === k) c++; return c; };
ok(K.indexOf('floodforest') > K.indexOf('lake') && K.indexOf('marsh') > K.indexOf('lake') && n('floodforest') > 3 && n('marsh') > 10, 'flood plains: flooded forest ' + n('floodforest') + ', marsh ' + n('marsh') + ' cells (new classes on the end)');
ok(Math.min(...R['the Great River'].fall) < 1 && Math.min(...R['the Plains River'].fall) > 10, 'the Great River falls under a cm a km near its mouth; the Plains River never under 10 (it does not flood)');
const B = Object.fromEntries((P.basins || []).map(b => [b.name, b]));
ok(/lake/.test(B['the high plain, north'].floor) && B['the high plain, south'].floor === 'salt', 'the high plains: a lake in the wet north, salt in the dry south');
ok(/P\.rivers/.test(MAP) && /Math\.log10\(Math\.max\(1, R\.q\[j \+ 1\] \/ 100\)\)/.test(MAP) && /floodforest: '#[0-9a-f]{6}'/.test(MAP) && /marsh: '#[0-9a-f]{6}'/.test(MAP),
  'the map draws each river as wide as the log of its flow, and colours the flood plains');
console.log(fail ? fail + ' FAILED' : 'all passed');
process.exitCode = fail ? 1 : 0;

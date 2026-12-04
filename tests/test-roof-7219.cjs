/* Under a roof: the arena's cell and hall roofed (hall-roof.ts). Shape and direction, not numbers.
   - under the roof the battle's light is the roof lights' share of the sky and the lamps: dim by day with the lights off,
     dark at night, a lit hall with them on; and it is indoors
   - a burst inside is far fainter on a set outside than it would be with no roof
   - the switch off: the open court as it was
   About half a minute. node tests/test-roof-7219.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const hall = (tod, lights) => { S.settings = Object.assign({}, S.arenaLaunch({ floor: 'hall', problem: 'pillars', match: '4:4', tiers: ['regular', 'regular'], arms: 'plasma', lights }), { aiProfile: 'tactical', timeOfDay: tod }); const s = new S(7); s.setAutoplay(true); for (let i = 0; i < 10; i++) s.step(1 / 30); return s; };
const mid = s => ({ x: (s.arena.L || 100) / 2, y: (s.arena.L || 100) / 2, z: 1.6 });
const burst = s => { const L = s.arena.L || 100; (s.strokes || (s.strokes = [])).push({ kind: 'man', t: s.time, owner: -5, team: 9, ax: L / 2 - 10, ay: L / 2, az: 1.3, bx: L / 2 + 10, by: L / 2, bz: 1.3, L: 20, I: 24, q: 1e-3, burst: s.time, k: 0, Ech: 1 }); const r = s.strokeIntercept({ x: L / 2, y: L + 300 }, 7.1, s.time - 1, { Fa: 42 }); return r[0] ? r[0].snr : -99; };

test('Under the roof: dim by day with the lights off, dark at night, lit with them on; and indoors', () => {
  const dOff = hall('day', 'off'), nOff = hall('night', 'off'), nOn = hall('night', 'on');
  const a = dOff.luxAt(mid(dOff)), b = nOff.luxAt(mid(nOff)), c = nOn.luxAt(mid(nOn));
  console.log('  floor: day lights off ' + a.toFixed(1) + ' lux (sky ' + dOff.ambientLux() + '), night off ' + b.toFixed(2) + ', night on ' + Math.round(c) + '; indoors ' + dOff.indoors(mid(dOff)));
  assert(a < .05 * dOff.ambientLux(), 'the floor by day was lit as the open sky');
  assert(b < 1, 'the hall at night with its lights off was not dark');
  assert(c > 150, 'the hall\'s lamps did not light it');
  assert(dOff.indoors(mid(dOff)), 'the roofed hall is not indoors');
});

test('A burst inside is far fainter on a set outside than with no roof', () => {
  const roofed = burst(hall('day', 'on'));
  S.hallRoofModel.on = false; let open; try { open = burst(hall('day', 'on')); } finally { S.hallRoofModel.on = true; }
  console.log('  a set 300 m outside: ' + roofed + ' dB over the noise under the roof, ' + open + ' dB with none');
  assert(open - roofed >= 20, 'the hall\'s skin did not screen the burst');
});

test('The switch off: the open court as it was', () => {
  S.hallRoofModel.on = false; let s, E, inside; try { s = hall('day', 'on'); E = s.luxAt(mid(s)); inside = s.indoors(mid(s)); } finally { S.hallRoofModel.on = true; }
  console.log('  no roof: ' + Math.round(E) + ' lux on the floor by day, indoors ' + inside);
  assert(E >= .9 * s.ambientLux() && !inside, 'the open court was not open');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

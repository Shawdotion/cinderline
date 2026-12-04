/* Lined 7.253: the range house lined as indoor ranges are, heard as its own room. Shape and direction.
   node tests/test-lined-7253.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, G = require(path.join(TREE, 'gunaudio.js'));
const tests = []; const test = (n, f) => tests.push([n, f]);
S.settings = Object.assign(S.firingRangeSettings({}), {});
const s = new S(5), R = s.firingRange, house = s.buildings[R.house.building];

test('the range house is lined: its walls and ceiling take most of a sound, its baffles faced; a box of bare concrete would ring for seconds', () => {
  const A = s.roomAcoustics(house);
  const save = R.house.baffles.map(o => o.lining); R.house.baffles.forEach(o => o.lining = null);
  const bare = s.roomAcoustics(Object.assign({}, house, { lining: { walls: 'concrete', ceiling: 'concrete', floor: 'concrete' }, _acoustics: null }));
  R.house.baffles.forEach((o, i) => o.lining = save[i]);
  console.log('  lined: a ' + A.alpha.toFixed(2) + ', R ' + A.R.toFixed(0) + ' m2, Eyring ' + A.rt.toFixed(2) + ' s; bare concrete: a ' + bare.alpha.toFixed(2) + ', ' + bare.rt.toFixed(1) + ' s');
  assert(A.alpha > .4 && A.alpha < .7 && A.rt < .5 && bare.rt > 5, 'the lining');
  assert(Math.abs(A.refl.walls - Math.sqrt(1 - .85)) < 1e-9 && A.refl.floor > .98, 'what the faces give back');
});

test('a building that says nothing of its lining keeps the battle\'s one mean, as before', () => {
  const other = s.buildings.find(b => b !== house);
  if (other) assert.equal(s.roomAcoustics(other), null);
  assert.equal(s.roomAcoustics(null), null);
});

test('heard: the house\'s own room constant and its own short answer, the place\'s share of a shot at 2 m some 17 dB under what it had been (a lane heard as a small room of its own)', () => {
  const A = s.roomAcoustics(house), env = G.linedEnv(A.rt);
  const before = G.reverberant('hall', 2, { room: { x0: 95.9, x1: 104.5, y0: 303.5, y1: 306 }, inside: house });
  const after = G.reverberant(env, 2, { acoustics: A });
  const ir = G.renderIR(env, { sampleRate: 48000 }), irHall = G.renderIR('hall', { sampleRate: 48000 });
  console.log('  ' + env + ': the send at 2 m ' + (20 * Math.log10(after)).toFixed(1) + ' dB against ' + (20 * Math.log10(before)).toFixed(1) + '; its answer ' + (ir.length / 48000).toFixed(2) + ' s against the hall\'s ' + (irHall.length / 48000).toFixed(2));
  assert(20 * Math.log10(before / after) > 8 && ir.length < irHall.length / 4, 'not deader');
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(fail ? fail + ' FAILED' : 'all passed'); process.exit(fail ? 1 : 0);

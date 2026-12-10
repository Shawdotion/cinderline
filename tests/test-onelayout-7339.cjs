/* One layout again 7.339: shapes. What a base's men and a man's watch hang on him (beeps.ts, camp.ts, life.ts, tubes.ts,
   ammunition.ts) is declared where he is made (soldier-shape.js), so a man carries the field from his first step, unset.
   The battles that split without it are fought in test-layout-7402.cjs (its base, 7 layouts before and 1 now).
   node tests/test-onelayout-7339.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation;
const NINE = ['_watch', 'lifeState', 'resting', 'campId', 'campBed', 'campKit', 'onTube', 'campCrew', 'supplyAt'];
const tests = []; const test = (n, f) => tests.push([n, f]);

test('the nine are declared in the soldier\'s shape', () => {
  const sh = S.soldierShape, all = [...sh.fields, ...(sh.later || [])];
  for (const f of NINE) assert.ok(all.includes(f), f + ' is not declared');
});

test('a man made for a battle carries each of them from the start, unset', () => {
  S.settings = { mode: 'skirmish', squads: 2, mapSize: 240, environment: 'woodland', armour: 'none', transport: 'none' };
  const s = new S(1), men = s.units.filter((u) => u && u.alive && !u.vehicle);
  assert.ok(men.length >= 8, 'men (' + men.length + ')');
  for (const u of men) for (const f of NINE) {
    assert.ok(Object.prototype.hasOwnProperty.call(u, f), u.id + ' lacks ' + f);
    assert.equal(u[f], undefined, u.id + '.' + f + ' is set before the battle sets it');
  }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  - ' + n); } catch (e) { failed++; console.log('FAIL - ' + n + '\n      ' + (e && e.message)); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

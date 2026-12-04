/* The short way 7.293: shapes and directions. The range's layer of collisionCandidates (range-targets.ts) says what it
   wraps and when it adds nothing, so a line of sight in an ordinary battle is walked the fast way again (sim-fastpath.ts,
   Clear sight 7.37.21); on the range, a target up within a line's reach is still among what the line can meet.
   node tests/test-shortway-7293.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const tests = []; const test = (n, f) => tests.push([n, f]);

test('every layer above the fast path says what it wraps and when it is quiet', () => {
  /* top first, down to the first function that does not say: that is the chain sim-fastpath.ts walks itself */
  const L = []; let f = P.collisionCandidates;
  while (f && typeof f.inner === 'function') { assert.equal(typeof f.quiet, 'function', 'a layer that says what it wraps says when it is quiet'); L.push(f); f = f.inner; }
  assert.ok(L.length >= 5, 'the range, aircraft, dogs, river craft and aircraft parts declare themselves (' + L.length + ')');
});

test('the base battle is walked the fast way', () => {
  /* the battle the standing measure times (design-work/speed/scale.cjs): 14 squads against 60 in woodland, 1 km */
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 1000, timeOfDay: 'day', weather: 'CLEAR',
    lighting: 'natural', environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'legion'], foundryYear: 'four', squadsBlue: 14,
    squadsRed: 60, armour: 'none', transport: 'none', fireSupport: 'none', sides: { 1: { transport: 'none' } }, evacuation: true };
  const s = new S(2);
  const b = s.units.find((u) => u.team === 0 && u.alive), r = s.units.find((u) => u.team === 1 && u.alive);
  assert.equal(S.plainCandidates(s, { x: b.x, y: b.y, z: 1.6 }, { x: r.x, y: r.y, z: 1.6 }), true, 'nothing of the late layers about: the chain is the fast path\'s');
});

test('on the range a target up within reach is met, and none up is quiet', () => {
  S.settings = S.firingRangeSettings({});
  const s = new S(11), u = s.firingRange.shooter, cc = P.collisionCandidates;
  const T = s.rangeTargets.find((t) => t.up && t.kind === 'paper');
  assert.ok(T, 'a sheet up on the range');
  const a = { x: u.x + 0.3, y: u.y, z: 1.5 }, b = { x: T.o.x + 1, y: T.o.y, z: 1.2 };
  assert.equal(cc.quiet.call(s, a, b), false, 'a line to the sheet: the layer is not quiet');
  assert.ok(s.collisionCandidates(a, b).includes(T.o), 'and the sheet is among what the line can meet');
  assert.equal(S.plainCandidates(s, a, b), false, 'so the original answers for it');
  const up = s.rangeTargets.map((t) => t.up);
  try {
    for (const t of s.rangeTargets) t.up = false;
    assert.equal(cc.quiet.call(s, a, b), true, 'every target down: quiet');
    assert.equal(s.collisionCandidates(a, b).length, cc.inner.call(s, a, b).length, 'and it hands back the list it was given');
  } finally { s.rangeTargets.forEach((t, i) => { t.up = up[i]; }); }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  - ' + n); } catch (e) { failed++; console.log('FAIL - ' + n + '\n      ' + (e && e.message)); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

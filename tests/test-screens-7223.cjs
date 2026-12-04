/* On the screens: the booth's ECG monitors draw each harness's own heart (gl-world.ts glBoothECG, drawing only).
   - the page draws them: the drawing is there and runs with the effects
   - what it reads is the battle's: every harnessed man in a hall round has a beat's phase at his own rate, and a man
     whose heart is stopped has a rhythm the monitor shows red
   About twenty seconds. node tests/test-screens-7223.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
test('The page draws the monitors with the effects', () => {
  const g = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8');
  assert(/function glBoothECG\(/.test(g) && /glBoothECG\(\);/.test(g), 'the ECG drawing is not in the page');
});
test('What it reads is the battle\'s: each harness a beat\'s phase at his own rate; a stopped heart a rhythm', () => {
  S.settings = Object.assign({}, S.arenaLaunch({ floor: 'hall', problem: 'pillars', match: '4:4', tiers: ['regular', 'regular'], arms: 'plasma' }), { aiProfile: 'tactical' });
  const s = new S(3); s.setAutoplay(true); for (let i = 0; i < 30 * 10; i++) s.step(1 / 30);
  const men = s.units.filter(u => u.hallKit && !u.rhythm), ph = men.map(u => s.beatPhase(u, s.time)), rates = men.map(u => u.bpm || 0);
  const v = men[0]; s.rhythmFibrillate(v, s.time, 'the test');
  console.log('  ' + men.length + ' harnesses beating; rates ' + rates.map(Math.round).join(', ') + '; the stopped man ' + (v.rhythm && v.rhythm.kind));
  assert(men.length >= 6 && rates.every(b => b > 0) && ph.every(p => p >= 0 && p < 1), 'a harness without a beat');
  assert.equal(v.rhythm.kind, 'vf', 'the stopped heart has no rhythm to show');
});
let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

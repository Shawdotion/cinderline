/* Hands (7.159): the 172 in a pilot's own hands. Shapes and directions: a device's axis reaches the hands' stops and rests
   in its dead band; the mouse's hand holds the elevator where it puts it, the trim takes the load off that hand without
   moving the yoke, and let go once trimmed nothing moves; the parking brake's valve keeps what the toes pressed in until
   it is pushed in; a point of the cockpit straight ahead of the seat's eye is the picture's middle, and every control's
   place is in front of the eye. node tests/test-hands-7159.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
if (!globalThis.CinderPlanesHands) require(path.join(GAME, 'planes-hands.js'));
const W = CinderWings, M = CinderPlanesHands.MATH, DEG = Math.PI / 180;
const f2 = (v) => Number(v).toFixed(2);
const S = CinderSim.Simulation;
S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}));

test('a device\'s axis: its stops the hands\' stops, its rest in its dead band, a lever end to end', () => {
  const c = { lo: -0.97, hi: 0.95, mid: 0.02, dead: 0.03 };
  const at = (raw) => M.axisOf(raw, c, true);
  say('yoke at its stops', f2(at(-0.97)), f2(at(0.95)), '; at rest', f2(at(0.02)), '; a touch off rest', f2(at(0.04)), '; half way', f2(at(0.485)));
  assert.equal(at(-0.97), -1); assert.equal(at(0.95), 1); assert.equal(at(0.02), 0); assert.equal(at(0.04), 0);
  assert.ok(at(0.485) > 0.45 && at(0.485) < 0.5, 'half its travel about half the hand, less the band');
  assert.ok(M.axisOf(0.3, c, true) < M.axisOf(0.31, c, true), 'it goes the way the device goes');
  assert.equal(M.axisOf(-1, { lo: -1, hi: 1 }, false), 0); assert.equal(M.axisOf(1, { lo: -1, hi: 1 }, false), 1);
  assert.equal(M.axisOf(1, { lo: -1, hi: 1, inv: true }, false), 0, 'a lever turned round');
});

test('the mouse on the yoke: the elevator where the hand holds it; the trim takes the load off the hand; let go, nothing moves', () => {
  const sim = new S(4), rec = sim.planes[0], h = rec.hands, CH = W.CH, MH = {};
  rec.player = true;
  const run = (s, each) => { for (let i = 0; i < s * 30; i++) { if (each) each(1 / 30); sim.step(1 / 30); } };
  M.handGrab(MH, rec);
  M.handMove(MH, rec, 0, 150, { px: 600 });
  run(1, () => M.handHold(MH, rec));
  const E1 = rec.b.ctl[CH.elevator], load0 = M.handLoad(MH, rec);
  /* trimmed nose up while the hand holds, at the keys' half a degree a second, for ten seconds */
  run(10, (dt) => { h.trim = Math.min(15 * DEG, h.trim + 0.5 * DEG * dt); M.handHold(MH, rec); });
  const E2 = rec.b.ctl[CH.elevator], load1 = M.handLoad(MH, rec);
  /* trimmed the rest of the way, then let go: the yoke goes back where the trim holds it, as the page lets it (to 0) */
  h.trim = MH.E; M.handHold(MH, rec); run(0.5);
  const load2 = M.handLoad(MH, rec);
  MH.on = false; h.pitch = 0; run(1);
  const E3 = rec.b.ctl[CH.elevator];
  say('pulled 150 px of 600: elevator', f2(E1 / DEG), 'deg up (the hand', f2(MH.E / DEG), '), load', f2(load0 / DEG), 'deg off the trim; trimmed 5 deg: elevator', f2(E2 / DEG), 'load', f2(load1 / DEG), '; trimmed out:', f2(load2 / DEG), '; let go:', f2(E3 / DEG));
  assert.ok(E1 > 10 * DEG && E1 < 15 * DEG, 'a quarter of the 51 deg travel aft');
  assert.ok(Math.abs(E2 - E1) < 0.2 * DEG, 'trimming does not move the yoke the hand holds');
  assert.ok(load1 < load0 - 4 * DEG && load1 > 0, 'the trim took the load off the hand');
  assert.ok(Math.abs(load2) < 0.05 * DEG && Math.abs(E3 - E1) < 0.3 * DEG, 'trimmed out and let go, nothing moved');
});

test('the parking brake\'s valve keeps what the toes put in, pulled before or after, until it is pushed in', () => {
  const V = { held: [0, 0] };
  const a = M.valve(V, 1, 0.8, 0.6), b = M.valve(V, 1, 0, 0), c = M.valve(V, 1, 1, 0), d = M.valve(V, 0, 0, 0);
  const V2 = { held: [0, 0] }, e = M.valve(V2, 1, 0, 0), g = M.valve(V2, 1, 0.9, 0.9), k = M.valve(V2, 1, 0, 0);
  say('toes 0.8/0.6 and pulled:', a.join('/'), '; toes off:', b.join('/'), '; the left pressed again:', c.join('/'), '; pushed in:', d.join('/'), '; pulled first, then the toes, then off:', e.join('/'), g.join('/'), k.join('/'));
  assert.deepEqual(b, [0.8, 0.6]); assert.deepEqual(c, [1, 0.6]); assert.deepEqual(d, [0, 0]);
  assert.deepEqual(e, [0, 0]); assert.deepEqual(k, [0.9, 0.9]);
});

test('the seat\'s camera: straight ahead is the picture\'s middle; a point to starboard is right of it, one above is higher', () => {
  const eye = [-1.02, -0.26, 0.47], ahead = M.onScreen([-0.262, 0.47, -0.26], eye, 0, 0, 1.15, 1280, 800);
  const right = M.onScreen([-0.262, 0.47, 0.0], eye, 0, 0, 1.15, 1280, 800), up = M.onScreen([-0.262, 0.60, -0.26], eye, 0, 0, 1.15, 1280, 800);
  const turned = M.onScreen([-0.262, 0.47, -0.26], eye, 0.3, 0, 1.15, 1280, 800);
  say('ahead', ahead.slice(0, 2).map((v) => v.toFixed(0)).join(','), 'starboard', right.slice(0, 2).map((v) => v.toFixed(0)).join(','), 'above', up.slice(0, 2).map((v) => v.toFixed(0)).join(','), 'looking right, ahead goes left', turned[0].toFixed(0));
  assert.ok(Math.abs(ahead[0] - 640) < 0.5 && Math.abs(ahead[1] - 400) < 0.5);
  assert.ok(right[0] > 700 && up[1] < 300 && turned[0] < 640);
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS', n); } catch (e) { fail++; console.log('FAIL', n, '\n', e && e.message); } }
console.log(fail ? fail + ' FAILED' : 'all ' + tests.length + ' pass');
process.exitCode = fail ? 1 : 0;

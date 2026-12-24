/* Eyes down with him 7.417: the player's eye goes where his man's body is as he gets down and up, along the way a recorded
   man's head went (from-life.ts headAt), and how long that takes goes by what is pressing him (locomotion.ts post.ease).
   node tests/test-eyesdown-7417.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'from-life-data.js')); require(path.join(GAME, 'from-life.js'));
const S = CinderSim.Simulation, FL = globalThis.CinderFromLife, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }

const EYE = [[0.14, 1.6], [0.3, 1.2], [0.66, 0.33]];
test('the eye leaves one posture\'s place and comes to the next one\'s, with no jump between', () => {
  for (const seg of [0, 1]) for (const up of [false, true]) for (const q of [0, 1]) {
    const A = EYE[seg], B = EYE[seg + 1], at = f => FL.headAt([0, 0], seg, up, f, A, B, 1, q);
    for (const [f, E] of [[0, A], [1, B]]) for (const k of [0, 1]) assert.ok(Math.abs(at(f)[k] - E[k]) < 1e-3, `seg ${seg} up ${up} at ${f}`);
    let last = at(0), most = 0;
    for (let f = 0.01; f <= 1.0001; f += 0.01) { const p = at(f); most = Math.max(most, Math.abs(p[1] - last[1])); last = p; }
    assert.ok(most < 0.06 * (A[1] - B[1]) + 0.005, 'the most in a hundredth of the way: ' + most.toFixed(3));
  }
});
test('going down onto a knee his head goes forward past the kneel and comes back, slowly at first', () => {
  const at = f => FL.headAt([0, 0], 0, false, f, EYE[0], EYE[1], 1, 0);
  assert.ok(at(0.45)[0] > EYE[1][0] + 0.04, 'forward: ' + at(0.45)[0].toFixed(2));
  assert.ok(EYE[0][1] - at(0.1)[1] < 0.07 * (EYE[0][1] - EYE[1][1]), 'slowly away');
});

function man() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741), u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const w of s.units) if (w !== u && Math.hypot(w.x - u.x, w.y - u.y) < 40) w.x += 80;
  s.possess(u); s.playerStance(u, 'stand'); u.ctrl.yaw = 0;
  for (let i = 0; i < 20; i++) s.step(dt);
  return { s, u };
}
test('the player\'s own man takes his time lying down when calm, less when uneasy, and none to spare under fire', () => {
  const T = [0, 0.1, 0.35, 1].map(k => {
    const { s, u } = man();
    for (let i = 0; i < 30; i++) { u.suppression = k; s.step(dt); }
    s.playerStance(u, 'prone');
    let i = 0; for (; i < 300 && u._ph > 0.12 + 1e-6; i++) { u.suppression = k; s.step(dt); }
    return i * dt;
  });
  console.log('  calm, uneasy, under fire, pinned: ' + T.map(t => t.toFixed(2)).join(', ') + ' s');
  assert.ok(T[0] > 3 && T[0] > T[1] + 0.8 && T[1] > T[2] + 0.8 && T[2] > T[3], T.join());
  assert.ok(T[3] < 1);
});
test('a stance key pressed again half way turns him round: it goes by the posture he is on his way to', () => {
  const { s, u } = man();
  s.playerStance(u, 'crouch'); for (let i = 0; i < 15; i++) s.step(dt);
  assert.equal(u.posture, 'stand'); assert.equal(s.postureWant(u), 'crouch');
  assert.match(fs.readFileSync(path.join(GAME, 'pov-control.js'), 'utf8'), /playerStance\(u,wants\(u\)==='crouch'\?'stand':'crouch'\)/);
});
console.log(n + ' passed');

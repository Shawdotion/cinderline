/* The corner 7.361: shapes and directions. On skis, up a slope whose fall line is steeper than his skins hold, the way
   straight to his point may come within his hold on the far side of the fall line from the way his skis point across
   the slope: to face it he turns through the fall line, and that is a kick turn (oversnow.ts slopeTrack), where he had
   swung round on the move. The climb itself, kick turn and all, is test-oversnow-7281.cjs's.
   node tests/test-corner-7361.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(GAME + '/' + f); }
const S = CinderSim.Simulation, SK = S.snowKitModel;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };

/* the atlas pass's slope where the track was let go: fall 0.628 up +y, his skins holding 0.493 */
const F = .628, K = { hold: .493, down: .493 }, deg = (r) => (r * 57.2958).toFixed(0);
/* his point 10 m off, the way to it 0.47 up (within his hold) and 41.5 degrees off the fall line toward +x; across the
   slope toward +x is his skis' side -1 (slopeTrack's sides), toward -x side +1 */
const th = Math.acos(.47 / F), P = { x: 10 * Math.sin(th), y: 10 * Math.cos(th) };
const run = (ws, hands) => {
  const kicks = [], sim = { heightAt: (x, y) => F * y, handsStart: (u, act) => { kicks.push(act); return 1.4; } };
  const u = { x: 0, y: 0, path: [{ x: P.x, y: P.y }], _zig: null, hands, posture: 'stand', snowKit: { kind: 'ski', worn: true, skins: true, ws, wu: true } };
  const e = S.slopeTrack(sim, u, K, true);
  return { e: e && [e[0], e[1]], kicks, ws: u.snowKit.ws };
};
console.log('  the slope ' + deg(Math.atan(F)) + ' degrees; his skins slide back within ' + deg(Math.acos(K.hold / F)) + ' degrees of its fall line; his point ' + deg(th) + ' degrees off it');

ok('his skis across the slope on the far side of the fall line from the way straight to his point: a kick turn, then straight', () => {
  const r = run(1, null);
  assert.deepEqual(r.kicks, ['kickTurn'], 'turning through a fall line his skins do not hold is a kick turn');
  assert.equal(r.e, null, 'the turn made, he goes straight to his point');
  assert.equal(r.ws, -1, 'his skis now point across on the side of his point');
});

ok('on the same side as the way straight he goes straight with no kick turn; his hands busy, he keeps on across the slope', () => {
  const same = run(-1, null);
  assert.deepEqual(same.kicks, [], 'no turn through the fall line, no kick turn');
  assert.equal(same.e, null, 'straight to his point');
  const busy = run(1, { act: 'radio' });
  assert.deepEqual(busy.kicks, [], 'no kick turn with his hands busy');
  assert.ok(busy.e, 'he keeps on along his track');
  const grade = F * busy.e[1];
  console.log('  hands busy: on along his track ' + grade.toFixed(3) + ' up, toward ' + (busy.e[0] < 0 ? '-x (side +1)' : '+x'));
  assert.ok(busy.e[0] < 0 && Math.abs(grade - SK.track.grade * K.hold) < 1e-6, 'across the slope on his own side, at his track\'s grade');
});
console.log(n + ' passed');

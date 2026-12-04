/* Lying on it: a man down lies on his trunk as it is drawn (ragdoll.ts Ragdoll.lieTrunk; gl-world.ts a flung man's trunk).
   Shape and direction: a man in a plate carrier dropped on his back, on his front and on his side, his body left to settle;
   the drawn trunk's lowest point (his middle, his sides, his carrier's plates and cummerbund, as kit.ts S.trunkOf draws them)
   against the ground. With the old two balls the plates' foot goes into the floor; lying on it, no part does. A few seconds.
   node tests/test-lie-7232.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RD = CinderRagdoll, J = RD.J;
const TR = S.trunkOf(S.bodySizeModel.standard, 'issue', true);
/* the drawn trunk's deepest point under the ground (m), from his pose: the same round parts the page draws */
function under(P, T) {
  const V = j => [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]], pe = V(J.pelvis), ch = V(J.chest);
  let U = [ch[0] - pe[0], ch[1] - pe[1], ch[2] - pe[2]]; const tl = Math.hypot(...U); U = U.map(v => v / tl);
  const A = [P[J.rSh * 3] - P[J.lSh * 3], P[J.rSh * 3 + 1] - P[J.lSh * 3 + 1], P[J.rSh * 3 + 2] - P[J.lSh * 3 + 2]];
  /* (Right-handed 7.234) in this world (x east, y south, a left-handed frame) his front is across x up and his left front x up */
  let F = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]]; const fl = Math.hypot(...F); F = F.map(v => v / fl);
  const L = [F[1] * U[2] - F[2] * U[1], F[2] * U[0] - F[0] * U[2], F[0] * U[1] - F[1] * U[0]], tilt = Math.sqrt(Math.max(0, 1 - U[2] * U[2]));
  let worst = 0;
  for (let k = 0; k <= 20; k++) {
    const f = k / 20, w = k === 0 || k === 20 ? 1 : tilt, cz = pe[2] + U[2] * tl * f, parts = [[0, 0, (T.mid[0] + (T.mid[1] - T.mid[0]) * f) / 2]], sd = (T.side[0] + (T.side[1] - T.side[0]) * f) / 2;
    parts.push([0, T.spread, sd], [0, -T.spread, sd]);
    for (const q of T.vest.parts) if (f >= q[4] && f <= q[5]) parts.push([q[0], q[1], q[2] + (q[3] - q[2]) * (q[5] > q[4] ? (f - q[4]) / (q[5] - q[4]) : 0)]);
    for (const [cf, cl, r] of parts) worst = Math.max(worst, -(cz + F[2] * cf + L[2] * cl - r * w));
  }
  return worst;
}
/* a man laid flat a hand above the floor, on his back, his front or his side (his standing figure turned about his pelvis),
   and left to settle */
function drop(over, lie) {
  RD.LIE.on = lie;
  const pose = new Float32Array(RD.JOINTS * 3);
  RD.livingPose(pose, { x: 0, y: 0, g: 0, facing: 0, posture: 'stand', moving: false, aiming: false, weapon: null, build: 1 });
  const px = pose[J.pelvis * 3], py = pose[J.pelvis * 3 + 1], pz = pose[J.pelvis * 3 + 2];
  for (let j = 0; j < RD.JOINTS; j++) {
    const o = j * 3, x = pose[o] - px, y = pose[o + 1] - py, z = pose[o + 2] - pz;
    if (over === 'side') { pose[o + 1] = z; pose[o + 2] = -y; }               // turned about his forward line: on his right side (+y, Right-handed 7.234)
    else { const k = over === 'back' ? -1 : 1; pose[o] = k * z; pose[o + 2] = -k * x; }   // about his left-right line: face up or down
  }
  let lo = Infinity; for (let j = 0; j < RD.JOINTS; j++) lo = Math.min(lo, pose[j * 3 + 2]);
  for (let j = 0; j < RD.JOINTS; j++) pose[j * 3 + 2] += .25 - lo;
  const rd = new RD.Ragdoll(pose, { mode: 'dropped', duration: .3, facing: 0, seed: 3, heightAt: () => 0, boxes: [], alive: 0, trunk: TR });
  for (let i = 0; i < 600 && !rd.done; i++) rd.step(RD.SUB * 4);
  RD.LIE.on = true;
  const P = rd.p, U = [P[J.chest * 3] - P[J.pelvis * 3], P[J.chest * 3 + 1] - P[J.pelvis * 3 + 1], P[J.chest * 3 + 2] - P[J.pelvis * 3 + 2]], A = [P[J.rSh * 3] - P[J.lSh * 3], P[J.rSh * 3 + 1] - P[J.lSh * 3 + 1], P[J.rSh * 3 + 2] - P[J.lSh * 3 + 2]];
  /* his front, across x up (Right-handed 7.234), how far it faces up */
  const fz = A[0] * U[1] - A[1] * U[0], n = Math.hypot(A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], fz) || 1;
  return { cm: under(rd.p, TR), up: fz / n };
}
const tests = []; const test = (n, f) => tests.push([n, f]);
test('On his back, his front and his side his drawn trunk lies on the floor, not in it', () => {
  for (const over of ['back', 'front', 'side']) {
    const old = drop(over, false), now = drop(over, true);
    console.log('  on his ' + over + ' (his chest facing ' + (now.up > .5 ? 'up' : now.up < -.5 ? 'down' : 'aside') + '): deepest part ' + (old.cm * 100).toFixed(1) + ' cm under the floor with two balls, ' + (now.cm * 100).toFixed(1) + ' cm lying on it');
    assert(now.cm <= .004, 'on his ' + over + ' a part of his trunk is ' + (now.cm * 100).toFixed(1) + ' cm in the floor');
  }
});
test('The two balls let the plates in (what it was), and a flung man has his trunk', () => {
  assert(drop('back', false).cm > .005, 'the old way did not leave the plates in the floor: nothing to mend');
  const gw = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8');
  assert(/fo\.trunk=L\.trunk/.test(gw), 'a man thrown or held down still lies on the old balls');
});
let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

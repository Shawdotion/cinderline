/* In the shoulder 7.243: a gun with its stock in his shoulder goes round with his shoulder (ragdoll.ts inPocket, swingAt,
   turnUpper, dipRound). Shape and direction:
   - on his sights, at the high ready and at the low ready, the gun's weight swing (gunY, gunP, at every corner of the
     aim's square): the butt stays where it was against his shoulders, the muzzle goes round, and his firing hand goes
     with the grip, as near the gun's line as it was
   - its yaw is his upper body's, a turret: his shoulders' line turned by it, his hips and feet where they were
   - held anywhere else (at the port, the patrol carry) it turns about his fist on the grip, as Drawn 7.135 made it
   - on his sights his head goes round with the stock, on his cheek: its place against the gun as it was, to a centimetre
     and a half (his neck keeps its length)
   - both pose paths (S.speedDraw) give the same pose to the bit at every corner
   The clearance at every corner of the square is test-sideon-7176.cjs's.
   node tests/test-inshoulder-7243.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const RD = CinderRagdoll, J = RD.J, S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const P = (o, j) => [o[j * 3], o[j * 3 + 1], o[j * 3 + 2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => len(sub(a, b));
const BUILD = { h: 1, w: 1, lean: 0, stride: 1, stance: 1, feet: 0, seed: 1, rate: 1, steady: 1, quick: 1 };
const ROLE = { m4a1: 'rifle', ak74: 'rifle', svd: 'rifle', m240b: 'MG', pkm: 'MG' };
const CORNERS = [[.12, .06], [.12, -.06], [-.12, .06], [-.12, -.06]];
const cm = (v) => (v * 100).toFixed(1) + ' cm';
function pose(o) {
  const out = new Float32Array(64 * 3), id = o.weaponId || 'm4a1';
  RD.livingPose(out, Object.assign({ x: 0, y: 0, g: 0, facing: 0, posture: 'stand', moving: false, pace: 'walk', phase: 0, aiming: false, weapon: ROLE[id], weaponId: id,
    hc: 'patrol', build: BUILD, gait: { p: 0 }, strideScale: 0, gunY: 0, gunP: 0, life: { t: 0, seed: 1, rate: 1.6, sway: 0 } }, o));
  return out;
}
/* a point's distance from the gun's line, and the point in the gun's own frame (along it, up, to its left) */
const offLine = (o, q) => { const b = P(o, J.butt), a = sub(P(o, J.muzzle), b), L = len(a), u = a.map((c) => c / L), v = sub(q, b), t = dot(v, u); return len(v.map((c, i) => c - u[i] * t)); };
const inGun = (o, q) => { const b = P(o, J.butt), a = sub(P(o, J.muzzle), b), L = len(a), u = a.map((c) => c / L), G = RD.gunFrame(u[0], u[1], u[2], 0), v = sub(q, b);
  return [dot(v, u), v[0] * G[3] + v[1] * G[4] + v[2] * G[5], -(v[0] * G[0] + v[1] * G[1] + v[2] * G[2])]; };

/* the butt against his upper body: its distance from each shoulder (a turret keeps both). (On the plate 7.256) Not from his
   chest: where the stock comes to rest on his carrier, his shoulders and gun ride up off it together, a few millimetres */
const onHim = (o) => [J.rSh, J.lSh].map((j) => dist(P(o, J.butt), P(o, j)));
const yawOf = (o, a, b) => Math.atan2(o[b * 3 + 1] - o[a * 3 + 1], o[b * 3] - o[a * 3]);
test('a stock in his shoulder: the butt stays in it, the muzzle goes round, his firing hand with the grip', () => {
  for (const id of ['m4a1', 'svd', 'm240b']) for (const hc of ['aim', 'high', 'low']) for (const posture of ['stand', 'crouch']) for (const [gunY, gunP] of CORNERS) {
    const o = { weaponId: id, hc, aiming: hc !== 'low', posture }, o0 = pose(o), o1 = pose(Object.assign({ gunY, gunP }, o)), what = id + ' ' + hc + ' ' + posture + ' at ' + gunY + ', ' + gunP;
    const off = Math.max(...onHim(o1).map((v, i) => Math.abs(v - onHim(o0)[i])));
    assert.ok(off < .001, what + ': the butt moved ' + cm(off) + ' against his shoulders');
    assert.ok(dist(P(o1, J.muzzle), P(o0, J.muzzle)) > .07, what + ': the muzzle went round only ' + cm(dist(P(o1, J.muzzle), P(o0, J.muzzle))));
    const h0 = offLine(o0, P(o0, J.rHa)), h1 = offLine(o1, P(o1, J.rHa));
    assert.ok(Math.abs(h1 - h0) < .005 && dist(P(o1, J.rHa), P(o0, J.rHa)) > .01, what + ': his firing hand ' + cm(h1) + ' off the gun\'s line (unswung ' + cm(h0) + '), moved ' + cm(dist(P(o1, J.rHa), P(o0, J.rHa))));
  }
});

test('its yaw is his upper body\'s: his shoulders turned by it, his hips and feet where they were', () => {
  for (const id of ['m4a1', 'svd']) for (const hc of ['aim', 'high', 'low']) for (const [gunY, gunP] of CORNERS) {
    const o = { weaponId: id, hc, aiming: hc !== 'low' }, o0 = pose(o), o1 = pose(Object.assign({ gunY, gunP }, o)), what = id + ' ' + hc + ' at ' + gunY + ', ' + gunP;
    const turned = yawOf(o1, J.rSh, J.lSh) - yawOf(o0, J.rSh, J.lSh);
    assert.ok(Math.abs(turned - gunY) < .003, what + ': his shoulders turned ' + turned.toFixed(3) + ' rad');
    for (const j of [J.pelvis, J.chest, J.lHi, J.rHi, J.lFo, J.rFo]) assert.ok(dist(P(o1, j), P(o0, j)) < 1e-6, what + ': joint ' + j + ' moved');
  }
});

test('held anywhere else, about his fist on the grip, as before', () => {
  for (const id of ['m4a1', 'svd']) for (const hc of ['port', 'patrol']) for (const [gunY, gunP] of CORNERS) {
    const o = { weaponId: id, hc }, o0 = pose(o), o1 = pose(Object.assign({ gunY, gunP }, o)), what = id + ' ' + hc + ' at ' + gunY + ', ' + gunP;
    assert.ok(dist(P(o1, J.rHa), P(o0, J.rHa)) < .005, what + ': his fist moved ' + cm(dist(P(o1, J.rHa), P(o0, J.rHa))));
    assert.ok(dist(P(o1, J.butt), P(o0, J.butt)) > .01, what + ': the butt did not go round');
  }
});

test('on his sights his head goes round with the stock, his cheek on it', () => {
  let worst = 0, moved = 0;
  for (const id of ['m4a1', 'ak74', 'svd']) for (const posture of ['stand', 'crouch']) for (const [gunY, gunP] of CORNERS) {
    const o = { weaponId: id, hc: 'aim', aiming: true, posture }, o0 = pose(o), o1 = pose(Object.assign({ gunY, gunP }, o));
    const g0 = inGun(o0, P(o0, J.head)), g1 = inGun(o1, P(o1, J.head));
    worst = Math.max(worst, dist(g0, g1)); moved = Math.max(moved, dist(P(o1, J.head), P(o0, J.head)));
  }
  /* his neck keeps its length (neckHold), so his cheek slides a few millimetres on the stock as it dips (0.8 cm at most
     here); turned about his hand it had been 3.8 cm off */
  assert.ok(worst < .015, 'his head against the gun ' + cm(worst) + ' from where it was on the stock');
  assert.ok(moved > .01, 'and it did go round: ' + cm(moved));
});

test('both pose paths give the same pose to the bit at every corner', () => {
  const SD = S.speedDraw || (S.speedDraw = { on: false }), was = SD.on;
  let n = 0;
  try {
    for (const id of ['m4a1', 'svd', 'm240b', 'pkm']) for (const hc of ['aim', 'high', 'low']) for (const posture of ['stand', 'crouch']) for (const moving of [false, true]) for (const [gunY, gunP] of CORNERS) {
      const o = { weaponId: id, hc, aiming: hc !== 'low', posture, moving, strideScale: moving ? 1 : 0, pace: 'walk', phase: .3, gait: { p: .3 }, gunY, gunP };
      SD.on = false; const a = pose(o); SD.on = true; const b = pose(o); n++;
      for (let i = 0; i < a.length; i++) assert.equal(a[i], b[i], id + ' ' + hc + ' ' + posture + (moving ? ' walking' : '') + ' at ' + gunY + ', ' + gunP + ': joint ' + Math.floor(i / 3) + ' differs');
    }
  } finally { SD.on = was; }
  assert.ok(n === 192, n + ' poses');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

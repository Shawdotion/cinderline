/* On the plate 7.256: a stock in his shoulder rests on his carrier, not in it (ragdoll.ts restOnCarrier, REST.on). Shape and
   direction, over rifles and machine guns, standing and crouching, still and on the step, at every corner of the aim's
   square (the gun's weight, gunY and gunP):
   - at the high ready and on his sights the stock as it is drawn lies no more than a millimetre into his trunk or carrier;
     switched off, the stock lies in his plate past the clearance's margin, as it did
   - and so the clearance turns nothing off his aim; switched off, it turns the rifle degrees off it, as it did
   - what moves is his shoulders, arms and gun together, by the same few millimetres: his aim, his grip and the butt in his
     shoulder are as his hold gave them, his hips, chest and feet where they were
   - nothing changes where his gun is not in his shoulder with him aiming (the low ready, the port, the patrol carry, lying)
   node tests/test-onplate-7256.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const RD = CinderRagdoll, J = RD.J, CL = RD.CLEAR, REST = RD.REST || { on: true };
const tests = []; const test = (n, f) => tests.push([n, f]);
const P = (o, j) => [o[j * 3], o[j * 3 + 1], o[j * 3 + 2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => len(sub(a, b));
const nrm = (a) => { const l = len(a) || 1; return a.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const BUILD = { h: 1, w: 1, lean: 0, stride: 1, stance: 1, feet: 0, seed: 1, rate: 1, steady: 1, quick: 1 };
const ROLE = { m4a1: 'RIFLE', ak74: 'RIFLE', svd: 'RIFLE', m240b: 'MG', pkm: 'MG' };
const CORNERS = [[0, 0], [.12, .06], [.12, -.06], [-.12, .06], [-.12, -.06]];
const cm = (v) => (v * 100).toFixed(2) + ' cm';
function pose(o) {
  const out = new Float32Array(64 * 3), id = o.weaponId, gp = o.step;
  RD.livingPose(out, Object.assign({ x: 0, y: 0, g: 0, facing: 0, posture: 'stand', moving: gp != null, pace: 'walk', phase: gp || 0, aiming: true, weapon: ROLE[id], weaponId: id,
    hc: 'high', build: BUILD, gait: { p: gp || 0 }, strideScale: gp != null ? 1 : 0, gunY: 0, gunP: 0, life: { t: 0, seed: 1, rate: 1.6, sway: 0 } }, o));
  return out;
}
const withRest = (on, f) => { const was = REST.on; REST.on = on; try { return f(); } finally { REST.on = was; } };
function* sweep(hcs) {
  for (const hc of hcs) for (const weaponId of Object.keys(ROLE)) for (const posture of ['stand', 'crouch']) for (const step of [null, .125, .375, .625, .875]) for (const [gunY, gunP] of CORNERS)
    yield { hc, weaponId, posture, step, gunY, gunP, what: weaponId + ' ' + hc + ' ' + posture + ' ' + (step == null ? 'still' : 'step ' + step) + ' at ' + gunY + ', ' + gunP };
}
/* the drawn stock and the rest of the gun (RD.capsOf, laid as the clearance lays them, from the stock's heel on) against his
   trunk and carrier (the standard man's, RD.trunkStd: his front and back plates, his cummerbund, his trunk below them),
   worked here on their own: the deepest overlap, m */
function segSeg(p, q, r, s) {
  const d1 = sub(q, p), d2 = sub(s, r), w = sub(p, r), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, w); let S = 0, t = 0;
  if (a <= 1e-12 && e <= 1e-12) { } else if (a <= 1e-12) { t = Math.min(1, Math.max(0, f / e)); } else {
    const c = dot(d1, w); if (e <= 1e-12) { S = Math.min(1, Math.max(0, -c / a)); } else {
      const b = dot(d1, d2), den = a * e - b * b; S = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * S + f) / e;
      if (t < 0) { t = 0; S = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; S = Math.min(1, Math.max(0, (b - c) / a)); } } }
  return { d: dist(p.map((v, i) => v + d1[i] * S), r.map((v, i) => v + d2[i] * t)), t };
}
function inCarrier(p, id) {
  const pel = P(p, J.pelvis), up = nrm(sub(P(p, J.chest), pel)), tl = dist(P(p, J.chest), pel);
  let l = sub(P(p, J.lSh), P(p, J.rSh)); const dd = dot(l, up); l = nrm(l.map((c, i) => c - up[i] * dd)); const f = cross(up, l);
  const at = (F, L, U) => [0, 1, 2].map((i) => pel[i] + f[i] * F + l[i] * L + up[i] * U), TR = RD.trunkStd(), V = TR.vest, top = V ? V.from : 1, body = [];
  if (V) for (const q of V.parts) body.push([at(q[0], q[1], tl * q[4]), at(q[0], q[1], tl * q[5]), q[2], q[3]]);
  body.push([pel, at(0, 0, tl * top), TR.mid[0] / 2, (TR.mid[0] + (TR.mid[1] - TR.mid[0]) * top) / 2]);
  for (const L of [TR.spread, -TR.spread]) body.push([at(0, L, 0), at(0, L, tl * top), TR.side[0] / 2, (TR.side[0] + (TR.side[1] - TR.side[0]) * top) / 2]);
  const c = RD.capsOf(RD.modelOf(ROLE[id], id).key), b = P(p, J.butt), a = nrm(sub(P(p, J.muzzle), b)), G = RD.gunFrame(a[0], a[1], a[2], 0);
  let worst = -1;
  for (let i = 0; i + 4 < c.length; i += 5) {
    const t0 = Math.max(c[i], CL.stock), t1 = c[i + 1]; if (t1 <= t0) continue;
    const o = [0, 1, 2].map((j) => -G[3 + j] * c[i + 3] - G[j] * c[i + 4]), A = [0, 1, 2].map((j) => b[j] + a[j] * t0 + o[j]), B = [0, 1, 2].map((j) => b[j] + a[j] * t1 + o[j]);
    for (const [r0, r1, ra, rb] of body) { const s = segSeg(A, B, r0, r1); worst = Math.max(worst, c[i + 2] + ra + (rb - ra) * s.t - s.d); }
  }
  return worst;
}
/* how far the clearance turns the gun off its line, as the drawing calls it for him (his gun as it is drawn) */
function turnedBy(p, id) {
  const ax = () => nrm(sub(P(p, J.muzzle), P(p, J.butt))), a0 = ax(), L = RD.gunOf(ROLE[id], id).len, key = RD.modelOf(ROLE[id], id).key;
  RD.clearPose(p, { L, aiming: true, tube: false, held: true, pack: true, facing: 0, caps: RD.capsOf(key), grip: !!RD.gripOf(ROLE[id], id), modelL: L });
  return Math.acos(Math.min(1, dot(a0, ax()))) * 180 / Math.PI;
}

test('at the high ready and on his sights the drawn stock rests on his carrier, not in it', () => {
  let worst = -1, w = '', past = 0, n = 0;
  for (const o of sweep(['high', 'aim'])) { const d = inCarrier(pose(o), o.weaponId); n++; if (d > worst) { worst = d; w = o.what; } }
  assert.ok(worst <= .001, 'the stock ' + cm(worst) + ' into his carrier (' + w + ')');
  withRest(false, () => { for (const o of sweep(['high'])) if (inCarrier(pose(o), o.weaponId) > CL.margin) past++; });
  assert.ok(!RD.REST || past > 0, 'switched off, no stock lay in his plate past the clearance\'s margin: the test no longer sees the old pose');
  console.log('     ' + n + ' poses: the deepest ' + cm(Math.max(0, worst)) + ' (' + w + '); switched off, ' + past + ' lay past the ' + cm(CL.margin) + ' margin');
});

test('and the clearance turns nothing off his aim', () => {
  let worst = 0, w = '', off = 0, offWorst = 0;
  for (const o of sweep(['high', 'aim'])) { const t = turnedBy(pose(o), o.weaponId); if (t > worst) { worst = t; w = o.what; } }
  assert.ok(worst <= .5, 'the clearance turned the gun ' + worst.toFixed(2) + ' degrees (' + w + ')');
  withRest(false, () => { for (const o of sweep(['high'])) { const t = turnedBy(pose(o), o.weaponId); if (t > .5) off++; offWorst = Math.max(offWorst, t); } });
  assert.ok(!RD.REST || off > 0, 'switched off, the clearance turned nothing: the test no longer sees the old pose');
  console.log('     turned at most ' + worst.toFixed(2) + ' deg; switched off, ' + off + ' turned past 0.5, worst ' + offWorst.toFixed(1));
});

test('his shoulders, arms and gun ride up off it together; his aim, grip and hips as they were', () => {
  const UP = [J.lSh, J.rSh, J.lEl, J.rEl, J.lHa, J.rHa, J.butt, J.muzzle], STAY = [J.pelvis, J.chest, J.lHi, J.rHi, J.lKn, J.rKn, J.lFo, J.rFo];
  let moved = 0, most = 0;
  for (const o of sweep(['high', 'aim'])) {
    const p1 = pose(o), p0 = withRest(false, () => pose(o)), v = sub(P(p1, J.butt), P(p0, J.butt)), m = len(v);
    for (const j of UP) assert.ok(dist(sub(P(p1, j), P(p0, j)), v) < 1e-5, o.what + ': joint ' + j + ' did not move with the gun');
    for (const j of STAY) assert.ok(dist(P(p1, j), P(p0, j)) < 1e-6, o.what + ': joint ' + j + ' moved');
    if (m > 1e-5) { moved++; most = Math.max(most, m); }
  }
  assert.ok(!RD.REST || moved > 0, 'nothing rode up');
  /* (Openings 7.411) 1.2 cm, where it was 1: with a long rifle his left shoulder goes forward with his hand to its guard, which turns
     his chest and the plate on it 7 degrees under the stock; the most is 1.1 cm, an SVD's at the high ready on one step */
  assert.ok(most < .012, 'his shoulders and gun went ' + cm(most) + ' to rest it: more than a stock lies in a plate');
  console.log('     ' + moved + ' poses rode up, at most ' + cm(most));
});

test('nothing changes where his gun is not in his shoulder with him aiming', () => {
  for (const id of ['m4a1', 'ak74', 'm240b']) for (const [hc, aiming, posture] of [['low', false, 'stand'], ['low', false, 'crouch'], ['port', false, 'stand'], ['patrol', false, 'stand'], ['aim', true, 'prone']])
    for (const [gunY, gunP] of CORNERS) {
      const o = { weaponId: id, hc, aiming, posture, gunY, gunP }, p1 = pose(o), p0 = withRest(false, () => pose(o));
      for (let i = 0; i < p1.length; i++) assert.equal(p1[i], p0[i], id + ' ' + hc + ' ' + posture + ' at ' + gunY + ', ' + gunP + ': joint ' + Math.floor(i / 3) + ' changed');
    }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

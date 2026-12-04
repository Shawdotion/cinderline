/* Clearance 7.127: nothing drawn through anything, and each foot on the ground under it (ragdoll.js clearPose, gunFrame,
   plantFeet; gl-world.js draws with them, the trunk and the vest the shape they read, and the men at their true depth).
   Shape and direction:
   - over a sweep of weapons, stances, carries and strides, far fewer poses have the gun, its magazine or an arm a
     centimetre into the body with the pass than without, and a rifleman's hardly any
   - the pass keeps both bones of each arm their length, leaves a hand on the gun on the gun, and a shouldered stock in
     the shoulder
   - an upright rifle's magazine faces away from his chest whichever way it leans by a few degrees; a rifle near level is
     framed exactly as it was
   - through a stride the elbows it turns do not jump from one frame to the next
   - on a 20 degree bank both feet are their ankle's height over their own ground, the bones their length, the body
     sunk no more than the downhill leg needs; on level ground nothing moves at all
   - switched off (CLEAR.on, FEET.on), nothing moves
   node tests/test-clearance-7127.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const RD = CinderRagdoll, J = RD.J, S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);

const P = (o, j) => [o[j * 3], o[j * 3 + 1], o[j * 3 + 2]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const BUILD = { h: 1, w: 1, lean: 0, stride: 1, stance: 1, feet: 0, seed: 1, rate: 1, steady: 1, quick: 1 };
function pose(o) {
  const out = new Float32Array(64 * 3);
  RD.livingPose(out, Object.assign({ x: 0, y: 0, g: 0, facing: 0, posture: 'stand', moving: false, pace: 'walk', phase: 0, aiming: false, weapon: 'rifle', weaponId: 'm4a1',
    hc: 'low', build: BUILD, gait: { p: o.gp || 0 }, strideScale: o.moving ? 1 : 0, gunY: 0, gunP: 0, life: { t: 0, seed: 1, rate: 1.6, sway: 0 } }, o));
  return out;
}
const opts = (o, x) => Object.assign({ L: RD.gunOf(o.weapon || 'rifle', o.weaponId || 'm4a1').len, aiming: o.hc === 'aim' || o.hc === 'high', tube: false, held: true, pack: true, facing: 0 }, x || {});
/* (Dressed) the arm as thick as clearPose now keeps it out of things when handed no man's limbs (ragdoll.ts dressed()): the
   dressed standard man's upper arm (kit.ts S.limbsOf, issue) at seven tenths of the way to his elbow, as armPen reads it.
   It had been the old figure's 5 cm (CLEAR.upper): measured thinner than it is drawn and kept, a sleeve lying in the vest
   by up to the difference went uncounted. */
const LIM = S.limbsOf(S.bodySizeModel.standard, 'issue', { thigh: [0, 0], shin: [0, 0], upper: [0, 0], fore: [0, 0], foreBare: [0, 0], neck: 0, hips: 0 });
const RU = (LIM.upper[0] + (LIM.upper[1] - LIM.upper[0]) * .7) / 2;
/* the overlaps clearPose reads, measured independently: the gun ahead of its stock and each arm's outer part against the
   vest's round segments (TRUNK_SHAPE: (Side on) its parts, two to a plate and the cummerbund's two), as drawn; a part
   tapered (the cummerbund) at its radius where it is nearest (SEG_T: how far along the second segment seg2's point is) */
let SEG_T = 0;
function seg2(p1, q1, p2, q2) {
  const d1 = [q1[0] - p1[0], q1[1] - p1[1], q1[2] - p1[2]], d2 = [q2[0] - p2[0], q2[1] - p2[1], q2[2] - p2[2]], r = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s = 0, t = 0;
  if (a > 1e-12 && e > 1e-12) { const c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b; s = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); } }
  SEG_T = t;
  return dist([p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s], [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t]);
}
function vest(o) {
  const V = RD.TRUNK_SHAPE.vest, pel = P(o, J.pelvis), ch = P(o, J.chest), tl = dist(ch, pel), up = ch.map((c, i) => (c - pel[i]) / tl);
  let l = P(o, J.lSh).map((c, i) => c - P(o, J.rSh)[i]); const d = l[0] * up[0] + l[1] * up[1] + l[2] * up[2]; l = l.map((c, i) => c - up[i] * d); const ll = Math.hypot(...l); l = l.map((c) => c / ll);
  const f = [l[1] * up[2] - l[2] * up[1], l[2] * up[0] - l[0] * up[2], l[0] * up[1] - l[1] * up[0]], at = (F, L, U) => pel.map((c, i) => c + f[i] * F + l[i] * L + up[i] * U);
  return V.parts.map((q) => [at(q[0], q[1], tl * q[4]), at(q[0], q[1], tl * q[5]), q[2], q[3]]);
}
function worst(o, aiming) {
  const vs = vest(o), b = P(o, J.butt), m = P(o, J.muzzle), L = dist(b, m), s0 = b.map((c, i) => c + (m[i] - c) / L * .1);
  let w = 0;
  for (const [p, q, r0, r1] of vs) { const d = seg2(s0, m, p, q); w = Math.max(w, .025 + r0 + (r1 - r0) * SEG_T - d); }
  for (const [sh, el] of [[J.lSh, J.lEl], [J.rSh, J.rEl]]) {
    const S0 = P(o, sh), E = P(o, el), a = S0.map((c, i) => c + (E[i] - c) * .4);
    for (const [p, q, r0, r1] of vs) { const d = seg2(a, E, p, q); w = Math.max(w, RU + r0 + (r1 - r0) * SEG_T - d - RD.CLEAR.soft); }
  }
  return w;
}
const SWEEP = [];
for (const weaponId of ['m4a1', 'ak74', 'g3', 'svd']) for (const posture of ['stand', 'crouch']) for (const hc of ['aim', 'high', 'port', 'low', 'patrol'])
  for (const [moving, gp] of [[false, 0], [true, .125], [true, .375], [true, .625], [true, .875]]) for (const gunY of [0, .12, -.12])
    SWEEP.push({ weaponId, weapon: 'rifle', posture, hc, aiming: hc === 'aim' || hc === 'high', moving, gp, phase: gp, pace: 'walk', gunY, gunP: gunY / 2 });

test('a rifleman\'s gun and arms out of his vest: far fewer poses a centimetre in with the pass, and hardly any', () => {
  let before = 0, after = 0;
  for (const o of SWEEP) {
    const p = pose(o); if (worst(p, o.aiming) > .01) before++;
    RD.clearPose(p, opts(o)); if (worst(p, o.aiming) > .01) after++;
  }
  assert.ok(before > SWEEP.length * .15, 'before: ' + before + ' of ' + SWEEP.length);
  assert.ok(after < before * .15 && after < SWEEP.length * .03, 'after: ' + after + ' of ' + SWEEP.length + ' (before ' + before + ')');
});
test('the pass keeps each arm\'s bones their length, a hand on the gun on it, and a shouldered stock in his shoulder', () => {
  const bones = (o) => [[J.lSh, J.lEl], [J.lEl, J.lHa], [J.rSh, J.rEl], [J.rEl, J.rHa]].map(([a, b]) => dist(P(o, a), P(o, b)));
  const onGun = (o, h) => seg2(P(o, J.butt), P(o, J.muzzle), P(o, h), P(o, h));
  let moved = 0;
  for (const o of SWEEP) {
    const p = pose(o), b0 = bones(p), butt0 = P(p, J.butt), on0 = [J.lHa, J.rHa].map((h) => onGun(p, h) < RD.CLEAR.hold);
    RD.clearPose(p, opts(o));
    const b1 = bones(p);
    for (let i = 0; i < 4; i++) assert.ok(Math.abs(b0[i] - b1[i]) < 2e-3, o.weaponId + ' ' + o.hc + ' bone ' + i + ' ' + b0[i].toFixed(3) + ' to ' + b1[i].toFixed(3));
    [J.lHa, J.rHa].forEach((h, i) => { if (on0[i]) assert.ok(onGun(p, h) < RD.CLEAR.hold + .01, o.weaponId + ' ' + o.hc + ' hand ' + i + ' off the gun by ' + onGun(p, h).toFixed(3)); });
    if (o.aiming) assert.ok(dist(butt0, P(p, J.butt)) < 1e-6, 'the stock left his shoulder');
    if (dist(butt0, P(p, J.butt)) > 1e-6) moved++;
  }
  assert.ok(moved > 0, 'nothing was ever moved');
});
test('an upright rifle\'s magazine faces away from his chest however it leans; a rifle near level is framed as it was', () => {
  /* he faces east (+x): away from his chest is +x. drawWeapon's magazine hangs along -u (u = s x a, its top) */
  for (const lean of [-.25, -.12, 0, .12, .25]) for (const side of [-.2, 0, .2]) {
    const a = [Math.sin(lean), Math.sin(side), 1], l = Math.hypot(...a), ax = a[0] / l, ay = a[1] / l, az = a[2] / l;
    const G = RD.gunFrame(ax, ay, az, 0);
    assert.ok(-G[3] > .5, 'lean ' + lean + ', ' + side + ': the magazine toward ' + (-G[3]).toFixed(2));
  }
  /* near level (within 44 degrees of it), exactly the frame it had: the right side square to the axis in the horizontal.
     (Right-handed 7.234) In this world (x east, y south) a gun's right is its axis turned toward +y: (-ay, ax)/h. It had
     been (ay, -ax)/h, the gun's left, and every gun was drawn as its own mirror image */
  for (const [x, y, z] of [[1, 0, 0], [.8, .3, -.2], [-.5, .7, .3], [.6, -.6, -.5]]) {
    const l = Math.hypot(x, y, z), ax = x / l, ay = y / l, az = z / l, h = Math.hypot(ax, ay);
    if (h < .7) continue;
    const G = RD.gunFrame(ax, ay, az, 1.3);
    assert.ok(Math.abs(G[0] + ay / h) < 1e-9 && Math.abs(G[1] - ax / h) < 1e-9 && Math.abs(G[2]) < 1e-9, 'level frame changed');
  }
});
test('through a stride the elbows it turns do not jump from frame to frame', () => {
  const mem = { ang: [0, 0], slide: [0, 0] }, prev = [null, null];
  let most = 0;
  for (let i = 0; i < 120; i++) {
    const gp = (i / 60 * .9) % 1, o = { weaponId: 'g3', weapon: 'rifle', hc: 'low', moving: true, gp, phase: gp, pace: 'walk', gunY: .1 * Math.sin(i / 9), gunP: .05 * Math.sin(i / 7) };
    const p = pose(o); RD.clearPose(p, opts(o, { mem }));
    [J.lEl, J.rEl].forEach((e, k) => { const E = P(p, e); if (prev[k]) most = Math.max(most, dist(E, prev[k])); prev[k] = E; });
  }
  assert.ok(most < .05, 'an elbow moved ' + (most * 100).toFixed(1) + ' cm in a sixtieth of a second');
});
test('on a 20 degree bank each foot is its height over its own ground, the bones their length, the body sunk only as needed', () => {
  const t = Math.tan(20 * Math.PI / 180), ground = (x, y) => y * t;
  for (const [posture, moving, gp] of [['stand', false, 0], ['stand', true, .1], ['crouch', false, 0]]) {
    const p = pose({ posture, moving, gp, phase: gp }), flat = pose({ posture, moving, gp, phase: gp });
    const legs = (o) => [[J.lHi, J.lKn], [J.lKn, J.lFo], [J.rHi, J.rKn], [J.rKn, J.rFo]].map(([a, b]) => dist(P(o, a), P(o, b)));
    const L0 = legs(p), sink = RD.plantFeet(p, 0, ground, 1), L1 = legs(p);
    for (let i = 0; i < 4; i++) assert.ok(Math.abs(L0[i] - L1[i]) < 1e-3, posture + ' leg bone ' + i);
    for (const f of [J.lFo, J.rFo]) {
      const over = P(p, f)[2] - ground(P(p, f)[0], P(p, f)[1]), was = P(flat, f)[2];
      assert.ok(Math.abs(over - was) < .01, posture + ' foot ' + f + ': ' + over.toFixed(3) + ' over its ground, ' + was.toFixed(3) + ' on the level');
    }
    assert.ok(sink >= 0 && sink <= RD.FEET.sink, 'sink ' + sink);
  }
  const p = pose({ moving: true, gp: .3, phase: .3 }), q = p.slice();
  assert.equal(RD.plantFeet(q, 0, () => 0, 1), 0);
  assert.deepEqual(Array.from(q), Array.from(p), 'level ground: nothing moves');
});
test('switched off, nothing moves', () => {
  const o = SWEEP.find((x) => x.hc === 'port' && x.gunY), p = pose(o), q = p.slice();
  RD.CLEAR.on = false; RD.FEET.on = false;
  try {
    assert.equal(RD.clearPose(q, opts(o)), 0); assert.equal(RD.plantFeet(q, 0, (x, y) => y, 1), 0);
    assert.deepEqual(Array.from(q), Array.from(p));
  } finally { RD.CLEAR.on = true; RD.FEET.on = true; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok  ' + n); } catch (e) { failed++; console.log('  FAIL ' + n + '\n       ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

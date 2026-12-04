/* Gunners 7.131: a machine-gunner's and an RPG gunner's own holds (ragdoll.js gunnerHand, gunnerSite, swingAt; the RPG's
   ride with his shoulder in reflexPose; gl-world.js draws the M240B's carrying handle). Shape and direction:
   - the M240B's support hand where the gun's weight is borne: under the box with the gun up at his shoulder (his forearm
     under the box, not through it), on the feed cover at his hip, on the stock lying behind the bipod, and carried at his
     side by the handle, the gun level and clear of his leg
   - a PKM, whose box hangs on its right, keeps its support hand on the fore-end
   - the gun's weight turns a launcher about where it lies on his shoulder, a gun carried by its handle about the handle,
     anything else about the grip, as before
   - startled, a launcher rides with his shoulder and his head ducks away from it; the forearm over his eyes lies across
     the front of his helmet, not in it
   - both pose paths (the switch S.speedDraw) give the same pose to the bit for every gunner's carry
   node tests/test-gunners-7131.cjs   (TREE=<dir> for another tree) */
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
function pose(o) {
  const out = new Float32Array(64 * 3);
  RD.livingPose(out, Object.assign({ x: 0, y: 0, g: 0, facing: 0, posture: 'stand', moving: false, pace: 'walk', phase: 0, aiming: false, weapon: 'MG', weaponId: 'm240b',
    hc: 'patrol', build: BUILD, gait: { p: 0 }, strideScale: 0, gunY: 0, gunP: 0, life: { t: 0, seed: 1, rate: 1.6, sway: 0 } }, o));
  return out;
}
/* closest distance between segments p1-q1 and p2-q2 (Ericson 5.1.9) */
function seg2(p1, q1, p2, q2) {
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s = 0, t = 0;
  if (a > 1e-12 && e <= 1e-12) s = Math.min(1, Math.max(0, -dot(d1, r) / a));   // to a point
  else if (a > 1e-12) { const c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b; s = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); } }
  return dist([p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s], [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t]);
}
/* the gun's frame and a point on it [along, over, left], as gunnerHand and drawWeapon have it */
function onGun(o, t, up, left) {
  const b = P(o, J.butt), m = P(o, J.muzzle), L = dist(b, m), a = sub(m, b).map((c) => c / L), G = RD.gunFrame(a[0], a[1], a[2], 0);
  return [0, 1, 2].map((i) => b[i] + a[i] * t + G[3 + i] * up - G[i] * left);
}
/* the M240B's box as drawn (MODELS m240b D_(.46, .1, .075, ..., .07): a round segment 7.5 cm thick at 46 cm along the gun,
   hanging from 1.5 to 11.5 cm under the bore, 7 cm to its left), and the left forearm short of the hand by 9 cm, as the
   clearance reads them */
const boxOf = (o) => [onGun(o, .46, -.015, .07), onGun(o, .46, -.115, .07)];
function forearmToBox(o) {
  const [b0, b1] = boxOf(o), E = P(o, J.lEl), H = P(o, J.lHa), fl = dist(E, H), f1 = H.map((c, i) => c + (E[i] - c) * Math.min(.09 / fl, .45));
  return seg2(E, f1, b0, b1) - .0375 - .0425;
}

test('the M240B\'s support hand: under the box up at his shoulder, on the feed cover at his hip, on the stock lying down', () => {
  for (const [posture, hc, aiming] of [['stand', 'aim', true], ['stand', 'high', true], ['crouch', 'aim', true], ['stand', 'low', false]]) {
    const o = pose({ posture, hc, aiming }), H = P(o, J.lHa), want = onGun(o, .46, -.155, .07);
    assert.ok(dist(H, want) < .01, posture + ' ' + hc + ': the hand ' + dist(H, want).toFixed(3) + ' m from under the box');
    assert.ok(forearmToBox(o) > 0, posture + ' ' + hc + ': the forearm ' + (-forearmToBox(o) * 100).toFixed(1) + ' cm into the box');
    if (aiming) assert.ok(P(o, J.lEl)[2] < H[2], posture + ' ' + hc + ': the elbow is under the hand, the palm bearing the gun from below');
  }
  const hip = pose({ hc: 'patrol' }), top = onGun(hip, .38, .075, .02);
  assert.ok(dist(P(hip, J.lHa), top) < .01, 'at the hip, on the feed cover: ' + dist(P(hip, J.lHa), top).toFixed(3));
  assert.ok(forearmToBox(hip) > 0, 'at the hip, the forearm clear of the box');
  const prone = pose({ posture: 'prone', hc: 'aim', aiming: true }), stock = onGun(prone, .15, .055, .01);
  assert.ok(dist(P(prone, J.lHa), stock) < .01, 'prone, on the stock: ' + dist(P(prone, J.lHa), stock).toFixed(3));
  /* 7.127's hold reached for the fore-end at 0.62 m and stopped at the box, the forearm beside it */
  const bones = (o) => [dist(P(o, J.lSh), P(o, J.lEl)), dist(P(o, J.lEl), P(o, J.lHa))];
  for (const o of [hip, prone, pose({ hc: 'aim', aiming: true })]) for (const b of bones(o)) assert.ok(b > .25 && b < .4, 'a bone ' + b.toFixed(3));
});
test('carried at his side by its handle, level, the box clear of his leg', () => {
  const o = pose({ hc: 'trail', moving: true, pace: 'run', strideScale: 1, gait: { p: .3 } }), b = P(o, J.butt), m = P(o, J.muzzle);
  const handle = onGun(o, .68, .095, 0);   // the hand round the bar, its middle 2 cm over it
  assert.ok(dist(P(o, J.rHa), handle) < .025, 'the right hand on the handle: ' + dist(P(o, J.rHa), handle).toFixed(3));
  const pitch = Math.asin((m[2] - b[2]) / dist(b, m));
  assert.ok(Math.abs(pitch) < .1, 'level: ' + pitch.toFixed(3) + ' rad');
  const [b0, b1] = boxOf(o);
  for (const [hi, kn] of [[J.rHi, J.rKn], [J.lHi, J.lKn]]) assert.ok(seg2(b0, b1, P(o, hi), P(o, kn)) > .0375 + .065, 'the box in his thigh');
});
test('a PKM, its box on its right, keeps its support hand on the fore-end', () => {
  const o = pose({ weaponId: 'pkm', hc: 'aim', aiming: true });
  assert.ok(seg2(P(o, J.butt), P(o, J.muzzle), P(o, J.lHa), P(o, J.lHa)) < .07, 'on the gun\'s line');
});
test('the gun\'s weight turns a launcher about where it lies on his shoulder, a gun on its handle about the handle', () => {
  const at = (o, t) => { const b = P(o, J.butt), m = P(o, J.muzzle), L = dist(b, m); return b.map((c, i) => c + (m[i] - c) / L * t); };
  for (const [o, t, what] of [[{ weapon: 'AT', weaponId: 'rpg7', hc: 'aim', aiming: true }, RD.GUNS.rpg7.sh, 'the RPG-7 on his shoulder'],
    [{ hc: 'trail', moving: true, strideScale: 1 }, RD.GUNS.m240b.hold.handle[0], 'the M240B by its handle'],
    /* (Drawn 7.135) a rifle about his fist on its drawn pistol grip (ragdoll.js gripHand), 7 cm under the bore, which
       stays put: the bore point over it at GUNS grip now moves (1.5 cm here), as the fist did when the gun turned about it.
       (In the shoulder 7.243) held at the port; on his sights its stock is in his shoulder, where it stays (the yaw turns
       his upper body with it: the butt measured against his shoulders and chest) */
    [{ weapon: 'RIFLE', weaponId: 'm4a1', hc: 'port' }, null, 'a rifle in his hand at the port'],
    [{ weapon: 'RIFLE', weaponId: 'm4a1', hc: 'aim', aiming: true }, 'shoulder', 'a rifle on his sights, its butt in his shoulder']]) {
    const still = pose(o), swung = pose(Object.assign({ gunY: .3, gunP: .1 }, o));
    const piv = (q) => t == null ? P(q, J.rHa) : t === 'shoulder' ? [J.rSh, J.lSh, J.chest].map((j) => dist(P(q, J.butt), P(q, j))) : at(q, t);
    assert.ok(dist(piv(still), piv(swung)) < .002, what + ': its pivot moved ' + dist(piv(still), piv(swung)).toFixed(4));
    assert.ok(dist(P(still, J.muzzle), P(swung, J.muzzle)) > .05, what + ': it swung');
  }
});
test('startled, a launcher rides with his shoulder; his head ducks away from it; the forearm over his eyes is clear of his helmet', () => {
  const g = RD.GUNS.rpg7, st = { t0: 0, T: .6, s: 1, kind: 'blast', shield: false, arm: null };
  const o = pose({ weapon: 'AT', weaponId: 'rpg7', hc: 'aim', aiming: true }), q = o.slice();
  RD.reflexPose(q, st, .2, 0, 0, g.sh);
  const rel = (p, j) => sub(P(p, J.butt), P(p, j)), d = dist(rel(o, J.rSh), rel(q, J.rSh)), dz = P(q, J.muzzle)[2] - P(o, J.muzzle)[2];
  assert.ok(d < .002, 'the tube left his shoulder by ' + d.toFixed(4));
  assert.ok(dz > 0, 'the muzzle dipped ' + dz.toFixed(3));
  /* (Right-handed 7.234) facing east his left is -y in this world (y runs south); +y, the mirror's left, was his right */
  assert.ok(P(q, J.head)[1] < P(o, J.head)[1] - .02, 'his head did not go to his left, away from the tube');
  const shield = { t0: 0, T: .55, s: .7, kind: 'blast', shield: true, arm: [1, .3] };
  for (const [weapon, weaponId, rest] of [['RIFLE', 'm4a1', 0], ['MG', 'm240b', 0], ['AT', 'rpg7', g.sh]]) {
    const r = pose({ weapon, weaponId, hc: 'patrol' }); RD.reflexPose(r, shield, .5, 0, 0, rest);
    const E = P(r, J.lEl), H = P(r, J.lHa), fl = dist(E, H), f1 = H.map((c, i) => c + (E[i] - c) * Math.min(.09 / fl, .45));
    const into = RD.CLEAR.head + RD.CLEAR.fore - seg2(E, f1, P(r, J.head), P(r, J.head));
    assert.ok(into < .01, weaponId + ': the forearm ' + (into * 100).toFixed(1) + ' cm into his helmet');
  }
});
test('both pose paths give the same pose to the bit for every gunner\'s carry', () => {
  const A = new Float32Array(RD.JOINTS * 3), B = new Float32Array(RD.JOINTS * 3), ua = new Uint32Array(A.buffer), ub = new Uint32Array(B.buffer);
  let n = 0, diff = 0;
  for (const [weapon, weaponId] of [['MG', 'm240b'], ['MG', 'm249'], ['MG', 'pkm'], ['AT', 'rpg7']]) for (const posture of ['stand', 'crouch', 'prone'])
    for (const [moving, pace] of [[false, 'walk'], [true, 'run'], [true, 'sprint']]) for (const hc of [null, 'aim', 'high', 'low', 'patrol', 'port', 'trail'])
      for (const gunY of [0, -.45]) {
        const a = { x: 3, y: 4, g: 0, facing: .7, posture, moving, pace, phase: .3, aiming: hc === 'aim' || hc === 'high', weapon, weaponId, build: null, gait: { p: .3 },
          strideScale: moving ? 1 : 0, life: { t: 5, seed: 2, rate: 1.5, sway: .01 }, hc, gunY, gunP: gunY / 2 };
        A.fill(7); B.fill(7); S.speedDraw.on = false; RD.livingPose(A, a); S.speedDraw.on = true; RD.livingPose(B, a); n++;
        for (let k = 0; k < ua.length; k++) if (ua[k] !== ub[k]) { diff++; break; }
      }
  S.speedDraw.on = true;
  assert.equal(diff, 0, diff + ' of ' + n + ' poses differ');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok  ' + n); } catch (e) { failed++; console.log('  FAIL ' + n + '\n       ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

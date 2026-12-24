/* Drawn 7.135: one model of each gun, drawn and held and cleared alike (ragdoll.js MODELS, gripOf, gripHand, capsOf,
   gunCaps, gunDeep; gl-world.js draws ragdoll.js's MODELS and gives clearPose the parts). Shape and direction:
   - one table: the page draws the parts the pose and the clearance read (gl-world.js has none of its own)
   - the firing hand on the model's own pistol grip, halfway down it, wherever the gun is up or held before him; at the
     trail his fist round the gun's body where the grip meets it, his forearm clear of the receiver; at the port the gun
     where it was and the hand out on its grip
   - the clearance reads each drawn part at its own width: a forearm in the drawn stock, which the 5 cm stick on the bore
     reads clear, is taken out; an RPG's warhead past the muzzle joint is taken out of his head
   - a hand under a gunner's box moves with the gun the clearance moves; a hand on the drawn grip stays on it
   - both pose paths (the switch S.speedDraw) give the same pose to the bit for every carry of a rifle and a gunner
   node tests/test-drawn-7135.cjs   (TREE=<dir> for another tree) */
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
const ROLE = { m4a1: 'rifle', ak74: 'rifle', svd: 'rifle', shotgun: 'rifle', m240b: 'MG', pkm: 'MG', rpg7: 'AT' };
function pose(o) {
  const out = new Float32Array(64 * 3), id = o.weaponId || 'm4a1';
  RD.livingPose(out, Object.assign({ x: 0, y: 0, g: 0, facing: 0, posture: 'stand', moving: false, pace: 'walk', phase: 0, aiming: false, weapon: ROLE[id], weaponId: id,
    hc: 'patrol', build: BUILD, gait: { p: 0 }, strideScale: 0, gunY: 0, gunP: 0, life: { t: 0, seed: 1, rate: 1.6, sway: 0 } }, o));
  return out;
}
/* closest distance between segments p1-q1 and p2-q2 (Ericson 5.1.9) */
function seg2(p1, q1, p2, q2) {
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s = 0, t = 0;
  if (a > 1e-12 && e <= 1e-12) s = Math.min(1, Math.max(0, -dot(d1, r) / a));
  else if (a <= 1e-12 && e > 1e-12) t = Math.min(1, Math.max(0, f / e));
  else if (a > 1e-12) { const c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b; s = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); } }
  return dist([p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s], [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t]);
}
/* a point on the gun [along, under, left] as drawWeapon has it (P(t, dn, sd) = b + a t - u dn - s sd), and its parts */
function frame(o) { const b = P(o, J.butt), m = P(o, J.muzzle), L = dist(b, m), a = sub(m, b).map((c) => c / L), G = RD.gunFrame(a[0], a[1], a[2], 0); return { b, a, L, s: [G[0], G[1], G[2]], u: [G[3], G[4], G[5]] }; }
const onGun = (F, t, dn, sd) => [0, 1, 2].map((i) => F.b[i] + F.a[i] * t - F.u[i] * dn - F.s[i] * sd);
const modelL = (id) => (RD.GUNS[RD.modelOf(ROLE[id], id).key] || {}).len || RD.MODEL_LEN[RD.modelOf(ROLE[id], id).key] || RD.gunOf(ROLE[id], id).len;
/* the drawn long parts, each [from, to, radius] in the pose's metres along, from the stock's heel (10 cm) on */
function parts(o, id, from = .1) {
  const F = frame(o), key = RD.modelOf(ROLE[id], id).key, k = F.L / modelL(id);
  return RD.MODELS[key].filter((q) => !q.drop && q.spin == null).map((q) => [Math.max(q.a * k, from), q.b * k, q.w / 2, q.dn || 0, q.sd || 0]).filter((q) => q[1] > q[0])
    .map(([t0, t1, r, dn, sd]) => [onGun(F, t0, dn, sd), onGun(F, t1, dn, sd), r]);
}
/* how far an arm's forearm (short of its hand by 9 cm) is into the drawn gun, m (negative: clear by) */
function foreIn(o, id, side) {
  const E = P(o, side === 'r' ? J.rEl : J.lEl), H = P(o, side === 'r' ? J.rHa : J.lHa), fl = dist(E, H), f1 = H.map((c, i) => c + (E[i] - c) * Math.min(.09 / fl, .45));
  return Math.max(...parts(o, id).map(([a, b, r]) => r + .0425 - seg2(E, f1, a, b)));
}
/* where the firing hand holds the model's own pistol grip: halfway down it, the middle of the fist 2.5 cm to its right
   (side -1: to its left, his own side of a machine gun laid across his knees at the port) */
function gripMid(o, id, side = 1) {
  const G = RD.gripOf(ROLE[id], id), F = frame(o), k = F.L / G.L;
  return onGun(F, (G.at + G.lean * G.len * .5) * k, .015 + G.len * .5, G.sd - .025 * side);
}
/* what gl-world.js clearLiving gives clearPose: the gun's length as posed, its model's hanging part (magOfKey: the biggest
   drop, a long gun's grip by its butt left out), the model's parts and whether it has a grip of its own */
const clearArgs = (id, o) => {
  const g = RD.gunOf(ROLE[id], id), key = RD.modelOf(ROLE[id], id).key, F = frame(o), L = modelL(id);
  const drop = RD.MODELS[key].filter((q) => q.drop && (L <= .5 || q.at > .2)).sort((x, y) => y.len * y.w - x.len * x.w)[0];
  return { L: F.L, aiming: false, tube: g.cls === 'tube', sh: g.sh, held: true, pack: true, facing: 0, mag: drop ? [drop.at, drop.len, drop.lean || 0, drop.w, drop.sd || 0] : null,
    modelL: L, caps: RD.capsOf(key), grip: !!RD.gripOf(ROLE[id], id) };
};

test('one model of each gun: the page draws the parts the pose and the clearance read', () => {
  assert.ok(RD.MODELS && RD.MODELS.m4a1 && RD.MODELS.m240b && RD.MODELS.rpg7, 'ragdoll.js has the models');
  const glw = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8');
  assert.match(glw, /const MODELS\s*=\s*RD\.MODELS/, 'gl-world.js draws ragdoll.js\'s models');
  assert.ok(!/m4a1:\[W_\(/.test(glw), 'gl-world.js keeps no table of its own');
  const c = RD.capsOf('rpg7'), ends = [];
  for (let i = 0; i < c.length; i += 5) ends.push(c[i + 1]);
  assert.ok(Math.max(...ends) > 1.15, 'the RPG-7\'s warhead is read past its muzzle joint (0.95 m): ' + Math.max(...ends));
});

test('the firing hand on the model\'s own pistol grip, halfway down it', () => {
  for (const id of ['m4a1', 'ak74', 'svd', 'm240b', 'pkm']) for (const [hc, aiming] of [['aim', true], ['high', true], ['low', false], ['patrol', false]]) {
    const o = pose({ weaponId: id, hc, aiming }), H = P(o, J.rHa), want = gripMid(o, id), F = frame(o);
    assert.ok(dist(H, want) < .01, id + ' ' + hc + ': the hand ' + (dist(H, want) * 100).toFixed(1) + ' cm from the grip as drawn');
    const under = -dot(sub(H, F.b), F.u);
    assert.ok(under > .05, id + ' ' + hc + ': the hand ' + (under * 100).toFixed(1) + ' cm under the bore (the grip hangs from 1.5 cm to 10.5)');
  }
});

test('at the trail his fist is round the gun\'s body, his forearm clear of it; at the port the hand is out on the grip', () => {
  for (const id of ['m4a1', 'ak74', 'svd']) {
    const o = pose({ weaponId: id, hc: 'trail', moving: true, strideScale: 1, pace: 'sprint' }), F = frame(o), H = P(o, J.rHa), g = RD.gunOf(ROLE[id], id);
    /* on the bore at the grip, give or take the stride's bob, which lifts the gun and not the hand (as on 7.131) */
    const t = dot(sub(H, F.b), F.a), off = len(sub(sub(H, F.b), F.a.map((c) => c * t)));
    assert.ok(off < .025 && Math.abs(t - g.grip) < .025, id + ' trail: the fist ' + (off * 100).toFixed(1) + ' cm off the bore at ' + t.toFixed(2) + ' m');
    assert.ok(foreIn(o, id, 'r') < .01, id + ' trail: the forearm ' + (foreIn(o, id, 'r') * 100).toFixed(1) + ' cm into the gun as drawn');
    const p = pose({ weaponId: id, hc: 'port' });
    assert.ok(dist(P(p, J.rHa), gripMid(p, id)) < .01, id + ' port: the hand on the grip as drawn');
    const Fp = frame(p), ch = P(p, J.chest), along = dot(sub(ch, Fp.b), Fp.a), bore = len(sub(sub(ch, Fp.b), Fp.a.map((c) => c * along)));
    assert.ok(bore > .2, id + ' port: the gun ' + (bore * 100).toFixed(1) + ' cm before his chest (7.131: 22)');
  }
});

test('the clearance reads each drawn part: a forearm in the drawn gun is taken out', () => {
  /* an SVD carried across his chest at a sprint, its weight swung a little (0.12 rad): his forearm runs back along the
     receiver and the stock, drawn 5.2 and 4.5 cm thick, the stock 3 cm under the bore; the 5 cm stick on the bore reads it
     nearly clear. No sights at a sprint (the pose's own aiming, as gl-world.js gives it). (Side on) The stick against
     the parts round the old figure's trunk and carrier, where this was found (S.trunkModel off): his deeper carrier holds the
     gun farther out and the stick then leaves less of the forearm in it; the parts round the new one as well */
  /* (Openings) The case is an M110's now. The SVD's pistol grip was put where the rifle's is, 2 cm nearer its butt, and his
     forearm no longer lies along its receiver: the stick leaves 0.5 cm of it in the gun where it left 1.7. An M110 carried
     the same way still shows it (1.5 cm by the stick, none by the parts) */
  /* (Right-handed 7.234) the same swing for a man the right way round: out to his right (+0.12, as the world turns), where
     the mirrored man's -0.12 had been out to his left; measured, the two give the same numbers to the hundredth */
  const o0 = pose({ weaponId: 'm110', hc: 'aim', aiming: true, moving: true, strideScale: 1, pace: 'sprint', gunY: .15, gunP: -.12 });
  const stick = Float32Array.from(o0), drawn = Float32Array.from(o0), now = Float32Array.from(o0);
  const TM = S.trunkModel, was = TM && TM.on;
  if (TM) TM.on = false;
  try {
    RD.clearPose(stick, Object.assign(clearArgs('m110', o0), { caps: null, grip: false }));
    RD.clearPose(drawn, clearArgs('m110', o0));
  } finally { if (TM) TM.on = was; }
  RD.clearPose(now, clearArgs('m110', o0));
  assert.ok(foreIn(stick, 'm110', 'r') > .013, 'the stick leaves the forearm ' + (foreIn(stick, 'm110', 'r') * 100).toFixed(1) + ' cm into the gun as drawn');
  assert.ok(foreIn(drawn, 'm110', 'r') <= .01, 'the parts leave it ' + (foreIn(drawn, 'm110', 'r') * 100).toFixed(1) + ' cm in');
  assert.ok(dist(P(drawn, J.rHa), gripMid(drawn, 'm110')) < .01, 'and the hand still on the grip');
  assert.ok(foreIn(now, 'm110', 'r') <= .01 && dist(P(now, J.rHa), gripMid(now, 'm110')) < .01, 'round his own carrier the parts leave it ' + (foreIn(now, 'm110', 'r') * 100).toFixed(1) + ' cm in, the hand on the grip');
});

test('an RPG\'s warhead past the muzzle joint is taken out of his head', () => {
  const o = pose({ weaponId: 'rpg7', hc: 'port' }), F = frame(o), k = F.L / modelL('rpg7');
  /* his head put where the warhead is drawn (W_(.95, 1.08, .1)): 1.0 m along */
  const w = onGun(F, 1.0 * k, 0, 0);
  o[J.head * 3] = w[0] + .1; o[J.head * 3 + 1] = w[1]; o[J.head * 3 + 2] = w[2];
  const stick = Float32Array.from(o), drawn = Float32Array.from(o);
  RD.clearPose(stick, Object.assign(clearArgs('rpg7', o), { caps: null }));
  RD.clearPose(drawn, clearArgs('rpg7', o));
  const head = (q) => { const Fq = frame(q), a = onGun(Fq, .95 * k, 0, 0), b = onGun(Fq, 1.08 * k, 0, 0); return seg2(P(q, J.head), P(q, J.head), a, b) - .05 - .125; };
  assert.ok(head(stick) < -.01, 'the stick, ending at the muzzle joint, leaves the warhead ' + (-head(stick) * 100).toFixed(1) + ' cm in his head');
  assert.ok(head(drawn) > -.01, 'the parts leave it ' + (-head(drawn) * 100).toFixed(1) + ' cm in');
});

test('a hand under a gunner\'s box moves with the gun; the hand on the drawn grip stays on it', () => {
  const o = pose({ weaponId: 'm240b', hc: 'low' }), F = frame(o);
  /* the gun pushed 6 cm back into him: the clearance moves it out bodily, with every hand on it */
  for (const j of [J.butt, J.muzzle, J.lHa, J.rHa]) for (let i = 0; i < 3; i++) o[j * 3 + i] -= F.a[i] * 0 + (i === 0 ? .06 : 0);
  const box0 = sub(P(o, J.lHa), onGun(frame(o), .46, .155, .07)), grip0 = dist(P(o, J.rHa), gripMid(o, 'm240b'));
  const c = Float32Array.from(o);
  RD.clearPose(c, clearArgs('m240b', o));
  const moved = dist(P(c, J.butt), P(o, J.butt));
  const box1 = sub(P(c, J.lHa), onGun(frame(c), .46, .155, .07));
  assert.ok(len(sub(box1, box0)) < .01, 'the support hand stays under the box (' + (len(sub(box1, box0)) * 100).toFixed(1) + ' cm) as the gun moves ' + (moved * 100).toFixed(1) + ' cm');
  assert.ok(Math.abs(dist(P(c, J.rHa), gripMid(c, 'm240b')) - grip0) < .01, 'the firing hand stays on its grip');
});

test('the gun\'s weight turns it about his fist on the drawn grip, which stays on it; a stock in his shoulder goes with it', () => {
  /* (In the shoulder 7.243) at the low ready and on his sights the butt is in his shoulder: it stays there, against his
     shoulders (the yaw turns his upper body with the gun, a turret), and his fist goes round with the grip; at the port the
     gun turns about his fist, as 7.135 made it */
  const onHim = (o) => [J.rSh, J.lSh, J.chest].map((j) => dist(P(o, J.butt), P(o, j)));
  for (const id of ['m4a1', 'svd', 'm240b']) for (const hc of ['port', 'low', 'aim']) {
    const aiming = hc === 'aim', o0 = pose({ weaponId: id, hc, aiming }), o1 = pose({ weaponId: id, hc, aiming, gunY: .45 }), o2 = pose({ weaponId: id, hc, aiming, gunY: .45, gunP: .3 });
    const side = hc === 'port' && ROLE[id] === 'MG' ? -1 : 1, off = dist(P(o2, J.rHa), gripMid(o2, id, side));
    assert.ok(off < .01, id + ' ' + hc + ': the fist ' + (off * 100).toFixed(1) + ' cm off the grip at the swing\'s end');
    if (hc === 'port') assert.ok(dist(P(o1, J.rHa), P(o0, J.rHa)) < .005, id + ' ' + hc + ': swung 0.45 rad, the fist moves ' + (dist(P(o1, J.rHa), P(o0, J.rHa)) * 100).toFixed(1) + ' cm (about the bore 7 cm above it: 3)');
    else { const m = Math.max(...onHim(o1).map((v, i) => Math.abs(v - onHim(o0)[i]))); assert.ok(m < .005, id + ' ' + hc + ': swung 0.45 rad, the butt moves ' + (m * 100).toFixed(1) + ' cm against his shoulders'); }
    assert.ok(dist(P(o1, hc === 'port' ? J.butt : J.rHa), P(o0, hc === 'port' ? J.butt : J.rHa)) > .02, id + ' ' + hc + ': and the gun does swing');
  }
});

test('both pose paths give the same pose to the bit, every carry of a rifle and a gunner', () => {
  const SD = S.speedDraw || (S.speedDraw = { on: false });
  const was = SD.on;
  try {
    for (const id of ['m4a1', 'svd', 'm240b', 'pkm', 'rpg7']) for (const hc of ['aim', 'high', 'port', 'low', 'patrol', 'trail']) for (const [moving, pace] of [[false, 'walk'], [true, 'run']]) {
      const o = { weaponId: id, hc, aiming: hc === 'aim' || hc === 'high', moving, strideScale: moving ? 1 : 0, pace, gunY: .12, gunP: .06 };
      SD.on = false; const a = pose(o); SD.on = true; const b = pose(o);
      for (let i = 0; i < a.length; i++) assert.equal(a[i], b[i], id + ' ' + hc + (moving ? ' ' + pace : '') + ': joint ' + Math.floor(i / 3) + ' differs');
    }
  } finally { SD.on = was; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

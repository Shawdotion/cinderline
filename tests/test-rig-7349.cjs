/* The rig 7.349: shape and direction.
   THE SKELETON (rust/rig, rig-core.js)
   - the core is its twin: random states, the Rust and the JavaScript compared byte for byte; and a twin with one
     constant changed is caught (the check checked)
   - the rest pose is no change: the skin's own pose in gives every bone the identity
   - the joints come back: over poses the battle makes (standing, walking, running, crouched, prone, on his sights;
     men of several builds), each bone's matrix carries the skin's joint to his joint
   - a frame is a frame: every bone's three axes are unit and square, and never a mirror image
   - through straight without a flick: an arm opened past straight and closed again turns its bone smoothly
   - twist goes down the limb: a bent arm rolled about its own upper bone leaves its top bone where it was
   - far from the corner: the same man five kilometres out, about an origin there, is the same matrices
   THE SKIN (game/assets/body/man.glb, made by scripts/make-body.cjs; read by gltf.js and rig-skin.js)
   - the skin is the rig's own: its bones by name, its rest joints the rig's, made from today's measurements, every
     point held by bones that add up to the whole of it, its faces outward, a man's volume
   - it fits what is fitted to him: his limbs inside the old figure's to a centimetre or so, his trunk inside his
     carrier
   - it holds together in the battle's poses: carried by their matrices it keeps its volume, and no edge of it is
     drawn out past a few times its length
   - the copy for a page opened as a file is the file
   THE ANKLE AND THE FOLD OF HIS HIP (rig.js bootLie, hingeTurn; the skin's bones' shares)
   - the boot the ankle turns is the skin's own: the outline's reach is the boot's every degree round, its sole the
     body's (FEET.sole), on the ground under a man standing as modelled; the shaft over his ankle is his shin's
   - his boots lie as an ankle lets them: flat under a standing man; behind a kneeling man and a prone one laid
     back on the hinge, sole up, resting on the ground; the skin's own points never in it
   - the least turn is the least: the worked turn against every turn an ankle has, over 4000 floors
   - the fold of his hip: the front of his thigh is its own sooner than the back
   - his knees and his elbows are hinges: the skin about one keeps its distance off the bone on the outside of the
     bend, in every battle pose (kept on the hinge's round, rig-skin.js carry), and a knee knelt on is no deeper in the
     ground than the old figure's
   node tests/test-rig-7349.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RD = CinderRagdoll, R = CinderRig, Z = CinderRigSchema, J = R.J, NB = Z.NB, bi = Z.bi;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('   ', ...a);

/* a bone's matrix out of a row: p' = A p + t */
const mat = (v, k, b) => Array.from(v.pal.subarray(k * NB * 12 + b * 12, k * NB * 12 + b * 12 + 12));
const carry = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
const turn = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];
const jt = (p, k) => [p[k * 3], p[k * 3 + 1], p[k * 3 + 2]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const REST = R.restPose();
/* each bone, the joint at its origin and the joint at its far end (null: none) */
const ENDS = [['pelvis', J.pelvis, J.chest], ['chest', J.chest, null], ['neck', J.chest, J.head],
  ['lArmT', J.lSh, J.lEl], ['lArm', J.lSh, J.lEl], ['lFore', J.lEl, J.lHa], ['lHand', J.lHa, null],
  ['rArmT', J.rSh, J.rEl], ['rArm', J.rSh, J.rEl], ['rFore', J.rEl, J.rHa], ['rHand', J.rHa, null],
  ['lThighT', J.lHi, J.lKn], ['lThigh', J.lHi, J.lKn], ['lShin', J.lKn, J.lFo], ['lFoot', J.lFo, null],
  ['rThighT', J.rHi, J.rKn], ['rThigh', J.rHi, J.rKn], ['rShin', J.rKn, J.rFo], ['rFoot', J.rFo, null]];
function solve(poses, origin) {
  const o = origin || [0, 0, 0];
  R.begin(o[0], o[1], o[2]);
  for (const p of poses) R.add(p);
  return R.run();
}
/* the battle's poses: a man in each posture and pace, at several moments of his stride, of several builds */
function battlePoses() {
  const out = [];
  const builds = [null, { h: 1.07, w: 1.05, leg: 1.04, stride: 1.05 }, { h: .93, w: .95, leg: .97, stride: .95 }];
  for (const build of builds) for (const posture of ['stand', 'crouch', 'prone']) for (const [moving, pace] of [[false, 'walk'], [true, 'walk'], [true, 'run'], [true, 'sprint']])
    for (const aiming of [false, true]) for (let k = 0; k < 4; k++) {
      const s = { x: 310 + k, y: 120, g: 4, facing: .6 + k * 1.3, posture, moving, pace, phase: k * 1.6, gait: { p: k / 4 + .07 }, aiming, weapon: 'rifle', build, strideScale: 1, life: { t: 3 + k, seed: k } };
      const p = new Float64Array(51); RD.livingPose(p, s);
      if (p.every((x) => x === x)) out.push({ p, facing: s.facing, name: [posture, moving ? pace : 'still', aiming ? 'aim' : '', build ? 'h' + build.h : ''].join(' ') });
    }
  return out;
}

test('the core is its twin: random states byte for byte, and a changed twin is caught', () => {
  const r = S.cores.fuzz('rig', { states: 120, steps: 3, nan: true });
  assert.ok(r.ok, 'the fuzz: ' + r.why);
  assert.equal(S.cores.get('rig', { caps: { rows: 4 } }).kind, 'wasm', 'the core runs in Node');
  /* one constant of the twin changed (where the bend begins to count), against the same compiled core */
  const src = fs.readFileSync(path.join(TREE, 'rig-core.js'), 'utf8').replace('-BEND0)/(BEND1-BEND0)', '-BEND0)/(BEND1*1.01-BEND0)').replace(/root\.CinderRigCore=api;[\s\S]*$/, 'return api;})(globalThis);');
  assert.ok(/BEND1\*1\.01/.test(src), 'the twin was changed');
  const doctored = eval(src);
  S.cores.register('rig-doctored', Object.assign({}, doctored.spec, { file: 'rig' }));
  const d = S.cores.fuzz('rig-doctored', { states: 40, steps: 1 });
  assert.equal(d.ok, false, 'a twin that differs is caught');
  say('fuzz: 120 states the same to the byte; the changed twin caught at ' + (d.first ? d.first.column + '[' + d.first.index + ']' : d.why));
});

test('the rest pose is no change', () => {
  const v = solve([REST.rj]);
  let worst = 0;
  for (let b = 0; b < NB; b++) { const m = mat(v, 0, b), I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; for (let i = 0; i < 12; i++) worst = Math.max(worst, Math.abs(m[i] - I[i])); }
  assert.ok(worst < 1e-6, 'every bone the identity, worst ' + worst);
  /* the rest tables: each limb's line as its parent sees it, and the bones' lengths, are the pose's own */
  assert.ok(Math.abs(v.rlen[bi.lThigh] - RD.LEG.thigh) < 1e-9 && Math.abs(v.rlen[bi.rShin] - RD.LEG.shin) < 1e-9 && Math.abs(v.rlen[bi.lArm] - RD.ARM.upper) < 1e-9 && Math.abs(v.rlen[bi.rFore] - RD.ARM.fore) < 1e-9, 'rest lengths');
  assert.equal(v.rlen[bi.lHand], 0); assert.equal(v.rlen[bi.rFoot], 0);
  say('worst difference from the identity ' + worst.toExponential(1));
});

test('the joints come back, on the battle\'s poses', () => {
  const poses = battlePoses();
  assert.ok(poses.length > 150, 'poses: ' + poses.length);
  const v = solve(poses.map((q) => q.p), [310, 120, 4]);
  let worst = 0, at = '', scales = [1, 1];
  poses.forEach((q, k) => {
    for (const [name, a, b] of ENDS) {
      const m = mat(v, k, bi[name]);
      for (const jn of [a, b]) {
        if (jn == null) continue;
        const got = carry(m, jt(REST.rj, jn)), want = jt(q.p, jn); want[0] -= 310; want[1] -= 120; want[2] -= 4;
        const e = dist(got, want);
        if (e > worst) { worst = e; at = name + ' ' + q.name; }
      }
      if (b != null) { const s = dist(jt(q.p, a), jt(q.p, b)) / dist(jt(REST.rj, a), jt(REST.rj, b)); scales = [Math.min(scales[0], s), Math.max(scales[1], s)]; }
    }
  });
  assert.ok(worst < 5e-4, 'worst joint ' + worst + ' m (' + at + ')');
  say(poses.length + ' poses, 19 bones each: worst joint off by ' + (worst * 1000).toFixed(3) + ' mm (' + at.trim() + '); his bones ' + scales[0].toFixed(2) + ' to ' + scales[1].toFixed(2) + ' of the skin\'s length');
});

test('a frame is a frame: unit, square, never a mirror', () => {
  const poses = battlePoses(), v = solve(poses.map((q) => q.p));
  const rest = solve([REST.rj]).rest.slice();
  let worst = 0;
  poses.forEach((q, k) => {
    for (let b = 0; b < NB; b++) {
      const m = mat(v, k, b), f = b * 12;
      /* the bone's axes now: the matrix turning its rest axes (widths 1; its line is stretched by his length) */
      const X = turn(m, [rest[f], rest[f + 1], rest[f + 2]]), Y = turn(m, [rest[f + 3], rest[f + 4], rest[f + 5]]), Zv = turn(m, [rest[f + 6], rest[f + 7], rest[f + 8]]);
      const zl = Math.hypot(...Zv);
      worst = Math.max(worst, Math.abs(Math.hypot(...X) - 1), Math.abs(Math.hypot(...Y) - 1), Math.abs(dot(X, Y)), Math.abs(dot(X, Zv)) / zl, Math.abs(dot(Y, Zv)) / zl);
      assert.ok(dot(cross(X, Y), Zv) > 0, 'right-handed: ' + Z.BONES[b] + ' ' + q.name);
    }
  });
  assert.ok(worst < 1e-5, 'unit and square, worst ' + worst);
  say('worst departure from unit and square ' + worst.toExponential(1));
});

/* a right arm of the rest pose, its forearm turned about the hinge by `bend` (radians; negative: bent the wrong way) and
   the whole forearm then rolled about the upper arm's line by `roll` */
function armPose(bend, roll) {
  const p = Float64Array.from(REST.rj), s = jt(p, J.rSh), e = jt(p, J.rEl);
  const Zu = [e[0] - s[0], e[1] - s[1], e[2] - s[2]], l = Math.hypot(...Zu); for (let i = 0; i < 3; i++) Zu[i] /= l;
  let X = [1, 0, 0]; const d = dot(X, Zu); X = X.map((x, i) => x - d * Zu[i]); const xl = Math.hypot(...X); X = X.map((x) => x / xl);
  const Yv = cross(Zu, X);
  /* rolled about Zu */
  const Xr = X.map((x, i) => x * Math.cos(roll) + Yv[i] * Math.sin(roll));
  const dir = Zu.map((z, i) => z * Math.cos(bend) + Xr[i] * Math.sin(bend));
  const L = RD.ARM.fore;
  p[J.rHa * 3] = e[0] + dir[0] * L; p[J.rHa * 3 + 1] = e[1] + dir[1] * L; p[J.rHa * 3 + 2] = e[2] + dir[2] * L;
  return p;
}
const sideOf = (v, k, b, rest) => { const f = b * 12; return turn(mat(v, k, b), [rest[f + 3], rest[f + 4], rest[f + 5]]); };

test('through straight without a flick', () => {
  /* an arm that folds 69 degrees round from where the swing alone would have its hinge (roll 1.2): straight, the swing
     rules; bent, the bend does; between, the bone must turn from the one to the other without a jump */
  const poses = []; for (let deg = 0; deg <= 45; deg += .25) poses.push(armPose(deg * Math.PI / 180, 1.2));
  const v = solve(poses), rest = v.rest.slice();
  let step = 0;
  for (let k = 1; k < poses.length; k++) {
    const a = sideOf(v, k - 1, bi.rArm, rest), b = sideOf(v, k, bi.rArm, rest);
    step = Math.max(step, Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180 / Math.PI);
  }
  const first = sideOf(v, 0, bi.rArm, rest), top = sideOf(v, 0, bi.rArmT, rest), last = sideOf(v, poses.length - 1, bi.rArm, rest);
  const total = Math.acos(Math.max(-1, Math.min(1, dot(first, last)))) * 180 / Math.PI;
  assert.ok(dot(first, top) > .99999, 'dead straight, the arm is rolled as its top bone is: the swing alone');
  assert.ok(Math.abs(total - 1.2 * 180 / Math.PI) < .05, 'bent 45 degrees, the bend rules: turned ' + total.toFixed(2) + ' of 68.75');
  assert.ok(step < 3, 'the largest turn of the upper arm for a quarter degree of elbow: ' + step.toFixed(2) + ' degrees');
  say('the upper arm turns ' + total.toFixed(1) + ' degrees as the elbow goes from straight to 45, never more than ' + step.toFixed(2) + ' for a quarter degree of elbow');
});

test('twist goes down the limb', () => {
  const v = solve([armPose(Math.PI / 2, 0), armPose(Math.PI / 2, 1.0)]), rest = v.rest.slice();
  const top0 = sideOf(v, 0, bi.rArmT, rest), top1 = sideOf(v, 1, bi.rArmT, rest), up0 = sideOf(v, 0, bi.rArm, rest), up1 = sideOf(v, 1, bi.rArm, rest);
  const topTurn = Math.acos(Math.min(1, dot(top0, top1))) * 180 / Math.PI, upTurn = Math.acos(Math.min(1, dot(up0, up1))) * 180 / Math.PI;
  assert.ok(topTurn < .01, 'the top bone stays: ' + topTurn);
  assert.ok(Math.abs(upTurn - 180 / Math.PI) < .01, 'the upper bone rolls with the elbow, 1 radian: ' + upTurn);
  say('forearm rolled 57.3 degrees about the upper arm: the top bone turned ' + topTurn.toFixed(4) + ', the upper bone ' + upTurn.toFixed(2));
});

test('far from the corner: the same man 5 km out is the same matrices', () => {
  const poses = battlePoses().slice(0, 40).map((q) => q.p);
  const near = Float32Array.from(solve(poses, [310, 120, 4]).pal.subarray(0, poses.length * NB * 12));
  const O = [5000, 3200, 180];
  const far = solve(poses.map((p) => p.map((x, i) => x + O[i % 3])), [310 + O[0], 120 + O[1], 4 + O[2]]).pal;
  let worst = 0; for (let i = 0; i < near.length; i++) worst = Math.max(worst, Math.abs(near[i] - far[i]));
  assert.ok(worst < 2e-5, 'worst difference ' + worst);
  say('worst difference in any number of any matrix ' + worst.toExponential(1) + ' (m, or a pure ratio)');
});

/* ---- the skin ---- */
const FIG = require(path.join(__dirname, '..', 'scripts', 'body-figure.cjs'));
const GLB = path.join(TREE, 'assets', 'body', 'man.glb');
const skin = CinderRigSkin.read(fs.readFileSync(GLB));
const plain = (o) => JSON.parse(JSON.stringify(o));
function volume(pos, index) {
  let v = 0;
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3;
    v += (pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c])) / 6;
  }
  return v;
}
/* a level's points carried by one man's bones, as the graphics card carries them (rig-skin.js carry) */
const carried = (L, pal, k) => CinderRigSkin.carry(skin, L, pal, k);
/* how much of a point is his trunk's (of 255) */
const TRUNK_BONES = [bi.pelvis, bi.chest, bi.neck];
const trunkShare = (L, i) => { let t = 0; for (let c = 0; c < 4; c++) if (TRUNK_BONES.includes(L.bones[i * 4 + c])) t += L.weights[i * 4 + c]; return t; };

test('the skin is the rig\'s own', () => {
  assert.equal(skin.levels.length, 3);
  for (let k = 0; k < 3; k++) {
    const L = skin.levels[k];
    if (k) assert.ok(L.tris < skin.levels[k - 1].tris, 'finest first');
    for (let i = 0; i < L.n; i++) {
      let sum = 0;
      for (let c = 0; c < 4; c++) { sum += L.weights[i * 4 + c]; assert.ok(L.bones[i * 4 + c] < NB, 'a bone the rig has'); }
      assert.equal(sum, 255, 'level ' + k + ' point ' + i + ' is held by ' + sum + ' of 255');
    }
    for (let t = 0; t < L.index.length; t++) assert.ok(L.index[t] < L.n);
  }
  /* made for THIS rest pose and THESE measurements: a skin left behind by a change to either is caught here */
  let worst = 0; for (let i = 0; i < 51; i++) worst = Math.max(worst, Math.abs(skin.rj[i] - REST.rj[i]));
  assert.ok(worst < 1e-5, 'the skin\'s rest joints are the rig\'s (worst ' + worst + ' m): node scripts/make-body.cjs');
  const std = S.bodySizeModel.standard;
  assert.deepEqual(skin.made.limbs, plain(S.limbsOf(std, 'issue')), 'made from today\'s limbs: node scripts/make-body.cjs');
  assert.deepEqual(skin.made.trunk, plain(S.trunkOf(std, 'issue', null)), 'made from today\'s trunk: node scripts/make-body.cjs');
  /* its faces outward (each triangle's own normal with its points' normals), and a man's volume */
  const L = skin.levels[0], p = L.pos, n = L.nor, ix = L.index;
  let agree = 0;
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3;
    const u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], v = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
    if (dot(cross(u, v), [n[a], n[a + 1], n[a + 2]]) > 0) agree++;
  }
  assert.ok(agree > L.tris * .99, agree + ' of ' + L.tris + ' triangles face the way their normals do');
  const litres = skin.levels.map((l) => volume(l.pos, l.index) * 1000);
  assert.ok(litres[0] > 70 && litres[0] < 92, 'a man\'s volume: ' + litres[0]);
  say(skin.levels.map((l, k) => l.n + ' points, ' + l.tris + ' triangles, ' + litres[k].toFixed(1) + ' l').join('; ') + ' (the standard man: ' + std.mass + ' kg)');
});

test('the skin fits what is fitted to him: his limbs inside the old figure\'s, his trunk inside his carrier', () => {
  const std = S.bodySizeModel.standard, L = skin.levels[0];
  const limbs = plain(S.limbsOf(std, 'issue')), trunk = plain(S.trunkOf(std, 'issue', null)), vest = plain(S.trunkOf(std, 'issue', true)).vest;
  /* the figure the game drew before (capsules and boxes, scripts/body-figure.cjs), in the skin's own pose */
  const pieces = FIG.figure({ rj: skin.rj, J, limbs, trunk });
  const out = {};
  for (let i = 0; i < L.n; i++) {
    const o = FIG.outside(pieces, L.pos[i * 3], L.pos[i * 3 + 1], L.pos[i * 3 + 2]);
    const key = (trunkShare(L, i) >= 128 ? 'trunk ' : 'limb ') + o.piece.part;
    if (!(out[key] >= o.d)) out[key] = o.d;
  }
  const limbWorst = Math.max(...Object.entries(out).filter(([k]) => k.startsWith('limb ')).map(([, d]) => d));
  assert.ok(limbWorst < .02, 'a limb stands ' + (limbWorst * 1000).toFixed(1) + ' mm out of the old figure');
  /* his trunk where the carrier goes round him: inside the old trunk's three columns or the carrier's own six */
  const pz = skin.rj[J.pelvis * 3 + 2], tl = skin.rj[J.chest * 3 + 2] - pz;
  const cols = [[0, 0, trunk.mid[0] / 2, trunk.mid[1] / 2, 0, 1], [0, trunk.spread, trunk.side[0] / 2, trunk.side[1] / 2, 0, 1], [0, -trunk.spread, trunk.side[0] / 2, trunk.side[1] / 2, 0, 1]];
  let worst = -1, count = 0;
  for (let i = 0; i < L.n; i++) {
    if (trunkShare(L, i) < 200) continue;
    const x = L.pos[i * 3], y = L.pos[i * 3 + 1], u = (L.pos[i * 3 + 2] - pz) / tl;
    if (u < vest.from + .02 || u > vest.sideTo - .02) continue;
    let best = 1e9;
    for (const q of vest.parts.concat(cols)) {
      if (u < q[4] || u > q[5]) continue;
      best = Math.min(best, Math.hypot(x - q[0], y + q[1]) - (q[2] + (q[3] - q[2]) * (u - q[4]) / (q[5] - q[4])));
    }
    count++; worst = Math.max(worst, best);
  }
  assert.ok(count > 100 && worst < .005, 'his trunk comes ' + (worst * 1000).toFixed(1) + ' mm through his carrier');
  say('out of the old figure at most (mm): ' + Object.entries(out).filter(([, d]) => d > .001).sort((a, b) => b[1] - a[1]).map(([k, d]) => k + ' ' + (d * 1000).toFixed(0)).join(', '));
  say('his trunk under the carrier: ' + count + ' points, the worst ' + (worst * 1000).toFixed(1) + ' mm outside it');
});

test('the skin holds together in the battle\'s poses', () => {
  /* the middle level (the measure is of the bones' sharing, not of how fine the triangles are) */
  const L = skin.levels[1], poses = battlePoses().filter((q) => !/h[\d.]+$/.test(q.name.trim()));
  R.begin(310, 120, 4);
  for (const q of poses) { const k = R.add(q.p), fx = Math.cos(q.facing), fy = Math.sin(q.facing); R.boot(k, 0, fx, fy, 0, 0); R.boot(k, 1, fx, fy, 0, 0); }   /* his boots flat, toes the way he faces */
  const v = R.run();
  const edges = new Set();
  for (let t = 0; t < L.index.length; t += 3) for (const [a, b] of [[L.index[t], L.index[t + 1]], [L.index[t + 1], L.index[t + 2]], [L.index[t + 2], L.index[t]]]) edges.add(a < b ? a * 65536 + b : b * 65536 + a);
  const rest = volume(L.pos, L.index), ratios = [];
  let least = 9, most = 0, where = '';
  poses.forEach((q, k) => {
    const P = carried(L, v.pal, k), kept = volume(P, L.index) / rest;
    if (kept < least) { least = kept; where = q.name.trim(); }
    most = Math.max(most, kept);
    for (const e of edges) {
      const a = Math.floor(e / 65536) * 3, b = (e % 65536) * 3;
      ratios.push(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]) / Math.hypot(L.pos[a] - L.pos[b], L.pos[a + 1] - L.pos[b + 1], L.pos[a + 2] - L.pos[b + 2]));
    }
  });
  ratios.sort((a, b) => a - b);
  const at = (f) => ratios[Math.min(ratios.length - 1, Math.floor(f * ratios.length))];
  /* the pose's own limbs are not all of one length (a crouched thigh is two thirds of a standing one, to be mended
     with the movement), so some of the volume lost is the pose's, not the skin's */
  assert.ok(least > .88 && most < 1.05, 'volume kept ' + least + ' to ' + most);
  assert.ok(at(.01) > .5 && at(.99) < 2.5, 'one edge in a hundred shorter than ' + at(.01) + ' or longer than ' + at(.99));
  assert.ok(ratios[ratios.length - 1] < 5, 'an edge drawn out ' + ratios[ratios.length - 1] + ' times');
  say(poses.length + ' poses: volume kept ' + (least * 100).toFixed(1) + ' % (' + where + ') to ' + (most * 100).toFixed(1) + ' %; an edge\'s length: one in a hundred under ' + at(.01).toFixed(2) +
    ' or over ' + at(.99).toFixed(2) + ' of its own, the most ' + ratios[ratios.length - 1].toFixed(2));
});

/* ---- the ankle (rig.js bootLie, hingeTurn) and the fold of his hip ---- */
const ANK = R.ANKLE, OUTLINE = R.BOOT_PTS;
/* the points of the skin a bone carries most of, about a rest joint: (ahead, to his right, above) */
function carriedBy(L, bone, joint) {
  const out = [];
  for (let i = 0; i < L.n; i++) {
    let w = 0; for (let c = 0; c < 4; c++) if (L.bones[i * 4 + c] === bone) w += L.weights[i * 4 + c];
    if (w >= 128) out.push([L.pos[i * 3] - skin.rj[joint * 3], L.pos[i * 3 + 1] - skin.rj[joint * 3 + 1], L.pos[i * 3 + 2] - skin.rj[joint * 3 + 2]]);
  }
  return out;
}
/* a man of the battle standing, kneeling or prone on level ground at height g, and his boots as the page lays them
   (gl-world.js drawKit's own arithmetic for level ground: how far his foot is down, where the old boot's sole went) */
function lie(posture, side) {
  const g = 4, s = { x: 310, y: 120, g, facing: 0, posture, moving: false, pace: 'walk', phase: 0, gait: { p: .07 }, aiming: false, weapon: 'rifle', build: null, strideScale: 1, life: { t: 3, seed: 0 } };
  const p = new Float64Array(51); RD.livingPose(p, s);
  const [hi, kn, fo] = side ? [J.rHi, J.rKn, J.rFo] : [J.lHi, J.lKn, J.lFo];
  const zj = p[fo * 3 + 2], dn = Math.max(0, Math.min(1, (.14 - (zj - g)) / .08)), zb = dn ? Math.max(g, zj - .03) : zj - .03;
  const b = R.bootLie(p, hi, kn, fo, 1, 0, 0, 1, 0, zb, 0, 0, dn, false, zj - g < .3 ? g : NaN, 0);
  const shin = [p[kn * 3] - p[fo * 3], p[kn * 3 + 1] - p[fo * 3 + 1], p[kn * 3 + 2] - zj], sl = Math.hypot(...shin);
  return { f: [b.fx, b.fy, b.fz], u: [b.ux, b.uy, b.uz], lift: b.lift, over: zj - g, shinUp: shin[2] / sl, phi: R.TURN.phi };
}
/* the lowest any of a set of the boot's own points (ahead, to his right, above his foot's point) comes over the ground */
function lowest(b, pts) {
  const r = cross(b.u, b.f); let low = 9;      /* his boot's right: its top crossed with the way it points */
  for (const q of pts) low = Math.min(low, b.over + b.lift + q[0] * b.f[2] + q[1] * r[2] + q[2] * b.u[2]);
  return low;
}

test('the boot the ankle turns is the skin\'s own boot, its sole the body\'s', () => {
  assert.equal(skin.cloth.soleDrop, RD.FEET.sole, 'the skin\'s sole is the body\'s: node scripts/make-body.cjs');
  assert.equal(R.SOLE, RD.FEET.sole);
  const L = skin.levels[0];
  let low = 9; for (let i = 0; i < L.n; i++) low = Math.min(low, L.pos[i * 3 + 2]);
  assert.ok(low > 0 && low < .01, 'standing as modelled his sole is ' + (low * 1000).toFixed(1) + ' mm over the ground');
  /* every way in space, six degrees apart: how far the law's points reach against how far the boot's own do. The
     law's boot is as broad one side as the other (each of its points stands for two), so it is held against his two
     boots laid one on the other: where his foot's share fades into his shin's, about his ankle, one side of a boot
     ends a few millimetres higher than the other */
  let beyond = 0, short = 0, top = 0;
  const pts = [];
  for (const [bone, joint] of [[bi.lFoot, J.lFo], [bi.rFoot, J.rFo]]) {
    const own = carriedBy(L, bone, joint);
    assert.ok(own.length > 60, 'his foot carries a boot');
    for (const q of own) { top = Math.max(top, q[2]); pts.push([q[0], Math.abs(q[1]), q[2]]); }
  }
  for (let la = 0; la <= 90; la += 6) for (let lo = -180; lo < 180; lo += 6) {
    const cl = Math.cos(la * Math.PI / 180), n = [cl * Math.cos(lo * Math.PI / 180), Math.sin(la * Math.PI / 180), cl * Math.sin(lo * Math.PI / 180)];
    let own = -9, law = -9;
    for (const q of pts) own = Math.max(own, q[0] * n[0] + q[1] * n[1] + q[2] * n[2]);
    for (let i = 0; i < OUTLINE.length; i += 3) law = Math.max(law, OUTLINE[i] * n[0] + OUTLINE[i + 2] * n[1] + OUTLINE[i + 1] * n[2]);
    beyond = Math.max(beyond, law - own); short = Math.max(short, own - law);
  }
  assert.ok(beyond < .004 && short < .0045, 'the law\'s boot reaches ' + beyond + ' m beyond the skin\'s and ' + short + ' m short of it');
  /* the shaft over his ankle is his shin's: a boot laid back behind a kneeling man turns under it */
  assert.ok(top < .07, 'his foot carries his boot to ' + top + ' m over his foot\'s point');
  say('the law\'s boot against the skin\'s, every way in space: at most ' + (beyond * 1000).toFixed(1) + ' mm beyond it and ' + (short * 1000).toFixed(1) + ' mm short; the sole ' +
    (low * 1000).toFixed(1) + ' mm over the ground as modelled; his foot carries it to ' + (top * 100).toFixed(1) + ' cm over his foot\'s point');
});

test('his boots lie as an ankle lets them: flat under a standing man, laid back behind a kneeling and a prone one, never in the ground', () => {
  const L = skin.levels[0], outline = [], said = [];
  for (let i = 0; i < OUTLINE.length; i += 3) outline.push([OUTLINE[i], OUTLINE[i + 2], OUTLINE[i + 1]], [OUTLINE[i], -OUTLINE[i + 2], OUTLINE[i + 1]]);
  const own = [carriedBy(L, bi.lFoot, J.lFo), carriedBy(L, bi.rFoot, J.rFo)];
  for (const posture of ['stand', 'crouch', 'prone']) for (const side of [0, 1]) {
    const b = lie(posture, side), lowO = lowest(b, outline), lowS = lowest(b, own[side]);
    const flat = b.u[2] > .999 && Math.abs(b.f[2]) < .02;
    /* nothing through: the law's points no deeper than `clear`, the skin's own no deeper than that and the few
       millimetres the law's are short of them */
    assert.ok(lowO > -ANK.clear - 1e-6, posture + ' ' + side + ': the law\'s boot ' + lowO + ' m over the ground');
    assert.ok(lowS > -ANK.clear - .0045, posture + ' ' + side + ': the skin\'s boot ' + lowS + ' m over the ground');
    assert.ok(b.lift >= -1e-9 && b.lift <= ANK.lift + 1e-9, 'lifted ' + b.lift);
    if (posture === 'stand') {
      assert.ok(flat, 'a standing man\'s boot lies flat');
      assert.ok(lowS < .01, 'and on the ground: its sole ' + lowS + ' m over it');
      assert.ok(b.f[0] > .99, 'toes the way he faces');
    }
    if (b.shinUp < .3) {
      /* a shin lying along the ground: no ankle lays that boot flat forward. On its hinge, toes back and down, its
         top turned under, within what an ankle has, and down on the ground it was turned clear of */
      assert.ok(!flat && b.f[0] < -.5 && b.f[2] < 0 && b.u[2] < 0, posture + ' ' + side + ': laid back, sole up: points ' + b.f + ', top ' + b.u);
      assert.ok(b.phi > ANK.hang && b.phi <= ANK.lain + 1e-9, 'turned ' + b.phi + ' rad, within the ankle');
      assert.ok(lowO < .012, 'and resting on the ground, not held over it: ' + lowO + ' m');
    }
    said.push(posture + (side ? ' right ' : ' left ') + (flat ? 'flat' : 'turned ' + (b.phi * 180 / Math.PI).toFixed(0) + ' deg') + ', its lowest point ' + (lowS * 1000).toFixed(0) + ' mm over the ground');
  }
  assert.ok(said.filter((q) => /turned/.test(q)).length >= 3, 'the kneeling man\'s rear boot and both the prone man\'s are on the hinge');
  for (const q of said) say(q);
});

test('the least turn is the least: against every turn an ankle has, a twentieth of a degree at a time', () => {
  const STEP = .05 * Math.PI / 180, n = Math.round((ANK.up + ANK.lain) / STEP);
  let seed = 20261213; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const count = { slack: 0, cleared: 0, none: 0, along: 0 }; let apart = 0, deeper = 0;
  for (let k = 0; k < 4000; k++) {
    /* a level floor: how the hinge's plane and the hinge itself stand to it are the two sides of one lean */
    const E = -.12 + rnd() * .2, m = rnd() < .15 ? rnd() * .3 : .3 + rnd() * .7, gam = (rnd() * 2 - 1) * Math.PI, k = rnd() < .3 ? 0 : Math.sqrt(1 - m * m) * rnd();
    R.hingeTurn(E, m, gam, k);
    const phi = R.TURN.phi, up = R.TURN.up, sink = (f) => R.bootSink(E, m, k, f + gam);
    if (sink(ANK.hang) <= ANK.clear) { count.slack++; assert.ok(phi === ANK.hang && up === 0, 'slack is clear: left slack'); continue; }
    if (m <= ANK.across[0]) { count.along++; assert.equal(phi, ANK.hang, 'a hinge lying along the floor turns him out of nothing'); continue; }
    if (m < ANK.across[1]) { count.along++; continue; }      /* easing into its turn: between the two */
    let near = Infinity, least = Infinity;
    for (let i = 0; i <= n; i++) { const f = -ANK.up + i * STEP, s = sink(f); if (s < least) least = s; if (s <= ANK.clear && Math.abs(f - ANK.hang) < near) near = Math.abs(f - ANK.hang); }
    assert.ok(phi >= -ANK.up - 1e-9 && phi <= ANK.lain + 1e-9, 'within the ankle');
    if (near < Infinity) {
      count.cleared++;
      assert.ok(sink(phi) <= ANK.clear + 1e-9, 'a turn clears it and the one worked does: in by ' + sink(phi));
      assert.ok(Math.abs(phi - ANK.hang) <= near + 1e-9, 'and it is no more of a turn than the least found: ' + Math.abs(phi - ANK.hang) + ' against ' + near);
      apart = Math.max(apart, near - Math.abs(phi - ANK.hang));
      assert.ok(up < 1e-9, 'not lifted');
    } else {
      count.none++;
      assert.ok(sink(phi) <= least + 2e-4, 'no turn clears it: the one found is in no deeper than any (' + sink(phi) + ' against ' + least + ')');
      deeper = Math.max(deeper, sink(phi) - least);
      assert.ok(Math.abs(up - Math.max(0, Math.min(ANK.lift, sink(phi) - ANK.clear))) < 1e-12, 'and lifted by what is left, to the most the floor lifts');
    }
  }
  assert.ok(apart <= STEP + 1e-9, 'never less of a turn than the least by more than a step of the search: ' + apart);
  assert.ok(count.slack > 300 && count.cleared > 300 && count.none > 300 && count.along > 100, 'every case met: ' + JSON.stringify(count));
  say('4000 floors: slack clear in ' + count.slack + '; a turn clears in ' + count.cleared + ' (the worked turn never more than the least found, at most ' + (apart * 180 / Math.PI).toFixed(3) +
    ' deg less: the search\'s own step); none clears in ' + count.none + ' (deeper than the best found by at most ' + (deeper * 1000).toFixed(3) + ' mm); hinge along the floor ' + count.along);
});

test('the fold of his hip: the front of his thigh is its own sooner than the back', () => {
  /* how near his hip joint the nearest point is that his thigh carries whole, down its front and down its back */
  const L = skin.levels[0], out = [];
  for (const s of ['l', 'r']) {
    const hip = jt(skin.rj, J[s + 'Hi']), kn = jt(skin.rj, J[s + 'Kn']);
    const l1 = dist(hip, kn), z1 = kn.map((v, i) => (v - hip[i]) / l1);
    let fore = [1 - z1[0] * z1[0], -z1[0] * z1[1], -z1[0] * z1[2]]; const fl = Math.hypot(...fore); fore = fore.map((v) => v / fl);
    let front = 9, back = 9;
    for (let i = 0; i < L.n; i++) {
      let w = 0; for (let c = 0; c < 4; c++) if (L.bones[i * 4 + c] === bi[s + 'ThighT'] || L.bones[i * 4 + c] === bi[s + 'Thigh']) w += L.weights[i * 4 + c];
      if (w < 250) continue;
      const d = [0, 1, 2].map((k) => L.pos[i * 3 + k] - hip[k]), al = dot(d, z1), off = d.map((v, k) => v - al * z1[k]), f = dot(off, fore);
      if (Math.hypot(...off.map((v, k) => v - f * fore[k])) > .03) continue;       /* down its front or its back, not its sides */
      if (f > .04) front = Math.min(front, Math.hypot(...d)); else if (f < -.04) back = Math.min(back, Math.hypot(...d));
    }
    /* held half by his trunk a hand's breadth down its front, the top of a kneeling man's thigh began 22 cm out
       from the joint, and the grass showed between his thigh and his belly */
    assert.ok(front < .16, s + ': the front of his thigh is its own from ' + front + ' m out');
    assert.ok(back > front + .04, s + ': and his seat is drawn out longer behind: ' + back + ' m');
    out.push(s + ' ' + (front * 100).toFixed(1) + ' cm in front, ' + (back * 100).toFixed(1) + ' behind');
  }
  say('his thigh is its own from the hip joint: ' + out.join('; '));
});

test('his knees and his elbows are hinges: the skin about one keeps off the bone, and a knee knelt on is not in the ground', () => {
  /* the skin about a hinge that is wholly the limb's and stands off the limb's own line at rest, on the outside of the
     bend (a knee's front, an elbow's back): how far off the line it stands posed, against at rest */
  const L = skin.levels[0], poses = battlePoses().filter((q) => !/h[\d.]+$/.test(q.name.trim()));
  const seg = (p, a, b) => { const ab = b.map((x, i) => x - a[i]); let t = dot(p.map((x, i) => x - a[i]), ab) / dot(ab, ab); t = Math.max(0, Math.min(1, t)); return Math.hypot(...p.map((x, i) => x - a[i] - ab[i] * t)); };
  const limbs = [];
  for (const s of ['l', 'r']) for (const [kind, names, a, b, c, reach] of [['knee', ['ThighT', 'Thigh', 'Shin', 'Foot'], 'Hi', 'Kn', 'Fo', .24], ['elbow', ['ArmT', 'Arm', 'Fore', 'Hand'], 'Sh', 'El', 'Ha', .16]]) {
    const set = new Set(names.map((n) => bi[s + n])), A = jt(skin.rj, J[s + a]), B = jt(skin.rj, J[s + b]), C = jt(skin.rj, J[s + c]);
    const mid = A.map((x, i) => (x + C[i]) / 2), pts = [];
    for (let i = 0; i < L.n; i++) {
      let w = 0; for (let k = 0; k < 4; k++) if (set.has(L.bones[i * 4 + k])) w += L.weights[i * 4 + k];
      const q = jt(L.pos, i);
      if (w < 250 || dist(q, B) > reach) continue;
      const r0 = Math.min(seg(q, A, B), seg(q, B, C));
      if (r0 > .025 && dot(q.map((x, k) => x - B[k]), B.map((x, k) => x - mid[k])) > 0) pts.push([i, r0]);
    }
    limbs.push({ kind, a: J[s + a], b: J[s + b], c: J[s + c], pts });
  }
  R.begin(310, 120, 4);
  for (const q of poses) { const k = R.add(q.p), fx = Math.cos(q.facing), fy = Math.sin(q.facing); R.boot(k, 0, fx, fy, 0, 0); R.boot(k, 1, fx, fy, 0, 0); }
  const v = R.run(), o = [310, 120, 4], seen = { knee: [9, 0], elbow: [9, 0] };
  let knelt = 9, was = 9;
  poses.forEach((q, k) => {
    const P = carried(L, v.pal, k);
    for (const M of limbs) {
      const [A, B, C] = [M.a, M.b, M.c].map((j) => jt(q.p, j).map((x, i) => x - o[i]));
      for (const [i, r0] of M.pts) { const r = Math.min(seg(jt(P, i), A, B), seg(jt(P, i), B, C)) / r0; seen[M.kind][0] = Math.min(seen[M.kind][0], r); seen[M.kind][1] = Math.max(seen[M.kind][1], r); }
      /* a knee near the ground: the lowest the skin about it comes, and the old figure's round knee there */
      if (M.kind === 'knee' && B[2] < .12) { for (const [i] of M.pts) knelt = Math.min(knelt, P[i * 3 + 2]); was = Math.min(was, B[2] - Math.max(skin.made.limbs.thigh[1], skin.made.limbs.shin[0]) / 2); }
    }
  });
  say('off the bone outside the bend, posed against at rest: a knee ' + seen.knee.map((x) => x.toFixed(2)).join(' to ') + ', an elbow ' + seen.elbow.map((x) => x.toFixed(2)).join(' to ')
    + '; a knee knelt on ' + (knelt * 1000).toFixed(1) + ' mm over the ground (the old figure\'s ' + (was * 1000).toFixed(1) + ')');
  /* shared as balls (a knee's its thigh's, an elbow's its forearm's), the front of a knee sank to .05 of its own on a
     straight leg and stood out 1.63 when knelt on, 46 mm into the ground. As hinges, by the plain sum, the cosine of
     half the turn from the pose the skin is modelled in: .71 at the most a battle pose turns one (89 degrees), .76
     measured, and the outside of a deep bend went flat. Kept on the hinge's round (rig-skin.js carry): .96 to 1.03 */
  for (const kind of ['knee', 'elbow']) {
    assert.ok(seen[kind][0] > .92, 'the skin about a ' + kind + ' sinks to ' + seen[kind][0] + ' of its own off the bone');
    assert.ok(seen[kind][1] < 1.1, 'the skin about a ' + kind + ' stands out ' + seen[kind][1] + ' of its own');
  }
  assert.ok(knelt > was - .005, 'a knee knelt on is ' + knelt + ' m over the ground, where the old figure\'s was ' + was);
});

test('the copy for a page opened as a file is the file', () => {
  const src = fs.readFileSync(path.join(TREE, 'assets', 'body', 'man.embed.js'), 'utf8');
  const m = /man:"([A-Za-z0-9+/=]+)"/.exec(src);
  assert.ok(m, 'man.embed.js carries the skin');
  assert.ok(Buffer.from(m[1], 'base64').equals(fs.readFileSync(GLB)), 'man.embed.js is man.glb: node scripts/make-body.cjs');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

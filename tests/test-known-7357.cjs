/* Known already 7.357: the clearance that keeps a man's gun and arms out of his body (ragdoll.ts clearPose) passes over
   the tests that cannot change its answer and does not work out again what it already knows. It must give the pose that
   working everything out gives (CinderRagdoll.CLEAR.cheap false), to the bit: over the battle's postures, paces and
   weapons, on his sights and off them, and over a few moments of each, so that the turns and grips it remembers are used.
   And it must ask less of the machine than working everything out does.
   node tests/test-known-7357.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RD = CinderRagdoll, J = RD.J;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('   ', ...a);

/* the weapon's hanging part as the drawing finds it (gl-world.ts magOfKey) */
function magOf(key) {
  const parts = RD.MODELS[key] || [], L = (RD.GUNS && RD.GUNS[key] && RD.GUNS[key].len) || RD.MODEL_LEN[key] || .84, long = L > .5;
  let best = null, bw = 0;
  for (const q of parts) if (q.drop && (!long || q.at > .2) && q.len * q.w > bw) { bw = q.len * q.w; best = q; }
  return best ? { mag: [best.at, best.len, best.lean || 0, best.w, best.sd || 0], L } : { mag: null, L };
}
/* what the drawing hands the clearance for a man so posed (gl-world.ts clearLiving) */
function argOf(p, s, mem, now, limbs) {
  const g = RD.gunOf(s.weapon), M = RD.modelOf(s.weapon), mg = magOf(M.key), bi = J.butt * 3, mi = J.muzzle * 3;
  return { L: Math.hypot(p[mi] - p[bi], p[mi + 1] - p[bi + 1], p[mi + 2] - p[bi + 2]) || g.len, aiming: s.aiming && s.pace !== 'sprint', tube: g.cls === 'tube',
    sh: g.sh || 0, held: true, pack: !!s.pack, facing: s.facing, mag: mg.mag, modelL: mg.L, mem, caps: RD.capsOf(M.key), grip: !!RD.gripOf(s.weapon), limbs, now };
}
const freshMem = () => ({ ang: [0, 0], slide: [0, 0], a0: [0, 0], s0: [0, 0], t: -1, rel: 1 });
/* the battle's men: every weapon of a section, standing, crouched and prone, still and at each pace, on and off his
   sights, two builds of kit, seven pictures each (the last two of one moment, as a step drawn on two pictures is) */
function men() {
  const out = [], dressed = JSON.parse(JSON.stringify(S.limbsOf(S.bodySizeModel.standard, 'issue')));
  for (const weapon of ['RIFLE', 'MG', 'AT', 'MARKSMAN']) for (const posture of ['stand', 'crouch', 'prone'])
    for (const [moving, pace] of [[false, 'walk'], [true, 'walk'], [true, 'run'], [true, 'sprint']]) for (const aiming of [false, true]) for (const k of [0, 1]) {
      const pics = [];
      for (let i = 0; i < 7; i++) {
        const now = 3 + k * 5 + Math.min(i, 5) / 30;
        const s = { x: 310 + k, y: 120, g: 4, facing: .6 + k * 1.9, posture, moving, pace, phase: k * 1.6 + now * 7, gait: { p: (k / 4 + now * 1.7) % 1 }, aiming, weapon, pack: k === 1,
          build: null, strideScale: 1, life: { t: now, seed: k } };
        const p = new Float32Array(51); RD.livingPose(p, s);
        pics.push({ p, s, now });
      }
      out.push({ name: [weapon, posture, moving ? pace : 'still', aiming ? 'aim' : ''].join(' '), limbs: k ? dressed : null, pics });
    }
  return out;
}
/* each man's pictures cleared one after another (his memory carried), cheaply or by working everything out */
function clear(set, cheap) {
  RD.CLEAR.cheap = cheap;
  const res = [];
  for (const m of set) {
    const mem = freshMem();
    for (const q of m.pics) { const p = q.p.slice(), left = RD.clearPose(p, argOf(p, q.s, mem, q.now, m.limbs)); res.push({ p, left, mem: JSON.stringify(mem) }); }
  }
  RD.CLEAR.cheap = true;
  return res;
}
const SET = men();

test('the clearance gives the pose that working everything out gives, to the bit', () => {
  assert.equal(RD.CLEAR.cheap, true, 'cheap is how the battle is drawn');
  const a = clear(SET, true), b = clear(SET, false), inputs = SET.flatMap((m) => m.pics.map((q) => q.p));
  let same = 0, moved = 0, left = 0;
  for (let i = 0; i < a.length; i++) {
    const ok = Object.is(a[i].left, b[i].left) && a[i].mem === b[i].mem && a[i].p.every((x, j) => Object.is(x, b[i].p[j]));
    if (ok) same++;
    else assert.fail(SET[Math.floor(i / 7)].name + ', picture ' + (i % 7) + ': the cheap clearance differs');
    if (a[i].p.some((x, j) => x !== inputs[i][j])) moved++;
    if (a[i].left > 0) left++;
  }
  say(a.length + ' pictures of ' + SET.length + ' men the same to the bit; the clearance moved his gun or arms in ' + moved + ', and left an overlap in ' + left);
  assert.ok(moved > a.length / 4, 'the set asks the clearance for something: it moved ' + moved + ' of ' + a.length);
});

test('and asks less of the machine than working everything out', () => {
  const best = { true: 1e9, false: 1e9 };
  for (let r = 0; r < 5; r++) for (const cheap of [false, true]) { const t = process.hrtime.bigint(); clear(SET, cheap); best[cheap] = Math.min(best[cheap], Number(process.hrtime.bigint() - t) / 1e6); }
  const n = SET.length * 7;
  say('a picture of a man cleared: ' + (best.false / n * 1000).toFixed(1) + ' us working everything out, ' + (best.true / n * 1000).toFixed(1) + ' us as drawn');
  assert.ok(best.true < best.false * .85, 'cheap ' + best.true.toFixed(1) + ' ms against ' + best.false.toFixed(1) + ' ms working everything out');
});

let failed = 0;
for (const [name, f] of tests) {
  try { f(); console.log('PASS', name); } catch (e) { failed++; console.log('FAIL', name, '\n   ', e.message); }
}
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

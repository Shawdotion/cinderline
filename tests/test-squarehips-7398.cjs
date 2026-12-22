/* Square hips 7.398: a man's hips stay with his chest, and he steps the way he goes. Shape and direction.
   One man of a real battle on a bare field (test-evenkeel-7397's field), walked east along a straight way with his
   chest held off it, drawn every 1/60 s as the page draws him; CinderTween.LEGS.square false is the drawing as it was.
   - crouched, his chest 90 degrees off his way (the gait): his hips within a few degrees of his chest and the foot
     carrying him standing still; 7.397 turned his hips about 28 degrees against his chest and slid that foot in nearly
     every picture
   - on his feet, the gait, his chest 60 degrees off: the same, where 7.397 turned them about 47 degrees
   - on his feet, drawn from the recording, his chest 40 degrees off: his hips turned less against his chest than in
     7.397, and his feet never crossed
   - a step straight ahead is the step as it was, to the bit, and the slow and fast ways of making the pose agree to the
     bit for a step in any direction
   - the legs: within LEGS.twist of his chest; a man drawn from the recording, within LEGS.cover of his way
   node tests/test-squarehips-7398.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const TW = require(path.join(TREE, 'draw-tween.js'));
const S = CinderSim.Simulation, RD = CinderRagdoll, MV = CinderMoves, MD = CinderMovesDb, J = RD.J, DT = 1 / 60, D = 180 / Math.PI;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
const db = MD.readFile(path.join(TREE, 'assets', 'moves', 'walk.bin'));
assert.ok(MV.ready(db), 'the core did not take the recording');
assert.ok(TW.LEGS && 'square' in TW.LEGS && TW.stepDirOf, 'no LEGS.square or stepDirOf in draw-tween.js');
const med = (a) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : NaN; };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/* the way a line from his right joint to his left one faces, as yaw: hips and shoulders alike */
const yawLR = (P, l, r) => Math.atan2(-(P[l * 3] - P[r * 3]), P[l * 3 + 1] - P[r * 3 + 1]);

/* one man on the bare field, nobody thinking, his chest held `off` degrees to the right of his way east */
function field(off, posture, rec, square) {
  TW.LEGS.square = square;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', biome: 'summer', squads: 3, scenario: 'none',
    compactLayout: '', mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false); s.sectionInitiative = false;
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s.rebuildSpatial && s.rebuildSpatial();
  const u = s.units.find(q => q.team === 0 && !q.vehicle);
  for (const q of s.units) if (q !== u) { q.alive = false; q.editorRemoved = true; }
  s.resolveObjectives = function () {}; s.checkBreakOff = function () {}; s.thinkUnit = function () {};
  s.step(DT);
  const f = -off / D, crouch = posture === 'crouch';
  Object.assign(u, { x: 30, y: 30, path: [], slot: null, memory: null, seen: [], suppression: 0, cooldown: 99, fatigue: 0, roe: 'hold', paceOrder: 'walk',
    stanceOrder: crouch ? 'crouch' : 'auto', posture, facing: f, angle: f });
  s.step(DT);
  u.pace = 'walk'; u.path = []; for (let i = 1; i <= 40; i++) u.path.push({ x: 30 + i, y: 30 });
  const bb = s.poseBuild ? s.poseBuild(u) : null, B = bb ? { h: bb.h, w: bb.w, leg: bb.leg, arm: bb.arm, stride: 1, lean: 0, stance: 1, feet: 0 } : null;
  const m = { stride: 0, gp: (u.id * .37) % 1, px: u.x, py: u.y, pa: f, legT: null, sd: null, across: 0, rec: false };
  const A = {}, P = new Float64Array(RD.JOINTS * 3);
  const R = { n: 0, tw: [], slid: 0, feet: 0, crossed: 0, rec: 0 };
  let prev = null;
  for (let k = 0; k < 60 * 12; k++) {
    s.step(DT); u.facing = f; u.angle = f; u.posture = posture;
    const now = s.time, x = u.x, y = u.y, trunk = f, pa = u.path;
    const moving = u._speed !== undefined ? u._speed > .2 && !!(pa && pa.length) : !!(pa && pa.length);
    const to = moving ? 1 : 0; m.stride = m.stride < to ? Math.min(to, m.stride + 3.2 * DT) : Math.max(to, m.stride - 3.2 * DT);   // gl-world.js easeTo
    const moved = Math.hypot(x - m.px, y - m.py), turn = Math.abs(TW.wrap(trunk - m.pa));
    const vx = (x - m.px) / DT, vy = (y - m.py) / DT; m.px = x; m.py = y; m.pa = trunk;
    /* as gl-world.js poseLiving: the stride shortened as it goes across, the legs by LEGS, the step the way he goes */
    m.gp = (m.gp + (Math.min(1.5, moved) + Math.min(turn, 1) * .16) / RD.strideLength('walk', crouch, B, m.stride, null, m.across)) % 1;
    const sq = !!TW.LEGS.square;
    const lr = TW.legsStep(m, vx, vy, trunk, moving, m.legT != null ? DT : 0, undefined, sq && m.rec ? TW.LEGS.cover : undefined); m.legT = now;
    if (lr.flipped && !sq) m.gp = (1 - m.gp) % 1;
    const back = m.back && !sq, stepDir = sq ? TW.stepDirOf(m, lr.yaw, m.sd || (m.sd = [1, 0])) : null; m.across = stepDir ? Math.abs(stepDir[1]) : 0;
    Object.assign(A, { x, y, g: 0, facing: trunk, legs: lr.yaw, headYaw: null, moving: moving || m.stride > .02, strideScale: m.stride, pace: 'walk', phase: 0,
      feet: null, stepDir, weapon: u.weapon, weaponId: u.weaponId, hands: null, hc: 'patrol', rest: false, limbs: null, hcDown: null, work: null, stoop: 0, brace: null, scramble: null,
      gait: { p: back ? 1 - m.gp : m.gp }, build: B, recoil: 0, rise: 0, shove: 0, gunY: 0, gunP: 0, life: { t: now, seed: 1, rate: 1.6, sway: 0 }, posture, aiming: false });
    A.rec = null; RD.livingPose(P, A);
    if (rec) { A.rec = MV.drive(u, A, now); if (A.rec) RD.livingPose(P, A); }
    m.rec = !!A.rec;
    const cur = { lx: P[J.lFo * 3], ly: P[J.lFo * 3 + 1], lz: P[J.lFo * 3 + 2], rx: P[J.rFo * 3], ry: P[J.rFo * 3 + 1], rz: P[J.rFo * 3 + 2] };
    const was = prev; prev = cur;
    if (!was || now < 3 || !((u._speed || 0) > .5)) continue;
    R.n++; if (m.rec) R.rec++;
    const hy = yawLR(P, J.lHi, J.rHi);
    R.tw.push(Math.abs(wrap(hy - yawLR(P, J.lSh, J.rSh))) * D);
    /* the foot carrying him (the lower, the field is flat), the same foot as the picture before: how fast it moved */
    const lw = was.lz <= was.rz, lc = cur.lz <= cur.rz;
    if (lw === lc) { R.feet++; const v = lc ? Math.hypot(cur.lx - was.lx, cur.ly - was.ly) / DT : Math.hypot(cur.rx - was.rx, cur.ry - was.ry) / DT; if (v >= .1) R.slid++; }
    /* his left foot on his right side of his right foot, across his hips' line: crossed */
    const dx = cur.lx - cur.rx, dy = cur.ly - cur.ry;
    if (-(dx * Math.sin(hy) - dy * Math.cos(hy)) < 0) R.crossed++;
  }
  TW.LEGS.square = true; WEAPON.weapon = u.weapon; WEAPON.weaponId = u.weaponId;
  return { n: R.n, rec: R.rec, twist: med(R.tw), slid: R.slid / Math.max(1, R.feet), crossed: R.crossed / Math.max(1, R.n) };
}
const WEAPON = {};
const say = (r) => 'hips ' + r.twist.toFixed(1) + ' deg off his chest, carrying foot slid in ' + (100 * r.slid).toFixed(0) + '% and feet crossed in ' + (100 * r.crossed).toFixed(1) + '% of ' + r.n + ' pictures';

const c90 = field(90, 'crouch', false, true), c90o = field(90, 'crouch', false, false);
check('crouched, his chest 90 degrees off his way: hips with his chest, the foot carrying him still', () => {
  console.log('   7.397: ' + say(c90o) + '\n   7.398: ' + say(c90));
  assert.ok(c90.n > 400, 'only ' + c90.n + ' pictures on the move');
  assert.ok(c90.twist < 12, say(c90));
  assert.ok(c90.slid < .05, say(c90));
  assert.equal(c90.crossed, 0, say(c90));
  assert.ok(c90o.twist > 20 && c90o.slid > .5, 'switched off it is not the old drawing: ' + say(c90o));
});
const w60 = field(60, 'stand', false, true), w60o = field(60, 'stand', false, false);
check('on his feet, the gait, his chest 60 degrees off his way: the same', () => {
  console.log('   7.397: ' + say(w60o) + '\n   7.398: ' + say(w60));
  assert.ok(w60.n > 400, 'only ' + w60.n + ' pictures on the move');
  assert.ok(w60.twist < 12, say(w60));
  assert.ok(w60.slid < .05, say(w60));
  assert.equal(w60.crossed, 0, say(w60));
  assert.ok(w60o.twist > 35, 'switched off it is not the old drawing: ' + say(w60o));
});
const r40 = field(40, 'stand', true, true), r40o = field(40, 'stand', true, false);
check('drawn from the recording, his chest 40 degrees off: hips less turned against his chest, feet never crossed', () => {
  console.log('   7.397: ' + say(r40o) + '\n   7.398: ' + say(r40));
  assert.ok(r40.rec > .9 * r40.n, 'drawn from the recording in only ' + r40.rec + ' of ' + r40.n + ' pictures');
  assert.ok(r40.twist < r40o.twist - 8, say(r40) + ', where 7.397 ' + say(r40o));
  assert.ok(r40.crossed < .01, say(r40));
});
check('a step straight ahead is the step as it was, and slow and fast agree to the bit for a step any way', () => {
  const P = new Float64Array(RD.JOINTS * 3), Q = new Float64Array(RD.JOINTS * 3);
  const B = { h: 1.0, w: 1.0, leg: 1.0, arm: 1.0, stride: 1, lean: 0, stance: 1, feet: 0 };
  let n = 0, same = 0, agree = 0, nan = 0, rnd = 12345;
  /* the joints a step moves (the arms are the hands' business: this bed gives them no hands) */
  const STEPJ = [J.pelvis, J.chest, J.head, J.lHi, J.lKn, J.lFo, J.rHi, J.rKn, J.rFo];
  const eq = (P, Q) => STEPJ.every((j) => [0, 1, 2].every((c) => P[j * 3 + c] === Q[j * 3 + c]));
  const r = () => (rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (const posture of ['stand', 'crouch']) for (const pace of ['walk', 'run']) for (let i = 0; i < 40; i++) {
    const p = i / 40, a = (r() * 2 - 1) * Math.PI;
    const A = { x: 10, y: 10, g: 0, facing: .3, legs: .3, headYaw: null, moving: true, strideScale: .5 + r() * .5, pace, phase: 0, feet: null, stepDir: null,
      weapon: WEAPON.weapon, weaponId: WEAPON.weaponId, hands: null, hc: 'patrol', rest: false, limbs: null, hcDown: null, work: null, stoop: 0, brace: null, scramble: null,
      gait: { p }, build: B, recoil: 0, rise: 0, shove: 0, gunY: 0, gunP: 0, life: { t: 1, seed: 1, rate: 1.6, sway: 0 }, posture, aiming: false, rec: null };
    RD.livingPose(P, A); A.stepDir = [1, 0]; RD.livingPose(Q, A);
    n++; if (eq(P, Q)) same++;
    A.stepDir = [Math.cos(a), Math.sin(a)];
    S.speedDraw.on = false; RD.livingPose(Q, A); S.speedDraw.on = true; RD.livingPose(P, A);
    if (eq(P, Q)) agree++;
    if (STEPJ.some((j) => [0, 1, 2].some((c) => !Number.isFinite(P[j * 3 + c])))) nan++;
  }
  assert.equal(same, n, (n - same) + ' of ' + n + ' poses stepping straight ahead differ from the step as it was');
  assert.equal(agree, n, (n - agree) + ' of ' + n + ' poses differ between the slow and the fast way');
  assert.equal(nan, 0, nan + ' poses with a joint not a number');
});
check('the legs: within LEGS.twist of his chest; drawn from the recording, within LEGS.cover of his way', () => {
  /* his chest east (0), his way 1 rad (57 degrees) to his left of it at 1.4 m/s, for 2 s */
  const run = (cover) => { const m = {}; let r; for (let k = 0; k < 120; k++) r = TW.legsStep(m, 1.4 * Math.cos(1), 1.4 * Math.sin(1), 0, true, k ? DT : 0, undefined, cover); return r.yaw; };
  const legs = run(undefined), legsC = run(TW.LEGS.cover);
  assert.ok(Math.abs(wrap(legs)) <= TW.LEGS.twist + 1e-6, 'legs ' + (legs * D).toFixed(1) + ' deg off his chest');
  assert.ok(Math.abs(wrap(1 - legsC)) <= TW.LEGS.cover + .01, 'legs ' + ((1 - legsC) * D).toFixed(1) + ' deg off his way');
  TW.LEGS.square = false; const old = run(undefined); TW.LEGS.square = true;
  assert.ok(Math.abs(wrap(old)) > .7, 'switched off, legs ' + (old * D).toFixed(1) + ' deg off his chest');
});
console.log(pass + ' passed, ' + fail + ' failed');
process.exitCode = fail ? 1 : 0;

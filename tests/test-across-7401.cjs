/* Steps across 7.401: a man whose chest is held well across his way is stepped by the gait, not the recording, and the
   change between them is eased. Shape and direction. One man on a bare field walked or run east with his chest held
   off his way, drawn every 1/60 s as gl-world.ts poseLiving draws him (draw-tween.ts farStep, moves.ts drive from the
   gait's feet, livingPose, holdFeet, plantFeet, ragdoll.ts handOverPose). LEGS.far.on false, HANDOVER.on false and
   HOLD.steer 0 are the drawing as it was.
   - the band: farStep hands him to the gait past 38 degrees and short of 160, at once going out, and back only once
     his way has been inside for LEGS.far.dwell; with LEGS.far.on false never
   - walking and running with his chest 90 degrees off: drawn by the gait, his hips square to his chest and his feet
     never crossed, where the recording twisted his hips over 18 degrees and crossed his feet
   - walking straight on: still the recording, drawn as before
   - his chest swung 70 degrees either side of 50: he changes over, and at a change his trunk and hands jump no more
     than an ordinary picture moves them
   - handOverPose: off, it leaves the pose alone; on, the first picture after a change is the old pose, the last the new,
     and a foot let go is never drawn lower than both drawings have it
   node tests/test-across-7401.cjs   (TREE=<dir> for another tree) */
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
assert.ok(TW.LEGS.far && TW.farStep && RD.HANDOVER && RD.handOverPose, 'no LEGS.far, farStep, HANDOVER or handOverPose');
const db = MD.readFile(path.join(TREE, 'assets', 'moves', 'walk.bin'));
assert.ok(MV.ready(db), 'the core did not take the recording');
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const yawLR = (P, l, r) => Math.atan2(-(P[l * 3] - P[r * 3]), P[l * 3 + 1] - P[r * 3 + 1]);
const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(p * (b.length - 1))]; };
function switches(on) { TW.LEGS.far.on = on; RD.HANDOVER.on = on; RD.HOLD.steer = on ? 1.5 : 0; }

/* the man, his chest `off` degrees off his way east (or swung `scan` either side of it every 4 s), for `secs` */
function run(off, pace, on, scan, secs) {
  switches(on);
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', biome: 'summer', squads: 3, scenario: 'none',
    compactLayout: '', mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false); s.sectionInitiative = false;
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s.rebuildSpatial && s.rebuildSpatial();
  const u = s.units.find(z => z.team === 0 && !z.vehicle);
  for (const z of s.units) if (z !== u) { z.alive = false; z.editorRemoved = true; }
  s.resolveObjectives = function () {}; s.checkBreakOff = function () {}; s.thinkUnit = function () {};
  s.step(DT);
  const f = -off / D;
  Object.assign(u, { x: 30, y: 30, path: [], slot: null, memory: null, seen: [], suppression: 0, cooldown: 99, fatigue: 0, roe: 'hold', paceOrder: pace, stanceOrder: 'auto', posture: 'stand', facing: f, angle: f });
  s.step(DT);
  u.pace = pace; u.path = []; for (let i = 1; i <= 60; i++) u.path.push({ x: 30 + i, y: 30 });
  const bb = s.poseBuild ? s.poseBuild(u) : null, B = bb ? { h: bb.h, w: bb.w, leg: bb.leg, arm: bb.arm, stride: 1, lean: 0, stance: 1, feet: 0 } : null;
  /* the man's motion record as gl-world.ts motionOf makes it */
  const m = { stride: 0, gp: (u.id * .37) % 1, px: u.x, py: u.y, pa: f, legT: null, sd: null, across: 0, rec: false, far: false, farT: 0, farS: 1e9, farAt: null,
    xf: { rec: false, at: -1, t0: 0, T: 0, P: new Float32Array(RD.JOINTS * 3), D: new Float32Array(RD.JOINTS * 3), F: new Float64Array(6), Z: new Float64Array(2) },
    hold: { on: false, at: -1, lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, rd: [0, 0], yaw: [0, 0], off: 0, air: 0, dip: 0,
      f: [0, 1].map(() => ({ lk: 0, dn: 0, wx: 0, wy: 0, th: 0, ex: 0, ey: 0, et: 0, t0: 0, p: 0, early: 0, cx: 0, cy: 0 })) } };
  const A = {}, P = new Float64Array(RD.JOINTS * 3), G = RD.GAIT[pace] || RD.GAIT.walk, H = m.hold, FW = {};
  const R = { n: 0, rec: 0, tw: [], crossed: 0, at: [], other: [], hands: 0, P0: null, x0: 0, y0: 0 };
  for (let k = 0; k < 60 * secs; k++) {
    s.step(DT);
    const fk = scan ? -(off + scan * Math.sin(s.time * 2 * Math.PI / 4)) / D : f;
    u.facing = fk; u.angle = fk; u.posture = 'stand';
    const now = s.time, x = u.x, y = u.y, trunk = fk, moving = u._speed > .2 && !!(u.path && u.path.length);
    m.stride = m.stride < (moving ? 1 : 0) ? Math.min(1, m.stride + 3.2 * DT) : Math.max(moving ? 1 : 0, m.stride - 3.2 * DT);
    const moved = Math.hypot(x - m.px, y - m.py), turn = Math.abs(TW.wrap(trunk - m.pa)), vx = (x - m.px) / DT, vy = (y - m.py) / DT;
    m.px = x; m.py = y; m.pa = trunk;
    /* the stride's rate as gl-world.ts motionOf works it with the hold */
    const Dm = RD.strideLength(pace, false, B, m.stride, null, m.across), sw = DT * (1 - G.duty) / RD.HOLD.swing;
    m.gp = (m.gp + (moving ? Math.max(Math.min(1.5, moved) / Dm, Math.min(Math.min(turn, 1) * G.duty / RD.HOLD.turn, sw)) : 0)) % 1;
    const legs = TW.legsStep(m, vx, vy, trunk, moving, m.legT != null ? DT : 0, undefined, m.rec ? TW.LEGS.cover : undefined).yaw; m.legT = now;
    const stepDir = TW.stepDirOf(m, legs, m.sd || (m.sd = [1, 0])); m.across = stepDir ? Math.abs(stepDir[1]) : 0;
    Object.assign(A, { x, y, g: 0, facing: trunk, legs, headYaw: null, moving: moving || m.stride > .02, strideScale: m.stride, pace, phase: 0, feet: null, stepDir,
      weapon: u.weapon, weaponId: u.weaponId, hands: null, hc: 'patrol', rest: false, limbs: null, hcDown: null, work: null, stoop: 0, brace: null, scramble: null,
      gait: { p: m.gp }, build: B, recoil: 0, rise: 0, shove: 0, gunY: 0, gunP: 0, life: { t: now, seed: 1, rate: 1.6, sway: 0 }, posture: 'stand', aiming: false, rec: null });
    /* as gl-world.ts movesOf */
    A.feetWere = null;
    const far = TW.farStep(m, trunk, now);
    if (!far && TW.LEGS.far.on && !m.rec && H.at >= 0 && now - H.at <= .1) { Object.assign(FW, { lx: H.lx, ly: H.ly, lz: H.lz, rx: H.rx, ry: H.ry, rz: H.rz, dl: H.on ? !!H.f[0].dn : true, dr: H.on ? !!H.f[1].dn : true, gp: m.gp }); A.feetWere = FW; }
    const wasRec = m.rec;
    A.rec = far ? null : MV.drive(u, A, now); m.rec = !!A.rec;
    if (A.rec) { const st = MV.manOf(u); if (st && st.gp >= 0 && st.gp < 1) { m.gp = st.gp; A.gait.p = m.gp; } const o = !!(st && st.feet && TW.LEGS.far.on); H.rd[0] = o && st.feet[0].lk ? 1 : 0; H.rd[1] = o && st.feet[1].lk ? 1 : 0; }
    RD.livingPose(P, A);
    RD.holdFeet(P, A, H, false, now);
    RD.plantFeet(P, 0, () => 0, 1, legs, H.on ? H.yaw : undefined);
    RD.handOverPose(P, m.xf, !!A.rec, x, y, 0, trunk, now);
    H.lx = P[J.lFo * 3]; H.ly = P[J.lFo * 3 + 1]; H.lz = P[J.lFo * 3 + 2]; H.rx = P[J.rFo * 3]; H.ry = P[J.rFo * 3 + 1]; H.rz = P[J.rFo * 3 + 2]; H.at = now;
    /* a picture's jump, trunk and hands against his place: at a change, and otherwise */
    if (R.P0 && now >= 3) { const hand = m.rec !== wasRec, dx = x - R.x0, dy = y - R.y0; let tj = 0, hj = 0;
      for (const j of [J.pelvis, J.chest, J.head]) tj = Math.max(tj, Math.hypot(P[j * 3] - R.P0[j * 3] - dx, P[j * 3 + 1] - R.P0[j * 3 + 1] - dy, P[j * 3 + 2] - R.P0[j * 3 + 2]));
      for (const j of [J.lHa, J.rHa]) hj = Math.max(hj, Math.hypot(P[j * 3] - R.P0[j * 3] - dx, P[j * 3 + 1] - R.P0[j * 3 + 1] - dy, P[j * 3 + 2] - R.P0[j * 3 + 2]));
      (hand ? R.at : R.other).push([tj, hj]); if (hand) R.hands++; }
    R.P0 = P.slice(); R.x0 = x; R.y0 = y;
    if (now < 3 || !(u._speed > .5)) continue;
    R.n++; if (m.rec) R.rec++;
    const hy = yawLR(P, J.lHi, J.rHi), ddx = P[J.lFo * 3] - P[J.rFo * 3], ddy = P[J.lFo * 3 + 1] - P[J.rFo * 3 + 1];
    R.tw.push(Math.abs(wrap(hy - yawLR(P, J.lSh, J.rSh))) * D);
    if (-(ddx * Math.sin(hy) - ddy * Math.cos(hy)) < 0) R.crossed++;
  }
  switches(true);
  return { recPct: 100 * R.rec / Math.max(1, R.n), twist: q(R.tw, .5), crossedPct: 100 * R.crossed / Math.max(1, R.n), hands: R.hands,
    atT: R.at.length ? Math.max(...R.at.map(v => v[0])) : 0, atH: R.at.length ? Math.max(...R.at.map(v => v[1])) : 0, P99T: q(R.other.map(v => v[0]), .99), P99H: q(R.other.map(v => v[1]), .99) };
}
const f1 = (v) => (+v).toFixed(1);

check('the band: to the gait past 38 degrees and short of 160, at once; back after a step\'s swing inside', () => {
  const F = TW.LEGS.far, at = (deg) => { const m = { lvx: Math.cos(deg / D) * 1.4, lvy: Math.sin(deg / D) * 1.4 }; return TW.farStep(m, 0, 0); };
  for (const d of [0, 20, 30, 36, 162, 170, 180]) assert.equal(at(d), false, d + ' degrees should stay with the recording');
  for (const d of [42, 50, 90, 120, 150, 158]) assert.equal(at(d), true, d + ' degrees should go to the gait at once');
  const m = { lvx: 0, lvy: 1.4 }; assert.equal(TW.farStep(m, 0, 0), true);
  m.lvx = 1.4; m.lvy = 0; let t = 0, back = null;
  for (let k = 1; k < 120; k++) { t = k * DT; if (!TW.farStep(m, 0, t)) { back = t; break; } }
  assert.ok(back != null && back >= F.dwell - DT && back <= F.dwell + 2 * DT, 'back to the recording after ' + back + ' s inside, not ' + F.dwell);
  F.on = false; try { assert.equal(at(90), false, 'with LEGS.far.on false never the gait'); } finally { F.on = true; }
});

const W90 = run(90, 'walk', true, 0, 8), W90o = run(90, 'walk', false, 0, 8);
check('walking, chest 90 degrees off: the gait, hips square, feet never crossed (before: the recording, twisted, crossed)', () => {
  console.log('  after: drawn from the recording ' + f1(W90.recPct) + '%, hips off the chest ' + f1(W90.twist) + ' deg, feet crossed ' + f1(W90.crossedPct) + '%; before: ' + f1(W90o.recPct) + '%, ' + f1(W90o.twist) + ' deg, ' + f1(W90o.crossedPct) + '%');
  assert.ok(W90.recPct < 5 && W90.twist < 12 && W90.crossedPct < 1, 'after');
  assert.ok(W90o.recPct > 95 && W90o.twist > 18 && W90o.crossedPct > 20, 'before (the direction)');
});
const R90 = run(90, 'run', true, 0, 8), R90o = run(90, 'run', false, 0, 8);
check('running, chest 90 degrees off: the same', () => {
  console.log('  after: ' + f1(R90.recPct) + '%, ' + f1(R90.twist) + ' deg, ' + f1(R90.crossedPct) + '%; before: ' + f1(R90o.recPct) + '%, ' + f1(R90o.twist) + ' deg, ' + f1(R90o.crossedPct) + '%');
  assert.ok(R90.recPct < 5 && R90.twist < 14 && R90.crossedPct < 1, 'after');
  assert.ok(R90o.recPct > 95 && R90o.twist > 18 && R90o.crossedPct > 3, 'before (the direction)');
});
check('walking straight on: still the recording, drawn as before', () => {
  const a = run(0, 'walk', true, 0, 6), b = run(0, 'walk', false, 0, 6);
  console.log('  after: ' + f1(a.recPct) + '%, ' + f1(a.twist) + ' deg; before: ' + f1(b.recPct) + '%, ' + f1(b.twist) + ' deg');
  assert.ok(a.recPct > 95 && a.hands === 0, 'drawn from the recording throughout');
  assert.ok(Math.abs(a.twist - b.twist) < .5 && a.crossedPct === b.crossedPct, 'as before');
});
check('chest swung 70 either side of 50: he changes over, and a change jumps no more than an ordinary picture', () => {
  for (const pace of ['walk', 'run']) {
    const r = run(50, pace, true, 70, 12), o = run(50, pace, false, 70, 12);
    console.log('  ' + pace + ': ' + r.hands + ' changes, at a change trunk ' + f1(100 * r.atT) + ' cm, hands ' + f1(100 * r.atH) + ' cm (other pictures P99 ' + f1(100 * r.P99T) + ', ' + f1(100 * r.P99H) + '); feet crossed ' + f1(r.crossedPct) + '% (before ' + f1(o.crossedPct) + '%)');
    assert.ok(r.hands >= 3 && o.hands === 0, pace + ': changes over');
    assert.ok(r.atT <= Math.max(.015, r.P99T) && r.atH <= Math.max(.03, r.P99H), pace + ': the jump at a change');
    assert.ok(r.crossedPct < o.crossedPct, pace + ': fewer feet crossed');
  }
});
check('handOverPose: off leaves the pose alone; on, old pose first, new pose last, a foot never under both drawings', () => {
  const N = RD.JOINTS * 3, mk = () => ({ rec: false, at: -1, t0: 0, T: 0, P: new Float32Array(N), D: new Float32Array(N), F: new Float64Array(6), Z: new Float64Array(2) });
  const pose = (dz, fz) => { const p = new Float64Array(N); for (let j = 0; j < RD.JOINTS; j++) { p[j * 3] = .1 * (j % 3); p[j * 3 + 1] = .05 * (j % 5); p[j * 3 + 2] = .9 + dz; }
    for (const j of [J.lKn, J.rKn]) p[j * 3 + 2] = .5 + dz; for (const j of [J.lFo, J.rFo]) { p[j * 3 + 2] = fz; } return p; };
  const X = mk(), a = pose(0, .05), b = pose(-.12, .25);
  RD.handOverPose(a, X, true, 0, 0, 0, 0, 0);
  RD.HANDOVER.on = false; try { const c = b.slice(); RD.handOverPose(c, mk(), false, 0, 0, 0, 0, DT); assert.deepEqual(Array.from(c), Array.from(b), 'off: untouched'); } finally { RD.HANDOVER.on = true; }
  const c = b.slice(); RD.handOverPose(c, X, false, 0, 0, 0, 0, DT);
  assert.ok(Math.abs(c[J.chest * 3 + 2] - a[J.chest * 3 + 2]) < 1e-6 && Math.abs(c[J.lFo * 3 + 2] - a[J.lFo * 3 + 2]) < 1e-6, 'the first picture is the old pose');
  /* the new drawing brings the foot down to 3 cm: let go from 5 cm towards 25, it is drawn no lower than 3 */
  let low = 1, t = DT;
  for (let k = 0; k < 90; k++) { t += DT; const d = pose(-.12, k < 3 ? .25 : .03); RD.handOverPose(d, X, false, 0, 0, 0, 0, t); low = Math.min(low, d[J.lFo * 3 + 2]);
    if (k === 89) assert.ok(Math.abs(d[J.chest * 3 + 2] - (.9 - .12)) < 1e-6, 'the last picture is the new pose'); }
  assert.ok(low >= .03 - 1e-9, 'a foot let go drawn at ' + low + ', under both drawings');
});
console.log(pass + ' of ' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);

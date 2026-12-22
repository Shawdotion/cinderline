/* Planted 7.400: a foot on the ground stays where it came down while his legs turn over it. Shape and direction.
   One man on a bare field, drawn every 1/60 s by the gait as gl-world.ts poseLiving draws him (livingPose, holdFeet,
   plantFeet, the stride's rate as motionOf works it); CinderRagdoll.HOLD.on false is the drawing as it was.
   - standing, turning 90 degrees at 90 a second: the ball of a foot the stride has down slides (10 cm/s or more) in
     next to no pictures; 7.399 slid it in about one in five
   - crouched, walking east with his chest swept 60 degrees either side every 3 s: the same, where 7.399 slid it in
     nine pictures in ten
   - the two boots never meet, as drawn (rolled on the ball)
   - turning 180 degrees at 240 a second: his body comes down to a held foot no further than HOLD.dip of his height and
     no faster than HOLD.sag; a second after the turn his feet are back under him and he has stopped stepping
   - with the hold off, holdFeet leaves the pose alone
   node tests/test-planted-7400.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const TW = require(path.join(TREE, 'draw-tween.js'));
const S = CinderSim.Simulation, RD = CinderRagdoll, J = RD.J, DT = 1 / 60;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
assert.ok(RD.HOLD && RD.holdFeet, 'no CinderRagdoll.HOLD or holdFeet in ragdoll.js');
const FB = RD.FEET, rB = Math.hypot(FB.ball, FB.sole), p0B = Math.atan2(FB.sole, FB.ball);
const SQ = !!(TW.LEGS && TW.LEGS.square);

function field() {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', biome: 'summer', squads: 3, scenario: 'none',
    compactLayout: '', mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false); s.sectionInitiative = false;
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s.rebuildSpatial && s.rebuildSpatial();
  const u = s.units.find(q => q.team === 0 && !q.vehicle);
  for (const q of s.units) if (q !== u) { q.alive = false; q.editorRemoved = true; }
  s.resolveObjectives = function () {}; s.checkBreakOff = function () {}; s.thinkUnit = function () {};
  s.step(DT);
  return { s, u };
}
/* two footprints' nearest approach (heel to toe, as lines); crossing is 0 */
function segD(a0, a1, b0, b1) {
  const pt = (p, q, r) => { const vx = r[0] - q[0], vy = r[1] - q[1], l2 = vx * vx + vy * vy || 1e-12, t = Math.max(0, Math.min(1, ((p[0] - q[0]) * vx + (p[1] - q[1]) * vy) / l2)); return Math.hypot(p[0] - q[0] - vx * t, p[1] - q[1] - vy * t); };
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  if (cr(a0, a1, b0) * cr(a0, a1, b1) < 0 && cr(b0, b1, a0) * cr(b0, b1, a1) < 0) return 0;
  return Math.min(pt(a0, b0, b1), pt(a1, b0, b1), pt(b0, a0, a1), pt(b1, a0, a1));
}
const CASES = {
  spot90: { posture: 'stand', walk: false, chest: (t) => Math.min(t, 1) * Math.PI / 2, secs: 3 },
  spot180: { posture: 'stand', walk: false, chest: (t) => Math.min(t * 240 * Math.PI / 180, Math.PI), secs: 3 },
  crouchScan: { posture: 'crouch', walk: true, chest: (t) => Math.sin(t * 2 * Math.PI / 3) * Math.PI / 3, secs: 12 },
};

function run(name, hold) {
  RD.HOLD.on = hold;
  const C = CASES[name], { s, u } = field(), posture = C.posture, crouch = posture === 'crouch', pace = 'walk';
  Object.assign(u, { x: 30, y: 30, path: [], slot: null, memory: null, seen: [], suppression: 0, cooldown: 99, fatigue: 0, roe: 'hold', paceOrder: pace, stanceOrder: posture, posture, facing: 0, angle: 0 });
  s.step(DT);
  if (C.walk) { const r = []; for (let i = 1; i <= 22; i++) r.push({ x: 30 + i, y: 30 }); u.pace = pace; u.paceOrder = pace; u.path = r; }
  const bb = s.poseBuild ? s.poseBuild(u) : null, B = bb ? { h: bb.h, w: bb.w, leg: bb.leg, arm: bb.arm, stride: 1, lean: 0, stance: 1, feet: 0 } : null, hs = B && B.h || 1;
  /* the man's motion record as gl-world.ts motionOf makes it, the hold's part as it is declared there */
  const m = { stride: 0, gp: (u.id * .37) % 1, px: u.x, py: u.y, pa: 0, legT: null, sd: null, across: 0,
    hold: { on: false, at: -1, lx: 0, ly: 0, rx: 0, ry: 0, yaw: [0, 0], off: 0, air: 0, dip: 0, f: [0, 1].map(() => ({ lk: 0, dn: 0, wx: 0, wy: 0, th: 0, ex: 0, ey: 0, et: 0, t0: 0, p: 0 })) } };
  const A = {}, P = new Float64Array(RD.JOINTS * 3), G = crouch ? RD.GAIT.crouch : RD.GAIT[pace], rows = [];
  let t0 = null, held = 0;
  for (let k = 0; k < 60 * (C.secs + 2); k++) {
    s.step(DT);
    if (t0 == null && k >= 30) t0 = s.time;
    const tt = t0 == null ? 0 : s.time - t0, trunk = C.chest(tt);
    u.facing = trunk; u.angle = trunk; u.posture = posture;
    const now = s.time, x = u.x, y = u.y, pa = u.path;
    const moving = u._speed !== undefined ? u._speed > .2 && !!(pa && pa.length) : !!(pa && pa.length);
    const to = moving ? 1 : 0; m.stride = m.stride < to ? Math.min(to, m.stride + 3.2 * DT) : Math.max(to, m.stride - 3.2 * DT);
    const moved = Math.hypot(x - m.px, y - m.py), turn = Math.abs(TW.wrap(trunk - m.pa));
    const vx = (x - m.px) / DT, vy = (y - m.py) / DT; m.px = x; m.py = y; m.pa = trunk;
    const Dm = RD.strideLength(pace, crouch, B, m.stride, null, m.across);
    /* the stride's rate (gl-world.ts motionOf): with the hold, the ground's need or the turn's, as fast as a leg swings;
       standing, only to settle his feet; without it, as it was */
    const sw = DT * (1 - G.duty) / RD.HOLD.swing, H = m.hold;
    const inc = hold ? (moving ? Math.max(Math.min(1.5, moved) / Dm, Math.min(Math.min(turn, 1) * G.duty / RD.HOLD.turn, sw)) : (H.on && (H.air || H.off > RD.HOLD.settle * hs) ? sw : 0))
      : (Math.min(1.5, moved) + Math.min(turn, 1) * .16) / Dm;
    m.gp = (m.gp + inc) % 1;
    const lr = TW.legsStep(m, vx, vy, trunk, moving, m.legT != null ? DT : 0); m.legT = now;
    if (lr.flipped && !SQ) m.gp = (1 - m.gp) % 1;
    const legs = lr.yaw;
    const stepDir = SQ ? TW.stepDirOf(m, legs, m.sd || (m.sd = [1, 0])) : null; m.across = SQ && stepDir ? Math.abs(stepDir[1]) : 0;
    Object.assign(A, { x, y, g: 0, facing: trunk, legs, headYaw: null, moving: moving || m.stride > .02, strideScale: m.stride, pace, phase: 0,
      feet: null, stepDir, weapon: u.weapon, weaponId: u.weaponId, hands: null, hc: 'patrol', rest: false, limbs: null, hcDown: null, work: null, stoop: 0, brace: null, scramble: null,
      gait: { p: m.gp }, build: B, recoil: 0, rise: 0, shove: 0, gunY: 0, gunP: 0, life: { t: now, seed: 1, rate: 1.6, sway: 0 }, posture, aiming: false, rec: null });
    RD.livingPose(P, A);
    const before = hold ? null : P.slice();
    const r = RD.holdFeet(P, A, H, crouch, now);
    if (r) held++;
    if (!hold) assert.ok(!r && !H.on && P.every((v, i) => v === before[i]), 'with the hold off, holdFeet changed the pose');
    RD.plantFeet(P, 0, () => 0, 1, legs, H.on ? H.yaw : undefined);
    H.lx = P[J.lFo * 3]; H.ly = P[J.lFo * 3 + 1]; H.rx = P[J.rFo * 3]; H.ry = P[J.rFo * 3 + 1]; H.at = now;
    const heel = [RD.heelUp[0], RD.heelUp[1]];
    const feet = [0, 1].map(q => {
      const j = q ? J.rFo : J.lFo, yk = H.on ? H.yaw[q] : legs, c = Math.cos(yk), sn = Math.sin(yk), f = rB * Math.cos(p0B + heel[q]);
      const bx = P[j * 3] + c * f, by = P[j * 3 + 1] + sn * f, hb = .18 * Math.cos(heel[q]);
      return { z: P[j * 3 + 2], ball: [bx, by], heel: [bx - c * hb, by - sn * hb], toe: [bx + c * .03, by + sn * .03], down: ((m.gp + q * .5) % 1) < G.duty };
    });
    if (t0 != null) rows.push({ t: tt, feet, dip: H.dip || 0, off: H.off || 0, air: H.air || 0, on: H.on });
  }
  let down = 0, slid = 0, met = 0;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], c = rows[i]; if (c.t < .5) continue;
    for (let q = 0; q < 2; q++) if (a.feet[q].down && c.feet[q].down) { down++; if (Math.hypot(c.feet[q].ball[0] - a.feet[q].ball[0], c.feet[q].ball[1] - a.feet[q].ball[1]) / DT >= .1) slid++; }
    const L = c.feet[0], R = c.feet[1];
    if (L.z < .2 && R.z < .2 && segD(L.heel, L.toe, R.heel, R.toe) < .02) met++;
  }
  return { rows, hs, held, slidPct: 100 * slid / Math.max(1, down), met };
}

const D90 = [run('spot90', false), run('spot90', true)];
check('standing, turning 90 degrees at 90 a second: the planted ball no longer slides', () => {
  const [b, a] = D90;
  assert.ok(b.slidPct > 8, 'before: the ball slid in only ' + b.slidPct.toFixed(1) + '% of down-foot pictures (7.399 about 18%)');
  assert.ok(a.slidPct < 2, 'after: the ball slid in ' + a.slidPct.toFixed(1) + '% of down-foot pictures');
  assert.ok(a.held > 0, 'the hold never held his feet');
});
const DC = [run('crouchScan', false), run('crouchScan', true)];
check('crouched, walking with his chest swept 60 degrees either side: the planted ball no longer slides', () => {
  const [b, a] = DC;
  assert.ok(b.slidPct > 50, 'before: the ball slid in only ' + b.slidPct.toFixed(1) + '% (7.399 about 90%)');
  assert.ok(a.slidPct < 5, 'after: the ball slid in ' + a.slidPct.toFixed(1) + '%');
});
check('the two boots never meet, as drawn', () => {
  for (const [n, r] of [['turning 90', D90[1]], ['crouched, swept', DC[1]]]) assert.equal(r.met, 0, n + ': the boots met in ' + r.met + ' pictures');
});
const S180 = run('spot180', true);
check('turning 180 degrees at 240 a second: his body comes down to a held foot within HOLD.dip and HOLD.sag', () => {
  const R = S180.rows, most = Math.max(...R.map(r => r.dip)), fast = Math.max(...R.slice(1).map((r, i) => Math.abs(r.dip - R[i].dip) / DT));
  assert.ok(most > .005, 'he never came down to a held foot (' + (100 * most).toFixed(1) + ' cm): the turn should need it');
  assert.ok(most <= RD.HOLD.dip * S180.hs + 1e-9, 'he came down ' + (100 * most).toFixed(1) + ' cm, past HOLD.dip');
  assert.ok(fast <= RD.HOLD.sag + 1e-6, 'his body went down or up at ' + fast.toFixed(2) + ' m/s, faster than HOLD.sag');
});
check('a second after the 180 degree turn his feet are back under him and he has stopped stepping', () => {
  const end = S180.rows.filter(r => r.t > 1.75 + 1.2);
  assert.ok(end.length > 10, 'the run ended too soon');
  assert.ok(end.every(r => r.off <= RD.HOLD.settle * S180.hs + 1e-9), 'a foot still out of place by ' + (100 * Math.max(...end.map(r => r.off))).toFixed(1) + ' cm');
  assert.ok(end.every(r => !r.air), 'still stepping a second after the turn');
});
RD.HOLD.on = true;
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

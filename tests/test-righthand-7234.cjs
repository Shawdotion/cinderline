/* Right-handed 7.234: every man had been drawn, and had fought, as his own mirror image. The battle's ground is x east,
   y south, z up, a left-handed frame: facing f his right is (-sin f, cos f), and the figure's frame sent its "left" there.
   Shape and direction:
   - whichever way he faces and however he holds his rifle (low, on the sights, crouched, lying, a pistol), his right
     shoulder, the hand on the grip and the butt are on his right, his left shoulder and left foot on his left
   - a gun's own frame: in the world its right side is his right and its top is up; in his own frame (forward, left, up)
     its right side is his -left, as the holds have it
   - the battle's round leaves the drawn gun (sim.manMuzzle is the pose's muzzle, on along the bore) and it is on his
     right: one world, the line of fire from his right shoulder
   - a round that meets him on his right side wounds his right side (zbody.ts hitPart)
   - hand to hand, a one-handed swing winds up on his right (body.ts, the motor that strikes, as the battle has it)
   - a mark on his suit (gl-world.ts suitMarks, page code run here with its drawing stubbed) lies on the side the arc came
     from, and on that side's arm or leg
   - lying down, his trunk is held by its own front and back (ragdoll.ts lieTrunk): with a pouch on his front only he rests
     on his back face up and on the pouch face down
   node tests/test-righthand-7234.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const RD = CinderRagdoll, J = RD.J, S = CinderSim.Simulation;
let n = 0;
function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { console.log('FAIL ' + name + ': ' + String(e.message).split('\n')[0]); process.exitCode = 1; } }
/* how far a point is to his right (m), facing f from (x, y) */
const right = (p, x, y, f) => (p[0] - x) * -Math.sin(f) + (p[1] - y) * Math.cos(f);
const BUILD = { h: 1, w: 1, lean: 0, stride: 1, stance: 1, feet: 0, seed: 1, rate: 1, steady: 1, quick: 1 };
function pose(o) {
  const out = new Float32Array(64 * 3);
  RD.livingPose(out, Object.assign({ x: 10, y: 20, g: 0, facing: 0, posture: 'stand', moving: false, pace: 'walk', phase: 0, aiming: false, weapon: 'rifle', weaponId: 'm4a1',
    hc: 'low', build: BUILD, gait: { p: 0 }, strideScale: 0, gunY: 0, gunP: 0, life: { t: 0, seed: 1, rate: 1.6, sway: 0 } }, o));
  return out;
}
const at = (P, j) => [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]];

test('Whichever way he faces and however he holds it, his rifle is on his right and his left side is his left', () => {
  const holds = [{}, { aiming: true, hc: 'aim' }, { posture: 'crouch', aiming: true, hc: 'aim' }, { posture: 'prone', aiming: true, hc: 'aim' },
    { weapon: 'pistol', weaponId: 'm9', aiming: true, hc: 'aim' }, { moving: true, strideScale: 1, gait: { p: .3 } }];
  let worst = 1;
  for (let k = 0; k < 8; k++) for (const h of holds) {
    const f = -Math.PI + k * Math.PI / 4 + .1, P = pose(Object.assign({ facing: f }, h)), r = j => right(at(P, j), 10, 20, f);
    assert(r(J.rSh) > .15 && r(J.lSh) < -.15, 'his shoulders: right ' + r(J.rSh).toFixed(2) + ', left ' + r(J.lSh).toFixed(2));
    assert(r(J.lFo) < 0 && r(J.rFo) > 0, 'his feet');
    assert(r(J.rHa) > 0 && r(J.butt) > 0, 'the grip hand and the butt on his right (' + JSON.stringify(h) + '): ' + r(J.rHa).toFixed(2) + ', ' + r(J.butt).toFixed(2));
    worst = Math.min(worst, r(J.rHa), r(J.butt));
  }
  console.log('  the grip hand and the butt at least ' + (worst * 100).toFixed(0) + ' cm to his right in every hold and facing');
  /* the pose's fast path (Speed 7.3) puts him into the world as the slow one does, a man of his own build walking: it had
     lost his build once, a slip found by the field kit's planted feet */
  const SD = S.speedDraw, was = SD && SD.on, built = { h: 1.03, w: 1.05, lean: .02, stride: 1.04, stance: 1.1, feet: .06 };
  try {
    for (const f of [0, 2.1]) {
      const o = { facing: f, moving: true, strideScale: 1, gait: { p: .37 }, build: built };
      if (SD) SD.on = true; const A = pose(o);
      if (SD) SD.on = false; const B = pose(o);
      let d = 0; for (let i = 0; i < 17 * 3; i++) d = Math.max(d, Math.abs(A[i] - B[i]));
      assert(d < 1e-6, 'the fast pose and the slow one differ by ' + d.toFixed(4) + ' m');
    }
  } finally { if (SD) SD.on = was; }
});

test('A gun\'s own frame: its right side is his right in the world and his -left in his own frame, its top up', () => {
  for (const f of [0, 1.1, -2.4]) {
    const G = RD.gunFrame(Math.cos(f), Math.sin(f), 0, f);
    assert(G[0] * -Math.sin(f) + G[1] * Math.cos(f) > .99, 'the world: right side (' + G[0].toFixed(2) + ', ' + G[1].toFixed(2) + ')');
    assert(G[5] > .99, 'the world: its top up');
  }
  const L = RD.gunFrame(1, 0, 0, 0, true);
  assert(L[1] < -.99 && L[5] > .99, 'his own frame: right is -y, top up');
  /* held steep (a rifle at the port), its side is his own right from his facing, not the axis's */
  const st = RD.gunFrame(.05, 0, .999, Math.PI / 2);
  assert(st[0] < -.95, 'steep, facing south, its right side is west: ' + st[0].toFixed(2));
});

/* A rifleman alone in a cleared field */
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.transports = [];
  return s;
}
test('The battle\'s round leaves the drawn gun, from his right shoulder', () => {
  const s = field(), u = Object.assign(s.units[0], { alive: true, dead: false, x: 300, y: 300, posture: 'stand', path: [], hp: 100, wounds: [], weapon: 'RIFLE', weaponId: 'm4a1' });
  for (const [f, posture] of [[0, 'stand'], [2.2, 'crouch'], [-1, 'prone']]) {
    u.posture = posture; u.angle = f;
    const K = s.manMuzzle(u, f);
    assert(K, 'a muzzle');
    const b = s.poseBuild ? s.poseBuild(u) : null, P = new Float32Array(17 * 3);
    RD.livingPose(P, { x: u.x, y: u.y, g: s.heightAt(u.x, u.y), facing: f, posture, aiming: true, moving: false, phase: 0, weapon: u.weapon, weaponId: u.weaponId, build: b });
    const m = at(P, J.muzzle), d = Math.hypot(m[0] + K.ax * .02 - K.x, m[1] + K.ay * .02 - K.y, m[2] + K.az * .02 - K.z);
    assert(d < 1e-6, 'the battle\'s muzzle is the drawn pose\'s: ' + d);
    assert(right([K.x, K.y], u.x, u.y, f) > .02, posture + ': the muzzle on his right of his middle: ' + right([K.x, K.y], u.x, u.y, f).toFixed(3));
    assert(right(at(P, J.butt), u.x, u.y, f) > .05, posture + ': the butt in his right shoulder');
  }
});

test('A round that meets his right side wounds his right side', () => {
  const s = field(), u = Object.assign(s.units[0], { alive: true, dead: false, x: 300, y: 300, posture: 'stand', path: [], hp: 100, wounds: [] });
  for (const f of [0, 1.3, -2.7]) {
    u.angle = f;
    const R = s.hitPart(u, { x: u.x - Math.sin(f) * .22, y: u.y + Math.cos(f) * .22, z: 1.2, hitRegion: 'arms' });
    const L = s.hitPart(u, { x: u.x + Math.sin(f) * .22, y: u.y - Math.cos(f) * .22, z: 1.2, hitRegion: 'arms' });
    assert.equal(R.side, 'r', 'on his right'); assert.equal(L.side, 'l', 'on his left');
  }
});

test('Hand to hand, a one-handed swing winds up over his right shoulder', () => {
  const s = field(), u = Object.assign(s.units[0], { alive: true, dead: false, x: 300, y: 300, posture: 'stand', path: [], hp: 100, wounds: [], angle: 0 });
  const knife = { key: 'knife', phys: { m: .2, L: .32, pob: .02, Ig: .003, hit: .16, hands: 1, edge: { sharp: .8 }, point: { sharp: .9 } } };
  for (const f of [0, 2]) {
    u.angle = f; delete u._bp;
    const p = s.bodyIntent(u, 'strike', { obj: knife, tech: 'swing', target: { x: u.x + Math.cos(f) * 1.1, y: u.y + Math.sin(f) * 1.1, z: 1.5 }, skill: .5, fear: 0 });
    assert(p && p.tContact > p.t0, 'a swing planned');
    let most = -9;
    for (let k = 0; k <= 10; k++) { const q = s.bodyPointAt(u, p.t0 + (p.tContact - p.t0) * k / 10); if (q) most = Math.max(most, right(q.p, u.x, u.y, f)); }
    assert(most > .1, 'the knife out on his right on its way: ' + most.toFixed(2) + ' m');
  }
});
test('A mark on his suit lies on the side the arc came from, on that side\'s arm or leg', () => {
  /* the page's own function (gl-world.js, from its constants to glLiving), its drawing calls stubbed: where it lays a mark
     it notes the point (m.drawn) */
  const w = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8'), i = w.indexOf('const SUIT_P='), j = w.indexOf('function glLiving(');
  assert(i > 0 && j > i, 'no suitMarks in gl-world.js');
  const none = () => 0, make = new Function('window', 'POSE', 'J', 'RD', 'C', 'disc', 'seg', 'dressOf', 'limbsFor', w.slice(i, j) + '\nreturn suitMarks;');
  for (const f of [0, 2.3]) {
    const P = pose({ facing: f }), near = (q, a, b) => Math.hypot(q[0] - P[a * 3], q[1] - P[a * 3 + 1], q[2] - P[a * 3 + 2]) < Math.hypot(q[0] - P[b * 3], q[1] - P[b * 3 + 1], q[2] - P[b * 3 + 2]);
    for (const joint of ['chest', 'arm', 'leg', 'head']) for (const side of [1, -1]) {
      /* gore-fx.ts suitMark's angle: the channel's start less his facing, growing to his right as the world's angles do */
      const m = { joint, ang: side * 1.2, n: 1, kind: 8, size: .05, alpha: .5, rgb: [0, 0, 0], seed: .3, streak: false };
      make({ CinderGore: { suitMarksOf: () => [m] } }, P, J, RD, { packColour: none }, none, none, () => null, none)({ id: 1 }, P);
      assert(m.drawn, 'no mark drawn');
      const r = right(m.drawn, 10, 20, f) * side;
      assert(r > .04, joint + ': an arc from his ' + (side > 0 ? 'right' : 'left') + ' marked him ' + (r * 100).toFixed(1) + ' cm toward that side');
      if (joint === 'arm') assert(near(m.drawn, side > 0 ? J.rEl : J.lEl, side > 0 ? J.lEl : J.rEl), 'the mark on the other arm');
      if (joint === 'leg') assert(near(m.drawn, side > 0 ? J.rKn : J.lKn, side > 0 ? J.lKn : J.rKn), 'the mark on the other leg');
    }
  }
});
test('Lying down, a trunk with a pouch on its front rests on his back face up and on the pouch face down', () => {
  /* ragdoll.ts lieTrunk (Lying on it 7.232) finds his drawn trunk's lowest point from his front and his left. Every carrier
     kit.ts builds is the same in front and behind, so that alone cannot tell his front from his back; a 6 cm pouch on his
     front only can. Dropped as test-lie-7232.cjs drops him (his standing figure turned about his pelvis), let settle. */
  const TR = S.trunkOf(S.bodySizeModel.standard, 'issue', true);
  const T = Object.assign({}, TR, { vest: Object.assign({}, TR.vest, { parts: TR.vest.parts.concat([[.16, 0, .06, .06, .45, .83]]) }) });
  for (const over of ['back', 'front']) {
    const P0 = new Float32Array(RD.JOINTS * 3);
    RD.livingPose(P0, { x: 0, y: 0, g: 0, facing: 0, posture: 'stand', moving: false, aiming: false, weapon: null, build: 1 });
    const px = P0[J.pelvis * 3], py = P0[J.pelvis * 3 + 1], pz = P0[J.pelvis * 3 + 2], k = over === 'back' ? -1 : 1;
    for (let j = 0; j < RD.JOINTS; j++) { const o = j * 3, x = P0[o] - px, z = P0[o + 2] - pz; P0[o] = k * z; P0[o + 1] -= py; P0[o + 2] = -k * x; }
    let lo = Infinity; for (let j = 0; j < RD.JOINTS; j++) lo = Math.min(lo, P0[j * 3 + 2]);
    for (let j = 0; j < RD.JOINTS; j++) P0[j * 3 + 2] += .25 - lo;
    const rd = new RD.Ragdoll(P0, { mode: 'dropped', duration: .3, facing: 0, seed: 3, heightAt: () => 0, boxes: [], alive: 0, trunk: T });
    for (let i = 0; i < 600 && !rd.done; i++) rd.step(RD.SUB * 4);
    /* the lowest point of his drawn trunk: its parts about his trunk's line, his front across x up and his left front x up */
    const P = rd.p, V = j => [P[j * 3], P[j * 3 + 1], P[j * 3 + 2]], pe = V(J.pelvis), ch = V(J.chest);
    let U = [ch[0] - pe[0], ch[1] - pe[1], ch[2] - pe[2]]; const tl = Math.hypot(...U); U = U.map(v => v / tl);
    const A = [P[J.rSh * 3] - P[J.lSh * 3], P[J.rSh * 3 + 1] - P[J.lSh * 3 + 1], P[J.rSh * 3 + 2] - P[J.lSh * 3 + 2]];
    let F = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]]; const fl = Math.hypot(...F); F = F.map(v => v / fl);
    const Lz = F[0] * U[1] - F[1] * U[0], tilt = Math.sqrt(Math.max(0, 1 - U[2] * U[2]));
    let low = Infinity;
    for (let s = 0; s <= 20; s++) {
      const f = s / 20, w = s === 0 || s === 20 ? 1 : tilt, cz = pe[2] + U[2] * tl * f, sd = (T.side[0] + (T.side[1] - T.side[0]) * f) / 2;
      const parts = [[0, 0, (T.mid[0] + (T.mid[1] - T.mid[0]) * f) / 2], [0, T.spread, sd], [0, -T.spread, sd]];
      for (const q of T.vest.parts) if (f >= q[4] && f <= q[5]) parts.push([q[0], q[1], q[2] + (q[3] - q[2]) * (q[5] > q[4] ? (f - q[4]) / (q[5] - q[4]) : 0)]);
      for (const [cf, cl, r] of parts) low = Math.min(low, cz + F[2] * cf + Lz * cl - r * w);
    }
    console.log('  on his ' + over + ' (his front facing ' + (F[2] > .5 ? 'up' : F[2] < -.5 ? 'down' : 'aside') + '): his drawn trunk\'s lowest point ' + (low * 100).toFixed(1) + ' cm off the floor');
    assert(low > -.004 && low < .012, 'on his ' + over + ' his trunk ' + (low < 0 ? 'in the floor' : 'held off it') + ' by ' + (Math.abs(low) * 100).toFixed(1) + ' cm');
  }
});
console.log(n + ' passed');

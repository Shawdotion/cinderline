/* The throw 7.205: a throw is the man's body, and what leaves his hand is what the motion gave it. Shape and direction:
   - a heavier thing leaves slower, about as Cross (2004) measured (speed as mass to a power near -0.2)
   - overarm, the parts reach their top speeds from the ground up: hips, then trunk, then the elbow and the arm turned in
   - more effort throws faster, and a stronger man throws faster than a weaker one
   - a grenade at all his effort carries about as far as the field manual's average soldier (35 m)
   - in a battle, a sandbag thrown with G at a mark 2 m off goes in both hands, swung up, lands near the mark, and his
     hands are free after; it is in his hands until the chain lets it go and leaves at the chain's speed
   - with the model off, the old throw still throws
   node tests/test-throw-7205.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TB = S.throwModel, dt = 1 / 30, D = 180 / Math.PI;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
const B = TB.chainBody(null, null);
const THINGS = {
  ball: { m: 0.145, l: 0.074, w: 0.074, h: 0.074 }, grenade: { m: 0.4, l: 0.09, w: 0.064, h: 0.064 },
  pistol: { m: 0.95, l: 0.2, w: 0.035, h: 0.14 }, med3: { m: 3, l: 0.23, w: 0.23, h: 0.23 },
};
const speed = r => Math.hypot(r.vRel[0], r.vRel[1], r.vRel[2]);

test('a heavier thing leaves the hand slower, about as Cross measured', () => {
  const v = {};
  for (const k in THINGS) v[k] = speed(TB.run(B, TB.styles.over, THINGS[k], { eps: 1, el: 0.55 }));
  console.log('  overarm, all his effort: ' + Object.keys(v).map(k => k + ' ' + v[k].toFixed(1)).join(', ') + ' m/s');
  assert.ok(v.ball > v.grenade && v.grenade > v.pistol && v.pistol > v.med3, 'slower with every step up in mass');
  const p = Math.log(v.med3 / v.ball) / Math.log(THINGS.med3.m / THINGS.ball.m);
  console.log('  speed as mass to the power ' + p.toFixed(2) + ' (Cross 2004: about -0.21)');
  assert.ok(p < -0.1 && p > -0.35, 'the power: ' + p.toFixed(2));
});

test('overarm, the parts reach their top speeds from the ground up', () => {
  const r = TB.run(B, TB.styles.over, THINGS.ball, { eps: 1, el: 0.55 }), q = r.q, N = TB.N, dtt = r.dt, NM = TB.NAMES;
  /* the time of each joint's top speed in the drive, from the record */
  const when = j => { let best = 0, at = 0; for (let i = 1; i < r.n; i++) { if (i * dtt > r.tRel + 0.01) break; const w = Math.abs(q[i * N + j] - q[(i - 1) * N + j]) / dtt; if (w > best) { best = w; at = i * dtt; } } return { at, best }; };
  const hips = when(NM.indexOf('yp')), elbow = when(NM.indexOf('ka')), turn = when(NM.indexOf('ga'));
  /* the trunk's own turn in space: the hips' and the trunk's on them */
  let tb = 0, ta = 0;
  for (let i = 1; i < r.n && i * dtt <= r.tRel + 0.01; i++) { const a = q[i * N + 2] + q[i * N + 3], b = q[(i - 1) * N + 2] + q[(i - 1) * N + 3], w = Math.abs(a - b) / dtt; if (w > tb) { tb = w; ta = i * dtt; } }
  console.log('  top speeds: hips ' + Math.round(hips.best * D) + ' deg/s at ' + (hips.at * 1000).toFixed(0) + ' ms, trunk ' + Math.round(tb * D) + ' at ' + (ta * 1000).toFixed(0) + ', elbow ' + Math.round(elbow.best * D) + ' at ' + (elbow.at * 1000).toFixed(0) + ', arm turned in ' + Math.round(turn.best * D) + ' at ' + (turn.at * 1000).toFixed(0) + '; it leaves the hand at ' + (r.tRel * 1000).toFixed(0) + ' ms');
  assert.ok(hips.at < ta && ta < Math.max(elbow.at, turn.at), 'hips, then trunk, then the arm');
  assert.ok(hips.best * D > 400 && hips.best * D < 900, 'the hips in the pitchers\' band (Kageyama 2015: 714)');
});

test('more effort throws faster, and a stronger man throws faster', () => {
  const v = [0.35, 0.65, 1].map(e => speed(TB.run(B, TB.styles.swing2, { m: 17, l: 0.5, w: 0.28, h: 0.11, kind: 'sandbag' }, { eps: e, el: 0.75 })));
  console.log('  a 17 kg sandbag swung up at a third, two thirds and all his effort: ' + v.map(x => x.toFixed(2)).join(', ') + ' m/s');
  assert.ok(v[0] < v[1] && v[1] < v[2], 'faster with effort');
  const strong = Object.assign({}, B, { str: 1.3, key: 'strong' }), weak = Object.assign({}, B, { str: 0.75, key: 'weak' });
  const vs = speed(TB.run(strong, TB.styles.swing2, { m: 17, l: 0.5, w: 0.28, h: 0.11 }, { eps: 1, el: 0.75 })), vw = speed(TB.run(weak, TB.styles.swing2, { m: 17, l: 0.5, w: 0.28, h: 0.11 }, { eps: 1, el: 0.75 }));
  console.log('  the same throw by a man of 1.3 the standard strength ' + vs.toFixed(2) + ', of 0.75 ' + vw.toFixed(2) + ' m/s');
  assert.ok(vs > v[2] && v[2] > vw, 'by strength');
});

test('a grenade at all his effort carries about as far as the field manual\'s average soldier', () => {
  const pl = TB.plan(null, { x: 0, y: 0, id: 1 }, THINGS.grenade, { x: 100, y: 0, z: 0, far: true }, { noNoise: true });
  /* in still air, as the battle flies a grenade (grenades.ts: its arc by gravity alone) */
  const W = pl.W, v = Math.hypot(...W.vRel), vx = v * Math.cos(W.elRel), vz = v * Math.sin(W.elRel), R = W.pRel[0] + vx * (vz + Math.sqrt(vz * vz + 2 * 9.81 * W.pRel[2])) / 9.81;
  console.log('  ' + pl.style + ', ' + v.toFixed(1) + ' m/s at ' + (W.elRel * D).toFixed(0) + ' deg from ' + W.pRel[2].toFixed(2) + ' m: ' + R.toFixed(1) + ' m (FM 23-30: 35 m)');
  assert.equal(pl.style, 'over');
  assert.ok(R > 30 && R < 42, 'carries ' + R.toFixed(1) + ' m');
});

function man(seed) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(seed || 741);
  const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const w of s.units) if (w !== u && Math.hypot(w.x - u.x, w.y - u.y) < 40) w.x += 80;
  s.possess(u); s.playerStance(u, 'stand'); u.ctrl.yaw = 0;
  for (let i = 0; i < 20; i++) s.step(dt);
  return { s, u };
}
function throwAt(s, u, kind, dist) {
  const t = s.thingAdd(kind, { x: u.x + 0.8, y: u.y });
  for (let i = 0; i < 40; i++) s.step(dt);
  s.thingTake(u, t);
  for (let i = 0; i < 30; i++) s.step(dt);
  const at = { x: u.x + dist, y: u.y };
  at.z = s.heightAt(at.x, at.y);
  return { t, at, r: s.playerThrowThing(u, at) };
}

test('in a battle a sandbag thrown with G goes in both hands, swung up, near the mark, and leaves at the chain\'s speed', () => {
  const { s, u } = man();
  const { t, at, r } = throwAt(s, u, 'sandbag', 2.0);
  assert.ok(r.ok, r.words);
  assert.equal(r.plan.style, 'swing2');
  console.log('  ' + r.words);
  const W = r.plan.W, t0 = s.time;
  let left = null, touch = null, inHands = true;
  for (let i = 0; i < 300; i++) {
    s.step(dt);
    if (left == null && t.held !== u) { left = s.time - t0; inHands = left >= W.tRel - 1.5 * dt; }
    if (left != null && !touch && t.nc > 0) touch = { x: t.px, y: t.py };
    if (left != null && t.asleep) break;
  }
  const v = TB.lastRelease.v, vc = Math.hypot(...W.vRel);
  console.log('  in his hands ' + (left || 0).toFixed(2) + ' s (the chain lets go at ' + W.tRel.toFixed(2) + '); left at ' + v.toFixed(2) + ' m/s (the chain: ' + vc.toFixed(2) + '); first touch ' + (touch ? Math.hypot(touch.x - at.x, touch.y - at.y).toFixed(2) : '-') + ' m from the mark');
  assert.ok(inHands, 'held until the chain lets it go');
  assert.ok(Math.abs(v - vc) < 0.05 * vc, 'at the chain\'s speed');
  assert.ok(touch && Math.hypot(touch.x - at.x, touch.y - at.y) < 0.8, 'near the mark');
  for (let i = 0; i < 60; i++) s.step(dt);
  assert.ok(!u.carry && !u.throwing, 'his hands free after');
});

test('with the model off, the old throw still throws', () => {
  TB.on = false;
  try {
    const { s, u } = man();
    const { t, r } = throwAt(s, u, 'sandbag', 2.0);
    assert.ok(r.ok, r.words);
    const x0 = t.px;
    for (let i = 0; i < 120; i++) s.step(dt);
    assert.ok(!t.held && t.px - x0 > 0.5, 'thrown: ' + (t.px - x0).toFixed(2) + ' m');
  } finally { TB.on = true; }
});
console.log(n + ' passed');

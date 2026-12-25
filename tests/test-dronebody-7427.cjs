/* Small things in the hand 7.427: a drone as a body that a thing can strike (drone-body.ts). Shape and direction, on a skirmish
   (one section a side, 480 m, seed 7):
   - each kind weighs what its parts weigh, and its body turns about its own three axes
   - closing at 60 m/s in a thirtieth of a second, whatever touches is met: nothing goes through (against 1200 slices)
   - a pistol thrown into an FPV coming at 25 m/s: momentum is kept, it comes down as a body with its own way on it, it is
     counted once as struck down, and the log says who did it and with what
   - steel breaks a turning blade, hide does not; with three propellers a quad turns over, on five a hexacopter goes home
   - a beer bottle thrown hard onto a frame breaks on it, and its pieces come on and are stopped by it as well
   - the fuze goes off for a hard knock along its axis, not for one across it; a small knock is flown out of
   - what lies where it fell is not up, not heard, and does not move again
   - switched off, the pistol goes through; and with nothing thrown the drones fly as they do without all this
   node tests/test-dronebody-7427.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const S = CinderSim.Simulation, DB = S.droneBody, TH = S.thingsModel, SO = S.solidsModel;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
const settings = drones => ({ aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR',
  environment: 'woodland', fires: 'off', drones, factions: ['coalition', 'legion'], squadsBlue: 1, squadsRed: 1, armour: 'none',
  transport: 'none', fireSupport: 'none' });
S.settings = settings(0);
const sim = new S(7), dt = 1 / 60; sim.setAutoplay(false);
for (let i = 0; i < 10; i++) sim.step(1 / 30);
const u = sim.units.find(q => q.team === 0 && q.alive && !q.vehicle), at = { x: 339, y: 290 };
let blasts = []; sim.blast = p => { blasts.push([p.x, p.y, p.z]); };
const step = n => { for (let i = 0; i < (n || 1); i++) { u.path = []; u.x = at.x; u.y = at.y; sim.step(dt); } };
step();
const g = sim.heightAt(at.x, at.y);
/* one hanging in the air as the rule has it, six metres in front of him */
const hang = (kind, o) => {
  const d = sim.launchDrone(1, kind);
  Object.assign(d, { state: 'STATION', x: at.x + 6, y: at.y, z: g + 8, alt: 8, vx: 0, vy: 0, vz: 0, heading: Math.PI, pitch: 0, roll: 0, speed: 0, watch: { x: at.x + 6, y: at.y }, until: sim.time + 900, moveAt: sim.time + 900, bombs: kind === 'drop' ? 2 : 0 }, o || {});
  step(4); blasts = [];
  return d;
};
const away = d => { const B = DB.bodyOf(d); d.state = 'GONE'; d.loose = false; if (B) sim.thingRemove(B); step(2); };
/* a place on a drone, from its own axes to the world's */
const on = (d, p) => { const R = DB.axesOf(d.heading, d.pitch || 0, d.roll || 0); return { x: d.x + R[0] * p[0] + R[1] * p[1] + R[2] * p[2], y: d.y + R[3] * p[0] + R[4] * p[1] + R[5] * p[2], z: d.z + R[6] * p[0] + R[7] * p[1] + R[8] * p[2] }; };

check('each kind weighs what its parts weigh', () => {
  for (const [kind, lo, hi] of [['isr', .85, .95], ['drop', 6.5, 7.5], ['fpv', 2.6, 3], ['wing', 13, 15]]) {
    const X = DB.of({ kind, bombs: 2 }), Q = X.Q, J = X.J, col = i => [Q[i], Q[3 + i], Q[6 + i]];
    assert.ok(X.m > lo && X.m < hi, kind + ' ' + X.m);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) {
      const a = col(i), b = col(k), v = a.reduce((s, x, r) => s + x * (J[3 * r] * b[0] + J[3 * r + 1] * b[1] + J[3 * r + 2] * b[2]), 0);
      assert.ok(Math.abs(v - (i === k ? X.I[i] : 0)) < 1e-9, kind + ' does not turn about its own axes');
    }
  }
});

check('at 60 m/s and a thirtieth of a second nothing goes through', () => {
  let seed = 5; const R = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const X = DB.of({ kind: 'fpv' }), t = sim.thingAdd('pistol', { x: at.x, y: at.y, z: g + 40 }, {}), L = DB.pieces(t), T = 1 / 30, unit = q => { const n = Math.hypot(...q); return q.map(v => v / n); };
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const turn = (q, w, s) => { const n = Math.hypot(...w), k = Math.sin(n * s / 2) / n; return mul(q, [Math.cos(n * s / 2), w[0] * k, w[1] * k, w[2] * k]); };
  const mat = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
  const put = (R9, p, c) => [0, 1, 2].map(i => p[i] + R9[3 * i] * c[0] + R9[3 * i + 1] * c[1] + R9[3 * i + 2] * c[2]);
  let met = 0;
  for (let n = 0; n < 40; n++) {
    const qa = unit([R() - .5, R() - .5, R() - .5, R() - .5]), qb = unit([R() - .5, R() - .5, R() - .5, R() - .5]), wa = [R() * 20 - 10, R() * 20 - 10, R() * 20 - 10], wb = [R() * 80 - 40, R() * 80 - 40, R() * 80 - 40];
    const m = .2 + .6 * R(), a0 = [60 * T * m, (R() - .5) * .5, (R() - .5) * .5], pa = s => [a0[0] - 25 * T * s, a0[1], a0[2]], pb = s => [35 * T * s, 0, 0];
    const H = DB.meet(X.parts, DB.way(pa(0), qa, pa(1), turn(qa, wa, T)), L, DB.way(pb(0), qb, pb(1), turn(qb, wb, T)), null, null);
    let hit = -1;
    for (let k = 0; k <= 1200 && hit < 0; k++) {
      const s = k / 1200, Ra = mat(turn(qa, wa, T * s)), Rb = mat(turn(qb, wb, T * s)), A = pa(s), B = pb(s);
      for (const p of X.parts) for (const c of L) {
        const x = put(Ra, A, p.c), y = put(Rb, B, c.c);
        if (hit < 0 && Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < p.rb + c.rb && DB.apart(p, Ra, A, c, Rb, B) <= 0) hit = s;
      }
    }
    if (hit >= 0) { met++; assert.ok(H && H.s <= hit + 1e-9, 'pass ' + n + ' touches at ' + hit + ' and is met at ' + (H && H.s)); }
  }
  sim.thingRemove(t);
  assert.ok(met >= 10, 'only ' + met + ' of 40 touched: no test');
});

check('a thrown pistol brings an FPV down: momentum kept, its way kept, counted once, and said', () => {
  const d = sim.launchDrone(1, 'fpv'), lost = sim.drones.stats[1].lost.struck, V = 25;
  Object.assign(d, { fiber: false, state: 'TERMINAL', terminalAt: sim.time, target: { id: u.id, x: u.x, y: u.y }, targetId: u.id, x: at.x + 20, y: at.y, z: g + 6.4, vx: -V * .966, vy: 0, vz: -V * .259, heading: Math.PI, pitch: -.8, roll: 0, speed: V, alt: 45 });
  let t = null, p0 = null, B = null;
  CinderEngine.system({ name: 'test-before', reads: ['things', 'drones'], writes: ['things'], phase: 'end', after: ['things'], before: ['drone-body'], run(s, h) { if (t && !d.loose) { const b = DB.asBody(s, d, h); p0 = [0, 1, 2].map(i => b.m * [b.vx, b.vy, b.vz][i] + t.m * [t.vx, t.vy, t.vz][i]); } } });
  for (let i = 0; i < 90 && !d.loose; i++) {
    if (!t && d.x - at.x < 9) {
      const T = 5 * dt, l = Math.hypot(d.vx, d.vy, d.vz), v = [-d.vx / l, -d.vy / l, -d.vz / l];
      t = sim.thingAdd('pistol', { x: d.x + d.vx * T - v[0] * 15 * T, y: d.y + d.vy * T - v[1] * 15 * T, z: d.z + d.vz * T - v[2] * 15 * T + .5 * 9.81 * T * T, vx: v[0] * 15, vy: v[1] * 15, vz: v[2] * 15, wy: 9 }, {});
      t.thrownBy = u; t.thrownUntil = sim.time + .5;
    }
    step();
  }
  B = DB.bodyOf(d);
  assert.ok(d.loose && B, 'not met: ' + d.state);
  const p1 = [B.m * B.vx + t.m * t.vx, B.m * B.vy + t.m * t.vy, B.m * B.vz + t.m * t.vz];
  assert.ok(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) < 1e-9, 'momentum ' + p0 + ' -> ' + p1);
  assert.ok(d.struck && d.state === 'LOST' && d.target === null && B.vx < -8 && d.q.length === 4 && d.q0.length === 7, JSON.stringify([d.struck, d.state, B.vx]));
  assert.equal(sim.drones.stats[1].lost.struck, lost + 1);
  assert.ok(sim.events.some(e => e.title === 'DRONES' && /knocks the drone down with a thrown pistol/.test(e.body)), 'nothing said');
  for (let i = 0; i < 700 && d.state === 'LOST'; i++) step();
  assert.equal(d.state, 'DOWN'); assert.equal(sim.drones.stats[1].lost.struck, lost + 1);
  if (!blasts.length) {
    step(260);
    const p = [d.x, d.y, d.z]; step(120);
    assert.ok(DB.bodyOf(d).asleep && d.quiet && d.q0 === null && Math.hypot(d.x - p[0], d.y - p[1], d.z - p[2]) < 1e-9 && sim.drones.loose === 0, 'it does not lie still');
    assert.equal(sim.dronesReport().up[1].length, 0);
  }
  away(d); if (sim.things.indexOf(t) >= 0) sim.thingRemove(t);
});

check('steel breaks a turning blade, hide does not; a quad on three turns over, a hexacopter on five goes home', () => {
  const f = hang('fpv'), hub = [.11, .11, .03];
  assert.equal(sim.droneStrikeAt(f, on(f, hub), { x: 0, y: 0, z: -.05 }, { mat: 'hide' }).broke, false);
  assert.equal(sim.droneStrikeAt(f, on(f, hub), { x: 0, y: 0, z: -.05 }, { mat: 'steel' }).broke, true);
  away(f);
  const q = hang('isr'); let over = 1;
  assert.ok(sim.droneStrikeAt(q, on(q, [.12, -.14, .05]), { x: 0, y: 0, z: -.1 }, { mat: 'steel' }).struck);
  for (let i = 0; i < 40; i++) { step(); over = Math.min(over, Math.cos(q.pitch) * Math.cos(q.roll)); }
  assert.ok(over < 0, 'the quad never turned over: ' + over.toFixed(2)); assert.ok(q.loud !== null && q.loud <= .75, 'heard as whole: ' + q.loud);
  away(q);
  const h = hang('drop'), z = h.z;
  assert.equal(sim.droneStrikeAt(h, on(h, [.52, 0, .07]), { x: 0, y: 0, z: -.3 }, { mat: 'steel' }).struck, false);
  step(40);
  assert.ok(!h.struck && h.state === 'RTB' && !h.loose && h.props === 1 && h.z > z - .5, JSON.stringify([h.state, h.loose, h.props, z - h.z]));
  away(h);
});

check('a beer bottle breaks on the frame by its own law, and its pieces do not go through either', () => {
  const d = hang('drop'), t = sim.propAdd('bottle', { x: d.x, y: d.y, z: d.z + 1, vz: -15 }, {});
  let p0 = null;
  for (let i = 0; i < 20 && sim.things.includes(t); i++) { const b = DB.asBody(sim, d, dt); p0 = b.m * b.vz + t.m * (t.vz - 9.81 * dt); step(); }
  const L = sim.things.filter(q => q.geo && q.geo.of === t.id), B = DB.bodyOf(d);
  assert.ok(L.length >= 5 && Math.abs(L.reduce((a, q) => a + q.m, 0) - t.m) < 1e-9 && B, L.length + ' pieces');
  assert.ok(Math.abs(B.m * B.vz + L.reduce((a, q) => a + q.m * q.vz, 0) - p0) < .15, 'its push went nowhere');
  step(2);
  for (const q of L) assert.ok(q.vz > -4 && q.pz > d.z, 'a ' + q.geo.name + ' went on through at ' + q.vz.toFixed(1) + ' m/s');
  for (const q of L) sim.thingRemove(q);
  away(d);
});

check('the fuze: hard along its axis, not across it; a small knock is flown out of', () => {
  const a = hang('fpv', { state: 'HUNT' }), s = sim.droneStrikeAt(a, on(a, [.31, .045, -.055]), { x: 0, y: 8, z: 0 }, { mat: 'steel' });
  assert.equal(s.part, 'nose'); assert.equal(s.burst, false); away(a);
  const b = hang('fpv', { state: 'HUNT' }), n = on(b, [.335, 0, -.055]), R = DB.axesOf(b.heading, b.pitch, b.roll);
  blasts = [];
  assert.equal(sim.droneStrikeAt(b, n, { x: -8 * R[0], y: -8 * R[3], z: -8 * R[6] }, { mat: 'steel' }).burst, true);
  assert.ok(blasts.length === 1 && Math.hypot(blasts[0][0] - b.x, blasts[0][1] - b.y, blasts[0][2] - b.z) < .5 && !DB.bodyOf(b), 'it did not go off where it was');
  away(b);
  const c = hang('isr');
  assert.equal(sim.droneStrikeAt(c, on(c, [0, 0, .04]), { x: .3, y: .1, z: -.2 }, { mat: 'wood' }).struck, false);
  step(60);
  assert.ok(!c.loose && !c.struck && c.state === 'STATION', c.state);
  away(c);
});

check('switched off, the pistol goes through it; and with nothing thrown the drones fly as they did', () => {
  DB.on = false;
  const d = hang('isr'), t = sim.thingAdd('pistol', { x: d.x - 1.5, y: d.y, z: d.z + .05, vx: 15 }, {});
  for (let i = 0; i < 20; i++) step();
  DB.on = true;
  assert.ok(!d.loose && !d.struck && t.px > d.x + 1, 'it was met');
  sim.thingRemove(t); away(d);
  const fly = on => {
    DB.on = on; S.settings = settings(3);
    const F = S.droneModel.firstLaunch, L = S.droneModel.launchEvery; S.droneModel.firstLaunch = [1, 3]; S.droneModel.launchEvery = [2, 4];
    const s = new S(3); s.setAutoplay(true);
    for (let i = 0; i < 450; i++) s.step(1 / 30);
    S.droneModel.firstLaunch = F; S.droneModel.launchEvery = L; DB.on = true;
    return s.drones.list.map(q => [q.id, q.state, q.x, q.y, q.z, q.heading].join(',')).join(';');
  };
  const a = fly(true), b = fly(false);
  assert.ok(a.length > 40, 'no drones flew'); assert.equal(a, b);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

/* Touchdown 7.120: a helicopter flies on through the end of its route, and comes down onto its legs. Shape and direction:
   - the step its route runs out it is handed to its approach and flown there, its speed's worth of way; a hold's and
     the way out's too, and its take-off's end into its route: no step stands still while it has speed
   - its sink at touchdown is taken over its legs' stroke, over several steps, not stopped in one
   - each type's legs take the sink their gear is rated to within their travel (two thirds of the weight on the rotor),
     a lesser sink in less stroke at a lesser push; a sink well past it bottoms them, and the one rule calls it a crash
   - set down, its weight settles onto its legs: at rest on them within a second, with no stop in one step
   node tests/test-touchdown-7120.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TYPES = CinderRotors.TYPES, FL = CinderFlight, RP = CinderRotorPilot, G = 9.81;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* an H-60 flown in from 300 m along a route to land (or to hold, or out), every step kept */
function flight(then, more, from) {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  const lz = s.rotorSpot({ x: 120, y: 120 }, TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: lz.x - (from || 300), y: lz.y, h: 30, speed: 25, angle: 0, state: 'ENROUTE', callsign: 'TD 1' });
  s.rotorFly(h, [{ x: lz.x - (from ? 0 : 120), y: lz.y }], then, { lz, task: 'move', hold: { x: lz.x + 200, y: lz.y, r: 150 } });
  const dt = s.stepSeconds || 1 / 60, rows = [];
  let px = h.x, py = h.y, pz = s.rotorBase(h), was = h.state;
  let left = h.route.length;
  const row = () => { const F = h.fm; rows.push({ t: s.time, was, state: h.state, left, moved: Math.hypot(h.x - px, h.y - py, s.rotorBase(h) - pz), speed: h.speed, h: h.h, vz: F.vz, stroke: F.stroke, gN: F.gN, landed: !!F.landed });
    px = h.x; py = h.y; pz = s.rotorBase(h); was = h.state; left = h.route.length; };
  for (let i = 0; s.time < 60 && !(more ? more(s, h) : h.state === 'LANDED' && s.time - h.landedAt > 1.5); i++) { s.step(dt); row(); }
  return { s, h, rows, dt, lz, row };
}
const FLYING = new Set(['ENROUTE', 'APPROACH', 'HOLDING', 'ORBIT', 'LIFTING', 'HOVER']);
let LAND = null;
const landing = () => LAND || (LAND = flight('land'));

test('its route run out, it is handed to its approach in the same step and flown on: no step stands still', () => {
  const { rows, dt } = landing(), k = rows.findIndex((r) => r.was === 'ENROUTE' && r.state === 'APPROACH');
  assert.ok(k > 0, 'handed to its approach');
  const r = rows[k], q = rows[k - 1];
  assert.ok(r.moved > .8 * q.speed * dt && r.moved < 1.2 * q.speed * dt, 'its speed\'s worth of way the step it was handed on: ' + r.moved.toFixed(3) + ' m at ' + q.speed.toFixed(1) + ' m/s');
  const still = rows.filter((x) => FLYING.has(x.state) && x.speed > .5 && x.moved < 1e-9);
  assert.equal(still.length, 0, 'no step stood still while it had speed');
  /* a hold's and the way out's too: the step after its route ran out (none left at the step before), flown */
  for (const then of ['hold', 'out']) {
    /* (the way out from over the map, which it leaves for good 150 m past its edge) */
    const F = flight(then, (s) => s.time > 12, then === 'out' ? 140 : 0), j = F.rows.findIndex((x) => x.was === 'ENROUTE' && x.left === 0);
    assert.ok(j > 0, then + ': its route ran out');
    const x = F.rows[j], p = F.rows[j - 1];
    assert.ok(x.moved > .8 * p.speed * F.dt, then + ': flown on the step after (' + x.state + ', ' + x.moved.toFixed(3) + ' m at ' + p.speed.toFixed(1) + ' m/s)');
    assert.equal(F.rows.filter((r) => FLYING.has(r.state) && r.speed > .5 && r.moved < 1e-9).length, 0, then + ': no step stood still');
  }
});

test('its take-off done, its way out is flown in the same step', () => {
  const F = flight('land');
  F.s.rotorLift(F.h, [{ x: F.lz.x + 400, y: F.lz.y }], 'hold', { hold: { x: F.lz.x + 400, y: F.lz.y, r: 150 } });
  const t0 = F.s.time;
  while (F.s.time < t0 + 40 && !(F.h.state === 'ENROUTE' && F.rows.length && F.rows[F.rows.length - 1].was === 'LIFTING')) { F.s.step(F.dt); F.row(); }
  const r = F.rows[F.rows.length - 1], q = F.rows[F.rows.length - 2];
  assert.ok(r.was === 'LIFTING' && r.state === 'ENROUTE', 'up and away');
  assert.ok(r.moved > .5 * q.speed * F.dt, 'flown the step its take-off ended: ' + r.moved.toFixed(3) + ' m at ' + q.speed.toFixed(1) + ' m/s');
});

test('its sink at touchdown is taken over its legs\' stroke, not stopped in one step', () => {
  const { rows, dt } = landing(), k = rows.findIndex((r) => r.landed), rec = RP.model.stats.list.filter((x) => x.kind === 'h60').pop();
  assert.ok(k > 0 && rec && rec.how === 'ok', 'on its wheels, a good landing');
  const v0 = -rows[k - 1].vz;
  assert.ok(v0 > .2, 'it came down onto them sinking: ' + v0.toFixed(2) + ' m/s');
  /* the steps until its sink is gone: several, its legs' stroke growing over them */
  let n = 0, top = 0, dvMax = 0;
  for (let i = k; i < rows.length && rows[i].vz < 0; i++) { n++; top = Math.max(top, rows[i].stroke); dvMax = Math.max(dvMax, rows[i].vz - rows[i - 1].vz); }
  assert.ok(n >= 4, 'its sink taken over ' + n + ' steps');
  assert.ok(top > .005 && top < FL.ROTOR.h60.legs.travel, 'over ' + (top * 100).toFixed(1) + ' cm of its legs\' travel');
  assert.ok(dvMax < .5 * v0, 'no step took more than half of it: at most ' + dvMax.toFixed(3) + ' m/s of ' + v0.toFixed(3));
  assert.ok(dvMax / dt < .25 * v0 / dt, 'its deceleration ' + (dvMax / dt).toFixed(1) + ' m/s^2, where its sink stopped in a step was ' + (v0 / dt).toFixed(1));
});

test('each type\'s legs take its rated sink within their travel; well past it they bottom, and the one rule calls it a crash', () => {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3), dt = 1 / 60;
  /* dropped onto its legs at a sink, two thirds of its weight on its rotor, until its sink is gone */
  function drop(kind, v) {
    const Sp = FL.ROTOR[kind], L = Sp.legs, m = Sp.mass, g1 = FL.ground(s, 120, 120), rest = m * G / L.k;
    const F = { x: 120, y: 120, z: g1 + rest + v * dt * .5, vx: 0, vy: 0, vz: -v, yaw: 0, th: 0, ph: 0, landed: false, stroke: 0, gN: 0, wow: 0, touch: null };
    let top = 0, push = 0;
    for (let i = 0; i < 120; i++) {
      const az = -G / 3, z0 = F.z, vz0 = F.vz;
      F.vz += az * dt; F.z += F.vz * dt;
      FL.onWheels(s, F, Sp, m, z0, vz0, az, g1, dt);
      top = Math.max(top, F.stroke); push = Math.max(push, F.gN);
      if (F.landed && F.vz >= 0) break;
    }
    return { top, n: push / (m * G), touch: F.touch, travel: L.travel };
  }
  for (const kind of ['h60', 'dap', 'mi8', 'ka52']) {
    const lim = RP.model.gear[kind], r = drop(kind, lim[0]), d = drop(kind, lim[1]), over = drop(kind, lim[1] * 1.25);
    assert.ok(d.top <= d.travel * 1.03, kind + ': its design sink ' + lim[1] + ' m/s within its travel (' + d.top.toFixed(3) + ' of ' + d.travel + ' m)');
    assert.ok(r.top < d.top && r.n < d.n, kind + ': its routine sink in less stroke at a lesser push (' + r.top.toFixed(3) + ' m, ' + r.n.toFixed(2) + ' g against ' + d.n.toFixed(2) + ')');
    assert.ok(over.top > over.travel, kind + ': well past it they bottom (' + over.top.toFixed(3) + ' m)');
    assert.ok(over.touch && over.touch.vz > lim[1], kind + ': a sink the one rule calls a crash (' + over.touch.vz.toFixed(2) + ' over ' + lim[1] + ')');
  }
});

test('set down, its weight settles onto its legs: at rest on them within a second, no stop in one step', () => {
  const { rows, h } = landing(), k = rows.findIndex((r) => r.state === 'LANDED');
  assert.ok(k > 0, 'down');
  let dv = 0;
  for (let i = k; i < rows.length; i++) dv = Math.max(dv, Math.abs(rows[i].vz - rows[i - 1].vz));
  assert.ok(dv < .03, 'its last sink taken by its legs, at most ' + dv.toFixed(4) + ' m/s a step');
  const end = rows[rows.length - 1], m = FL.massOf(FL.ROTOR.h60, h);
  assert.ok(Math.abs(end.h) < .002 && Math.abs(end.gN / (m * G) - 1) < .03, 'at rest on them: ' + (end.h * 1000).toFixed(2) + ' mm, ' + (end.gN / (m * G)).toFixed(3) + ' of its weight');
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fail ? fail + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fail ? 1 : 0);

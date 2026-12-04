/* Wheels 7.121: a helicopter's drawn wheels hang on its legs, by the battle's own stroke. Shape and direction:
   - the legs' reach (flight.ts legReach) is the type's rest less the battle's stroke: nothing when it stands at rest, the
     whole rest in the air, less than nothing when a landing takes more than its rest
   - dropped onto its legs at its design sink, the drawn wheels' foot (its height less the reach) stays on the ground
     at every step its legs are pressed, where the hull itself goes under its rest
   - the draw tween carries the reach between the steps with the base, so between two steps the foot stays put
   - an aircraft not flown on its legs is drawn as before (reach 0)
   node tests/test-wheels-7121.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, FL = CinderFlight, RP = CinderRotorPilot, G = 9.81;
const tests = []; const test = (n, f) => tests.push([n, f]);
S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
const s = new S(3), dt = 1 / 60;

/* dropped onto its legs at a sink, two thirds of its weight on its rotor (as test-touchdown-7120), each step kept */
function drop(kind, v) {
  const Sp = FL.ROTOR[kind], m = Sp.mass, g1 = FL.ground(s, 120, 120), rest = m * G / Sp.legs.k;
  const F = { owner: null, x: 120, y: 120, z: g1 + rest + .2, vx: 0, vy: 0, vz: -v, yaw: 0, th: 0, ph: 0, landed: false, stroke: 0, gN: 0, wow: 0, touch: null };
  const h = { kind, fm: F }; F.owner = h;
  const rows = [];
  for (let i = 0; i < 120; i++) {
    const az = -G / 3, z0 = F.z, vz0 = F.vz;
    F.vz += az * dt; F.z += F.vz * dt;
    FL.onWheels(s, F, Sp, m, z0, vz0, az, g1, dt);
    rows.push({ h: F.z - g1, reach: FL.legReach(h), stroke: F.stroke, landed: F.landed });
    if (F.landed && F.vz >= 0 && i > 20) break;
  }
  return { rows, rest };
}

test('the legs\' reach is the rest less the battle\'s stroke: none at rest, all of it in the air, less than none past it', () => {
  for (const kind of ['h60', 'mi8', 'ka52']) {
    const Sp = FL.ROTOR[kind], rest = Sp.mass * G / Sp.legs.k, h = { kind, fm: { stroke: 0 } };
    h.fm.owner = h;
    assert.ok(Math.abs(FL.legReach(h) - rest) < 1e-12, kind + ': in the air the whole rest, ' + (rest * 100).toFixed(1) + ' cm');
    h.fm.stroke = rest; assert.ok(Math.abs(FL.legReach(h)) < 1e-12, kind + ': at rest none');
    h.fm.stroke = rest + .1; assert.ok(FL.legReach(h) < 0, kind + ': pressed past its rest, the wheels ride up into the hull');
  }
  assert.equal(FL.legReach({ kind: 'h60' }), 0, 'not flown on its legs: drawn as before');
});

test('at its design sink the hull goes under its rest and the drawn wheels stay on the ground', () => {
  for (const kind of ['h60', 'mi8', 'ka52']) {
    const { rows } = drop(kind, RP.model.gear[kind][1]);
    const on = rows.filter((r) => r.landed), low = Math.min(...rows.map((r) => r.h));
    assert.ok(on.length > 4 && low < -.1, kind + ': the hull went ' + (low * 100).toFixed(1) + ' cm under its rest (the old drawing\'s wheels as far into the ground)');
    const off = Math.max(...on.map((r) => Math.abs(r.h - r.reach)));
    assert.ok(off < 1e-9, kind + ': its drawn foot on the ground at every pressed step (at most ' + (off * 1000).toExponential(1) + ' mm off)');
    const air = rows.filter((r) => !r.landed && r.h > 0);
    assert.ok(air.every((r) => r.h - r.reach > 0), kind + ': above the ground until its legs meet it');
  }
});

test('the draw tween carries the reach with the base: between two steps the foot stays on the ground', () => {
  const TW = require(path.join(TREE, 'draw-tween.js')), Sp = FL.ROTOR.mi8, m = Sp.mass, g1 = FL.ground(s, 120, 120);
  assert.ok(TW && TW.rotor && TW.before && TW.after, 'the tween\'s aircraft records');
  const F = { owner: null, x: 120, y: 120, z: g1 + .05, vx: 0, vy: 0, vz: -2.5, yaw: 0, th: 0, ph: 0, landed: false, stroke: 0, gN: 0, wow: 0, touch: null };
  const h = { id: 'td', kind: 'mi8', fm: F, x: 120, y: 120, h: .05, angle: 0, state: 'APPROACH', rotorPhase: 0, tailPhase: 0, speed: 0 };
  F.owner = h;
  const W = { rotors: [h], rotorBase: (q) => g1 + q.h, units: [], vehicles: [], time: 0, tick: 0 };
  TW.on = true;
  const stepOnce = () => { const z0 = F.z, vz0 = F.vz; F.vz -= G * dt; F.z += F.vz * dt; FL.onWheels(s, F, Sp, m, z0, vz0, -G, g1, dt); h.h = F.z - g1; W.time += dt; W.tick++; };
  TW.before(W); stepOnce(); TW.after(W);
  TW.before(W); stepOnce(); TW.after(W);
  assert.ok(F.stroke > 0, 'on its legs');
  const out = {};
  for (const a of [0, .25, .5, .75, 1]) {
    TW.frame(W, a, dt);
    TW.rotor(h, out);
    assert.ok(out.leg != null && Number.isFinite(out.leg), 'the record carries the leg');
    if (a > 0 && a < 1) assert.ok(out.tween, 'drawn between the steps at ' + a);
    assert.ok(Math.abs(out.base - out.leg - g1) < 1e-9, 'at ' + a + ' of the way: the foot ' + ((out.base - out.leg - g1) * 1000).toFixed(3) + ' mm over the ground');
  }
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fail ? fail + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fail ? 1 : 0);

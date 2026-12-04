/* Round 7.129: a helicopter's wheels are round, on struts, and turn as it rolls. Shape and direction:
   - each wheel is round about its axle, its foot on the ground at the type's usual weight; each has a strut beside it
   - the battle keeps how far it has rolled on its wheels along its heading (flight.ts wheelRolled): forward on, back
     negative, nothing in the air
   - the drawing turns a wheel about its axle by that over its radius, top forward as it rolls forward, so the point that
     meets the ground stays put; the whole wheel moves by the legs' reach and only the strut's foot with it
   node tests/test-round-7129.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
/* (river-fx.js draws: it loads only where there is a page; a stand-in page for its mesh and its gear) */
globalThis.window = globalThis;
globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null }) };
globalThis.rebuildDistrict = globalThis.rebuildDistrict || function () {};
require(path.join(TREE, 'river-fx.js'));
const S = CinderSim.Simulation, FL = CinderFlight, RF = window.CinderRiverFX, G = 9.81;
const tests = []; const test = (n, f) => tests.push([n, f]);
S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
const s = new S(3), dt = 1 / 60, A = { col: (c) => c };
const wheels = (kind) => { const by = new Map(); for (const T of RF.meshOf(kind, A)) if (T[5] === 'wheel') { const k = T[4].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(T); } return [...by.values()]; };

test('each wheel is round about its axle, its foot on the ground, a strut beside it', () => {
  for (const kind of ['mi8', 'h60', 'ka52']) {
    const W = wheels(kind), M = RF.meshOf(kind, A);
    assert.ok(W.length >= 3, kind + ': ' + W.length + ' wheels');
    for (const tris of W) {
      const r = tris[0][4], R = r[2];
      const rim = tris.flatMap((T) => [T[0], T[1], T[2]]).map((p) => Math.hypot(p[0] - r[0], p[2] - r[2])).filter((d) => d > R * .9);
      assert.ok(rim.every((d) => Math.abs(d - R) < 1e-9), kind + ': its rim all at ' + R + ' m from its axle');
      assert.ok(Math.abs(Math.min(...tris.flatMap((T) => [T[0][2], T[1][2], T[2][2]]))) < 1e-9, kind + ': its foot on the ground');
    }
    /* (The Mi-8, rebuilt 7.237) a strut beside each wheel, the struts whole bars: the Mi-8's main legs are a vee of struts
       in to the belly with a shock strut and its beam, as a Mi-8's are (the check had counted one bar to a wheel) */
    const St = M.filter((T) => T[5] === 'strut');
    assert.ok(St.length > 0 && St.length % 12 === 0, kind + ': its struts whole bars (' + St.length + ' faces)');
    for (const tris of W) {
      const r = tris[0][4];
      assert.ok(St.some((T) => [T[0], T[1], T[2]].some((p) => Math.hypot(p[0] - r[0], p[1] - r[1]) < r[2] + .4 && p[2] < 3 * r[2])),
        kind + ': a strut beside its wheel at ' + r.map((v) => v.toFixed(2)).join(', '));
    }
  }
});

test('the battle keeps how far it has rolled on its wheels: forward on, back negative, nothing in the air', () => {
  const Sp = FL.ROTOR.h60, m = Sp.mass, g1 = FL.ground(s, 120, 120), rest = m * G / Sp.legs.k;
  const roll = (v, z) => {
    const F = { owner: null, x: 120, y: 120, z: g1 + z, vx: v, vy: 0, vz: 0, yaw: 0, th: 0, ph: 0, landed: z <= rest, stroke: 0, gN: 0, wow: 0, touch: null, rolled: 0 };
    const h = { kind: 'h60', fm: F }; F.owner = h;
    for (let i = 0; i < 30; i++) { const z0 = F.z, vz0 = F.vz; F.vz += -G * .9 * dt; F.z += F.vz * dt; FL.onWheels(s, F, Sp, m, z0, vz0, -G * .9, g1, dt); }
    return FL.wheelRolled(h);
  };
  const on = roll(2, rest * .5), back = roll(-2, rest * .5), air = roll(2, 5);
  assert.ok(on > 0 && on <= 2 * 30 * dt + 1e-12, 'forward on its legs: ' + on.toFixed(3) + ' m, no more than it went');
  assert.ok(Math.abs(back + on) < 1e-12, 'backward the same the other way: ' + back.toFixed(3) + ' m');
  assert.equal(air, 0, 'in the air its wheels do not roll');
  assert.equal(FL.wheelRolled({ kind: 'h60' }), 0, 'not flown on its legs: drawn as before');
});

test('drawn, a wheel turns by what it has rolled over its radius, its foot stays put, and the strut slides', () => {
  for (const kind of ['mi8', 'h60', 'ka52']) {
    for (const tris of wheels(kind)) {
      const r = tris[0][4], R = r[2], seg = 2 * Math.PI * R / 12;
      /* rolled one face forward: the rim point a face ahead of the foot comes down to the ground, the old foot goes back and up */
      const Gr = RF.gearOf({ leg: 0, rolled: seg }, false);
      const pts = tris.flatMap((T) => [T[0], T[1], T[2]].map((p) => [T, p]));
      const ahead = pts.find(([, p]) => Math.abs(p[2] - R * (1 - Math.cos(Math.PI / 6))) < 1e-9 && p[0] > r[0] + 1e-6 && Math.abs(Math.hypot(p[0] - r[0], p[2] - r[2]) - R) < 1e-9);
      const q = RF.gearP(Gr, ahead[0], ahead[1]);
      assert.ok(Math.abs(q[2]) < 1e-9 && Math.abs(q[0] - r[0]) < 1e-9, kind + ': rolled forward a face, the next rim point is its foot');
      const foot = pts.find(([, p]) => Math.abs(p[2]) < 1e-9), f = RF.gearP(Gr, foot[0], foot[1]);
      assert.ok(f[0] < r[0] && f[2] > 0, kind + ': its old foot gone back and up');
      /* pressed past its rest by 8 cm: the whole wheel up 8 cm, round still */
      const Gl = RF.gearOf({ leg: -.08, rolled: 0 }, false);
      assert.ok(pts.every(([T, p]) => Math.abs(RF.gearP(Gl, T, p)[2] - (p[2] + .08)) < 1e-12), kind + ': the whole wheel moves with the leg');
    }
    const strut = RF.meshOf(kind, A).filter((T) => T[5] === 'strut'), Gl = RF.gearOf({ leg: -.08, rolled: 0 }, false);
    for (const T of strut) for (const p of [T[0], T[1], T[2]]) {
      const z = RF.gearP(Gl, T, p)[2];
      assert.ok(p[2] < T[4][2] ? Math.abs(z - p[2] - .08) < 1e-12 : z === p[2], kind + ': the strut\'s foot moves with its wheel, its top stays in the hull');
    }
    const down = RF.gearOf({ leg: .05, rolled: 1 }, true);
    assert.equal(down.leg, 0, kind + ': a wreck\'s legs stay where they are');
  }
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fail ? fail + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fail ? 1 : 0);

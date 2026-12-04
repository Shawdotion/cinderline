/* Rigid rotors 7.200: a helicopter is a rigid body turned by the moments on it, its pilot's hands on the cyclic and the
   pedals. Shape and direction, in a quiet battle (every man one of ours), each flight against the same without:
   - rising air under the right half of the disc tips an H-60's (turning anticlockwise seen from above) back and lifts its
     nose, a quarter turn on from where the lift came (the blades' precession); a Mi-8's (clockwise) forward, nose down
   - a push to the right on the tail turns the nose to the left
   - with the switch off the attitude follows the pilot's wish as before and answers neither
   - its pilot still holds his hover through it
   node tests/test-rigid-7200.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, D = 180 / Math.PI;
const tests = []; const test = (n, f) => tests.push([n, f]);

function fly(kind, what, rigid) {
  const was = S.rigidRotorModel.on; S.rigidRotorModel.on = rigid !== false;
  try {
    S.settings = { mode: 'battle', mapSize: 400, biome: 'summer', seed: 7197 };
    const s = new S(7197); s.setAutoplay(true); s.wind = { x: 0, y: 0 };
    for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
    const T = CinderRotors.TYPES[kind], at = s.rotorSpot({ x: 200, y: 200 }, T, 80) || { x: 200, y: 200 };
    const h = s.rotorMake(kind, 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'P1' });
    s.rotorHover(h, at, 30, { heading: 0 });
    for (let i = 0; i < 30 * 30 && !(h.state === 'HOVER' && s.time > 15); i++) s.step(1 / 30);
    for (let i = 0; i < 60; i++) s.step(1 / 30);
    const F = h.fm, R = [-Math.sin(F.yaw), Math.cos(F.yaw)], x0 = F.x, y0 = F.y;
    if (what === 'right') s.airGust({ kind: 'puff', x: F.x + R[0] * 4.5, y: F.y + R[1] * 4.5, z: F.z + 2, R: 5, U: 8, dir: [0, 0, 1], rise: 0.3, hold: 1.5, fall: 0.3, carry: [0, 0, 0] });
    if (what === 'tail') (h.loads || (h.loads = [])).push({ at: [-9, 0, 0], f: [R[0] * 3000, R[1] * 3000, 0], t0: s.time, t1: s.time + 1 });
    const out = [];
    for (let i = 0; i < 30 * 4; i++) { s.step(1 / 30); out.push([F.th * D, F.ph * D, F.yaw * D]); }
    return { out, state: h.state, drift: Math.hypot(F.x - x0, F.y - y0) };
  } finally { S.rigidRotorModel.on = was; }
}
const diff = (a, b, k, t) => { const i = Math.round(t * 30) - 1; let d = b.out[i][k] - a.out[i][k]; if (k === 2) d = ((d + 540) % 360) - 180; return d; };
const early = (a, b) => [0.6, 0.8, 1.0, 1.2].map((t) => diff(a, b, 0, t));

test('rising air on its right tips an anticlockwise rotor back (nose up) and a clockwise one forward (nose down)', () => {
  const h0 = fly('h60', 'none'), h1 = fly('h60', 'right'), m0 = fly('mi8', 'none'), m1 = fly('mi8', 'right');
  const H = early(h0, h1), M = early(m0, m1);
  console.log('  pitch against the same flight, 0.6 to 1.2 s: H-60 ' + H.map((v) => v.toFixed(2)).join(', ') + ' deg; Mi-8 ' + M.map((v) => v.toFixed(2)).join(', '));
  assert(Math.max(...H) > 0.5, 'the H-60\'s nose up');
  assert(Math.min(...M) < -0.25, 'the Mi-8\'s nose down');
  assert(h1.state === 'HOVER' && m1.state === 'HOVER' && h1.drift < 5, 'its pilot holds his hover: ' + h1.drift.toFixed(1) + ' m');
});

test('a push to the right on its tail turns its nose to the left', () => {
  const a = fly('h60', 'none'), b = fly('h60', 'tail');
  const most = Math.min(...[1, 1.5, 2, 2.5, 3].map((t) => diff(a, b, 2, t)));
  console.log('  3 kN to the right on the tail for a second: its heading ' + most.toFixed(1) + ' deg against the same flight');
  assert(most < -5, 'nose left');
});

test('switched off, the attitude follows the pilot\'s wish as before and answers neither', () => {
  const a = fly('h60', 'none', false), b = fly('h60', 'right', false), c = fly('h60', 'tail', false);
  const g = Math.max(...early(a, b).map(Math.abs)), y = Math.max(...[1, 2, 3].map((t) => Math.abs(diff(a, c, 2, t))));
  console.log('  off: the gust moves its pitch ' + g.toFixed(3) + ' deg, the push its heading ' + y.toFixed(3));
  assert(g < 0.05 && y < 0.5, 'neither turns it');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

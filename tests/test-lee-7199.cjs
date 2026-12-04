/* In the lee 7.199: what stands in a rotor's outwash stops the part of it below its top, and behind it the air is in
   its lee. Shape and direction, on the arid village the downwash test hovers over (seed 3):
   - behind a wall taller than a man, the outwash a man feels is cut to its lee's share, low and at head height; over the
     wall's top it runs on; in front of the wall it is as it was
   - the lee comes back with the distance behind
   - something low (a sandbag wall) shelters the lowest layer and hardly the one above
   - the ground in the walls' lee is not scoured: less dust goes up; with the lee off, as before
   node tests/test-lee-7199.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, D = CinderDownwash, Field = CinderSmokeField, SM = CinderSmoke;
const tests = []; const test = (n, f) => tests.push([n, f]);
const run = (s, t, stop) => { const n = Math.round(t * 30); for (let i = 0; i < n; i++) { s.step(1 / 30); if (stop && stop(s)) return true; } return false; };

function hover(lee) {
  const was = D.WASH.lee.on; D.WASH.lee.on = lee;
  try {
    S.settings = { mode: 'battle', mapSize: 240, biome: 'arid', seed: 3 };
    const s = new S(3); s.setAutoplay(true);
    for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
    const at = s.rotorSpot({ x: 120, y: 120 }, CinderRotors.TYPES.h60, 150);
    const h = s.rotorMake('h60', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'TEST 1' });
    s.rotorHover(h, at, 5, { heading: 0 });
    run(s, 12, () => h.state === 'HOVER' && Math.abs(h.h - 5) < .5 && s.time > 6);
    return { s, h, w: s.rotorWash.list[0] };
  } finally { D.WASH.lee.on = was; }
}
/* the nearest solid of a kind from where the column comes down, and points on the ray through it, in front and behind */
function along(A, keep) {
  const w = A.w, L = SM.solidsIn(A.s, w.x - 60, w.y - 60, w.x + 60, w.y + 60).filter((o) => keep(o) && Math.hypot(o.x - w.x, o.y - w.y) > 12);
  L.sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y));
  const o = L[0], d = Math.hypot(o.x - w.x, o.y - w.y), ux = (o.x - w.x) / d, uy = (o.y - w.y) / d;
  return { o, d, at: (k) => ({ x: o.x + ux * k, y: o.y + uy * k }) };
}
const speed = (s, p, z) => { const a = s.windAt(p.x, p.y, z, s.time); return Math.hypot(a.x, a.y); };

test('behind a wall the outwash is cut to its lee, low and at head height; over its top it runs on; in front, as it was', () => {
  const A = hover(true), B = hover(false), W = along(A, (o) => o.h > 2.5 && SM.solidity(o) === 1);
  const front = W.at(-3), behind = W.at(4);
  const r = [];
  for (const z of [0.4, 1.5, 6]) r.push([z, speed(A.s, behind, z), speed(B.s, behind, z), speed(A.s, front, z), speed(B.s, front, z)]);
  console.log('  a wall ' + W.o.h.toFixed(1) + ' m tall ' + W.d.toFixed(0) + ' m out: 4 m behind it, ' + r.map((q) => q[0] + ' m up ' + q[1].toFixed(1) + ' m/s (open ' + q[2].toFixed(1) + ')').join(', '));
  assert(r[0][1] < 0.35 * r[0][2] && r[1][1] < 0.35 * r[1][2], 'low and at head height, cut to its lee');
  assert(r[2][1] > 0.6 * r[2][2], 'over its top the sheet runs on');
  assert(Math.abs(r[0][3] - r[0][4]) < 0.05 * r[0][4] + 0.05, 'in front of it, as it was');
});

test('the lee comes back with the distance behind', () => {
  const A = hover(true), W = along(A, (o) => o.h > 2.5 && SM.solidity(o) === 1);
  const v = [2, 6, 15, 30].map((k) => speed(A.s, W.at(k), 0.4)), B = hover(false), o = [2, 6, 15, 30].map((k) => speed(B.s, W.at(k), 0.4));
  const share = v.map((q, i) => q / Math.max(0.1, o[i]));
  console.log('  its share of the open outwash 2, 6, 15 and 30 m behind: ' + share.map((q) => q.toFixed(2)).join(', '));
  assert(share[1] > share[0] && share[3] > share[1], 'coming back');
});

test('something low shelters the lowest layer and hardly the one above', () => {
  const A = hover(true), B = hover(false), W = along(A, (o) => o.h > 0.4 && o.h < 1.2);
  const p = W.at(2), low = speed(A.s, p, 0.3) / Math.max(0.1, speed(B.s, p, 0.3)), head = speed(A.s, p, 1.5) / Math.max(0.1, speed(B.s, p, 1.5));
  console.log('  behind ' + (W.o.type || W.o.kind || W.o.fixture || 'a low thing') + ' ' + W.o.h.toFixed(2) + ' m tall: ' + low.toFixed(2) + ' of the open at 0.3 m, ' + head.toFixed(2) + ' at 1.5 m');
  assert(low < 0.6, 'the lowest layer sheltered');
  assert(head > 0.8, 'the one above hardly');
});

test('the ground in the walls\' lee is not scoured: less dust goes up', () => {
  const A = hover(true), B = hover(false);
  const a = Field.total(A.s.smokeField), b = Field.total(B.s.smokeField);
  console.log('  dust in the air: ' + a.toFixed(0) + ' m2 with the lee, ' + b.toFixed(0) + ' without');
  assert(a < b * 0.98, 'less');
  assert(a > b * 0.5, 'but most of it, on this open ground');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

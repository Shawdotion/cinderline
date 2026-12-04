/* Boxes that turn 7.65: a box turned by yaw is met in its own frame by lines, rounds and walking men, and a loose thing
   lying on a face is its own box. node tests/test-boxes-765.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function battle() {
  S.settings = { squads: 1, mapSize: 240, mode: 'sandbox', environment: 'barren' };
  const s = new S(7);
  for (let i = 0; i < 5; i++) s.step(dt);
  return s;
}
let rnd = 4242; const R = () => (rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648;

test('A line meets a turned box in its own frame: the slab test and the sight path agree, a line through its square\'s empty corner passes', () => {
  const s = battle(), cx = 120.3, cy = 80.7;
  const o = s.object(cx, cy, 0.74, 0.38, 0.6, 'wood', 40, 0); o.yaw = Math.PI / 4; s.rebuildSpatial();
  const wb = s.worldBox(o), g = wb.z;
  let agree = 0, squareOnly = 0;
  for (let i = 0; i < 1500; i++) {
    const a = R() * Math.PI * 2, off = (R() - 0.5), z = g + 0.05 + R() * 0.5, px = cx - Math.sin(a) * off, py = cy + Math.cos(a) * off;
    const A = { x: px - Math.cos(a) * 6, y: py - Math.sin(a) * 6, z }, B = { x: px + Math.cos(a) * 6, y: py + Math.sin(a) * 6, z };
    const h = CinderSim.segmentBox(A, B, wb), q = CinderSim.segmentBox(A, B, { x: cx, y: cy, z: g, w: 2 * CinderSim.boxHalfX(o), d: 2 * CinderSim.boxHalfY(o), h: 0.6 });
    if (!!h === !!s.losBlocked(A, B, null)) agree++;
    if (q && !h) squareOnly++;
  }
  assert.equal(agree, 1500);
  assert.ok(squareOnly > 200, 'lines the square alone stopped: ' + squareOnly);
  /* through the square's empty corner, along the crate's length: it passes */
  const A = { x: cx + 0.25 - 3, y: cy - 0.25 - 3, z: g + 0.3 }, B = { x: cx + 0.25 + 3, y: cy - 0.25 + 3, z: g + 0.3 };
  assert.equal(CinderSim.segmentBox(A, B, wb), null);
  /* square on to its long face: the face's own normal comes back, pointing back along the line */
  const C = { x: cx - 2 * 0.7071, y: cy + 2 * 0.7071, z: g + 0.3 }, D = { x: cx, y: cy, z: g + 0.3 }, hit = CinderSim.segmentBox(C, D, wb);
  assert.ok(hit && hit.nx !== undefined && Math.abs(hit.nx + 0.7071) < 1e-3 && Math.abs(hit.ny - 0.7071) < 1e-3, JSON.stringify(hit));
});

test('A man is stopped by a turned box as it lies: inside it along its length, not at its square\'s empty corners', () => {
  const s = battle(), cx = 120.3, cy = 80.7;
  const o = s.object(cx, cy, 0.74, 0.38, 0.6, 'wood', 40, 0); o.yaw = Math.PI / 4; s.rebuildSpatial();
  assert.equal(s.blocked(cx + 0.22, cy + 0.22, 0.05, true), true);
  assert.equal(s.blocked(cx + 0.40, cy - 0.40, 0.05, true), false);
  assert.equal(s.blocked(cx - 0.42, cy + 0.42, 0.05, true), false);
  /* the grid holds it in the cells of the square round it, as a grid built from nothing does */
  const SP = S.spatialModel, was = SP.check; SP.check = true;
  try { o.yaw = Math.PI / 3; s.rebuildSpatial(); } finally { SP.check = was; }
});

test('A crate let fall at 45 degrees lies as its own box; with the model off, the square round it', () => {
  const s = battle(), TB = S.turnedBoxModel, TH = S.thingsModel;
  const t = s.thingAdd('crate', { x: 120.3, y: 80.7, yaw: Math.PI / 4 });
  for (let i = 0; i < 90; i++) s.step(dt);
  const o = t.obj;
  assert.ok(Math.abs(Math.abs(o.yaw) - Math.PI / 4) < 0.02, 'yaw ' + o.yaw);
  assert.ok(Math.abs(o.w * o.d - 0.74 * 0.38) < 0.01, 'floor ' + (o.w * o.d).toFixed(3));
  TB.on = false;
  try { TH.tell(s, t); assert.equal(o.yaw, 0); assert.ok(o.w * o.d > 0.6, 'square ' + (o.w * o.d).toFixed(3)); }
  finally { TB.on = true; TH.tell(s, t); }
  assert.ok(o.yaw !== 0);
});

test('A crate lying square to the map stays square to the map, its box as before', () => {
  const s = battle();
  const t = s.thingAdd('crate', { x: 120.3, y: 80.7, yaw: Math.PI / 2 });
  for (let i = 0; i < 90; i++) s.step(dt);
  assert.equal(t.obj.yaw, 0);
  assert.ok(Math.abs(t.obj.w - 0.38) < 0.01 && Math.abs(t.obj.d - 0.74) < 0.01, t.obj.w + ' x ' + t.obj.d);
});
console.log(n + ' passed');

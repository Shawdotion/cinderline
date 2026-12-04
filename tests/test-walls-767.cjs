/* Walls at any angle 7.67: the lab turns what it places by any multiple of 15 degrees, and a turned wall is cover, a
   crossing and a coverage room's wall as it stands. node tests/test-walls-767.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function lab() {
  S.settings = { squads: 1, mapSize: 240, mode: 'sandbox', environment: 'barren' };
  const s = new S(7);
  for (let i = 0; i < 5; i++) s.step(dt);
  return s;
}
const put = (s, kind, x, y, rotation) => s.sandboxApply({ kind, x, y, team: 0, count: 1, stance: 'auto', behavior: 'hold', rotation });

test('The lab turns a wall by any multiple of 15 degrees: a turned box; a quarter turn as before; a building by quarter turns only', () => {
  const s = lab();
  assert.equal(put(s, 'wall', 100, 100, 30), null);
  const w = s.objects[s.objects.length - 1];
  assert.ok(Math.abs(w.yaw - Math.PI / 6) < 1e-12 && w.w === 5 && w.d === 0.6, JSON.stringify({ w: w.w, d: w.d, yaw: w.yaw }));
  assert.equal(put(s, 'wall', 112, 100, 90), null);
  const q = s.objects[s.objects.length - 1];
  assert.ok(q.yaw === 0 && q.w === 0.6 && q.d === 5);
  assert.match(String(put(s, 'building', 140, 130, 45)), /quarter turns/);
  assert.match(String(put(s, 'wall', 120, 120, 20)), /Invalid/);
  /* a man meets it as it stands: inside along its length, not in the square's corner */
  assert.equal(s.blocked(100 + Math.cos(Math.PI / 6) * 2, 100 + Math.sin(Math.PI / 6) * 2, 0.2, true), true);
  assert.equal(s.blocked(102.2, 99.0, 0.2, true), false);
});

test('Cover spots round a turned wall lie off its own faces', () => {
  const s = lab();
  put(s, 'wall', 100, 100, 30);
  const w = s.objects[s.objects.length - 1], c = Math.cos(w.yaw), sn = Math.sin(w.yaw);
  const spots = s.coverCandidates({ x: 100, y: 100 }, 8, null).filter(p => p.o === w);
  assert.ok(spots.length >= 4, 'spots ' + spots.length);
  for (const p of spots) {
    const dx = p.x - w.x, dy = p.y - w.y, lx = dx * c + dy * sn, ly = -dx * sn + dy * c;
    const offX = Math.abs(Math.abs(lx) - (w.w / 2 + 0.7)) < 1e-9, offY = Math.abs(Math.abs(ly) - (w.d / 2 + 0.7)) < 1e-9;
    assert.ok(offX || offY, 'a spot ' + lx.toFixed(2) + ', ' + ly.toFixed(2) + ' off its faces');
  }
});

test('The coverage rooms\' kernel meets turned walls as the battle\'s own ray does, binned as plain', () => {
  const s = lab(), K = S.coverKernel;
  let rnd = 5; const R = () => (rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648;
  const objs = [];
  for (let i = 0; i < 10; i++) { const o = s.object(100 + R() * 16, 100 + R() * 16, 0.5 + R() * 3, 0.3 + R(), 1 + R() * 2, 'concrete', 100, 0); if (i % 2) o.yaw = (R() - 0.5) * 2.8; objs.push(o); }
  s.rebuildSpatial();
  const F = K.boxesOf(s, objs);
  let agree = 0;
  for (let i = 0; i < 600; i++) {
    const A = { x: 98 + R() * 20, y: 98 + R() * 20 }, B = { x: 98 + R() * 20, y: 98 + R() * 20 };
    A.z = s.heightAt(A.x, A.y) + 0.4 + R(); B.z = s.heightAt(B.x, B.y) + 0.4 + R();
    if (K.linePlain(F, A.x, A.y, A.z, B.x, B.y, B.z) === !!s.ray(A, B)) agree++;
  }
  assert.equal(agree, 600);
  const G = { n: 0, floor: [], gx: [], gy: [], gz: [] };
  for (let y = 98; y <= 118; y += 1) for (let x = 98; x <= 118; x += 1) { G.floor.push(1); G.gx.push(x); G.gy.push(y); G.gz.push(s.heightAt(x, y)); G.n++; }
  for (let e = 0; e < 6; e++) {
    const ex = 98 + R() * 20, ey = 98 + R() * 20, ez = s.heightAt(ex, ey) + 1.6, a = new Uint8Array(G.n), b = new Uint8Array(G.n);
    K.computeRow(G, F, ex, ey, ez, 1.4, 0.4, a, false); K.computeRow(G, F, ex, ey, ez, 1.4, 0.4, b, true);
    assert.deepEqual(Array.from(a), Array.from(b));
  }
});

test('A low sandbag wall turned 30 degrees is a crossing, found where a man stands over it', () => {
  const s = lab();
  put(s, 'sandbags', 100, 100, 30);
  const o = s.objects[s.objects.length - 1];
  for (let i = 0; i < 30; i++) s.step(dt);
  s.traverseSurvey();
  {
    assert.equal(o.trav, true, 'a crossing');
    assert.equal(s.travCoverAt(100 + Math.cos(Math.PI / 6) * 1.0, 100 + Math.sin(Math.PI / 6) * 1.0, 0.23), 3, 'over it, a crossing');
    assert.equal(s.travCoverAt(101.3, 98.5, 0.23), 0, 'in the square\'s corner, open');
  }
});
console.log(n + ' passed');

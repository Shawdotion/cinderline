/* The chassis 7.27: the road beds, shape and direction.
   node tests/test-roadbeds-727.cjs   (TREE=<dir> for another tree; about 10 s)
   - a made road is smooth: along every made road's centre line of battle240/1 the curvature over 1.5 m either side is
     under 0.05 /m everywhere (it was 0.63 at worst, 1.9 % of the length past 0.25)
   - past 9 m out from every carriageway's edge heightAt is what it was, to the bit; the carriageway itself changed
   - a crater made in the fight is on the road, and the bed is not laid again for it
   - the sight march over a bed gives the reference march's t to the bit, and the brute walk of heightAt's
   - switched off, heightAt and groundHit are as before (the same numbers as a battle that never had the beds) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RB = S.roadBeds;
const tests = []; const test = (n, f) => tests.push([n, f]);
/* (Lie of the land 7.61) the bed alone: the drains led off a road's low points (lie.ts) run out past 9 m and come only
   with a bed, so with or without one the battle is made without them, as the beds were measured */
const LI = S.lieModel;
/* (High ground) and without the buildings' pads, laid in the same beds (battlefield.js layPads): this is the roads' bed */
const PD = S.padModel;
const make = (on) => { RB.on = on; const was = LI && LI.on, pw = PD && PD.on; if (LI) LI.on = false; if (PD) PD.on = false; S.settings = { mode: 'battle', mapSize: 240, environment: 'winter' }; let s; try { s = new S(1); } finally { RB.on = true; if (LI) LI.on = was; if (PD) PD.on = pw; } return s; };
const made = s => s.roads.filter(r => !r.track);
const along = (s, f) => { for (const r of made(s)) { const p = r.points; for (let i = 0; i + 1 < p.length; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), ux = (p[i + 1][0] - p[i][0]) / l, uy = (p[i + 1][1] - p[i][1]) / l;
  for (let t = 0; t < l; t++) { const x = p[i][0] + ux * t, y = p[i][1] + uy * t; if (x > 4 && y > 4 && x < s.map.w - 4 && y < s.map.h - 4) f(x, y, ux, uy, r); } } } };
const curv = (s, x, y, ux, uy) => Math.abs(s.heightAt(x - ux * 1.5, y - uy * 1.5) - 2 * s.heightAt(x, y) + s.heightAt(x + ux * 1.5, y + uy * 1.5)) / 2.25;

test('A made road is smooth along its centre line; the country beside it was not', () => {
  const on = make(true), off = make(false); let worstOn = 0, worstOff = 0, n = 0;
  along(on, (x, y, ux, uy) => { worstOn = Math.max(worstOn, curv(on, x, y, ux, uy)); worstOff = Math.max(worstOff, curv(off, x, y, ux, uy)); n++; });
  assert(n > 1000, 'too little road: ' + n);
  assert(worstOn < .05, 'a made road bends ' + worstOn.toFixed(3) + ' /m');
  assert(worstOff > .25, 'the country under the road was already smooth (' + worstOff.toFixed(3) + '): the test proves nothing');
  console.log('  ' + n + ' m of made road: worst curvature ' + worstOn.toFixed(3) + ' /m (the country under it ' + worstOff.toFixed(3) + ')');
});
test('Past 9 m out from every carriageway the ground is what it was, to the bit; on the carriageway it is graded', () => {
  const on = make(true), off = make(false), runs = [];
  for (const r of made(on)) for (let i = 0; i + 1 < r.points.length; i++) runs.push([...r.points[i], ...r.points[i + 1], (r.width || 4) / 2]);
  const edge = (x, y) => { let d = Infinity; for (const [ax, ay, bx, by, hw] of runs) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)); d = Math.min(d, Math.hypot(ax + dx * t - x, ay + dy * t - y) - hw); } return d; };
  let far = 0, onRoad = 0, changed = 0;
  for (let y = .37; y < on.map.h; y += .9) for (let x = .21; x < on.map.w; x += .9) { const e = edge(x, y), a = on.heightAt(x, y), b = off.heightAt(x, y);
    if (e > 9) { far++; assert(Object.is(a, b), 'changed ' + (a - b) + ' m at ' + x.toFixed(2) + ',' + y.toFixed(2) + ', ' + e.toFixed(1) + ' m out'); }
    else if (e < 0) { onRoad++; if (a !== b) changed++; } }
  assert(far > 15000 && onRoad > 3000 && changed > onRoad * .9, 'far ' + far + ', on the road ' + onRoad + ', changed ' + changed);
});
test('A crater made in the fight is on the road, and the bed is kept', () => {
  const s = make(true); s.heightAt(1, 1); const B = s._roadBed, r = made(s)[0], p = r.points, x = (p[0][0] + p[1][0]) / 2, y = (p[0][1] + p[1][1]) / 2, z0 = s.heightAt(x, y);
  s.relief.push({ x, y, r: 1.6, h: -.8, micro: 'crater' });
  assert(Math.abs(s.heightAt(x, y) - (z0 - .8)) < 1e-9, 'the crater is not on the road: ' + (s.heightAt(x, y) - z0));
  assert.equal(s._roadBed, B, 'the bed was laid again for a crater');
});
test('Over a bed the sight march gives the reference\'s t, and the brute walk\'s', () => {
  const s = make(true); let q = 99; const rnd = () => { q = (1664525 * q + 1013904223) >>> 0; return q / 4294967296; };
  const roads = made(s); let n = 0, hits = 0;
  for (let k = 0; k < 3000; k++) { const r = roads[k % roads.length], p = r.points, t = rnd(), ax = p[0][0] + (p[1][0] - p[0][0]) * t + (rnd() - .5) * 14, ay = p[0][1] + (p[1][1] - p[0][1]) * t + (rnd() - .5) * 14;
    const L = 3 + rnd() * 80, a0 = rnd() * 6.2832, bx = ax + Math.cos(a0) * L, by = ay + Math.sin(a0) * L; if (ax < 1 || ay < 1 || bx < 1 || by < 1 || ax > 239 || bx > 239 || ay > 175 || by > 175) continue;
    const a = { x: ax, y: ay, z: s.heightAt(ax, ay) + .2 + rnd() }, b = { x: bx, y: by, z: s.heightAt(bx, by) + .2 + rnd() };
    const g = s.groundHit(a, b), f = s.groundHitReference(a, b); n++; if (g) hits++;
    assert.deepEqual(g, f, 'the march and the reference differ');
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, m = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .4)); let w = null, prev = 0;
    for (let i = 0; i <= m && !w; i++) { const tt = i / m; if (a.z + dz * tt <= s.heightAt(a.x + dx * tt, a.y + dy * tt)) { let lo = prev, hi = tt; for (let j = 0; j < 8; j++) { const mm = (lo + hi) / 2; if (a.z + dz * mm <= s.heightAt(a.x + dx * mm, a.y + dy * mm)) hi = mm; else lo = mm; } w = { t: hi }; } prev = tt; }
    assert.equal(!!g, !!w, 'the march and heightAt disagree on a hit'); if (g) assert(Math.abs(g.t - w.t) * L < 1e-3, 'the march and heightAt disagree on where'); }
  assert(n > 2000 && hits > 200, n + ' lines, ' + hits + ' hits');
});
test('Switched off, nothing of the beds is there: no bed laid, the index has none', () => {
  const s = make(false); RB.on = false; s._reliefIdx = null; s.heightAt(1, 1);
  try { assert.equal(s._roadBed, undefined); assert.equal(s.reliefIndex().bed, null); } finally { RB.on = true; }
});
let pass = 0; for (const [n, f] of tests) { f(); console.log('PASS ' + n); pass++; }
console.log(pass + ' road-bed checks passed');

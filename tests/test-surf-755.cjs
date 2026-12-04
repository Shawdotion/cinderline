/* Surf: the sea coming ashore slows, shortens, shoals and breaks by depth, in the battle and the drawing alike, and a boat
   in it feels the water's own flow.

   Shape and direction: that a wave over the shallows is shorter (its k from omega^2 = g k tanh(k h)) and higher (shoaled)
   than over the open sea's depth; that the sea hardly breaks out where it is three metres deep and nearly all of it
   breaks inshore of a metre; that the broken sea's height settles about where Thornton and Guza measured it (its
   significant height some 0.6 of the depth); that a hull's sections read the water's own velocity there; that with the
   surf off the sea is held by depth as before and never breaks; and that the page's changed scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, W = CinderWaves;
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 6, mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'mortars', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach', fires: 'off', landingPrep: { recon: false }, coast: 'bluffs', landingDoctrine: 'neptune', landingDefence: 'period', landingWeight: 'followon', drones: 1 };
const s = new S(7);
for (let i = 0; i < 30; i++) s.step(1 / 30);
const b = s.waterBodies.find((q) => q.kind === 'sea'), sea = b.waves, Y = 100, line = b.shoreline(Y);
/* the sea at a place over a minute: its height (4 sd), how much of the time it is breaking */
function stats(x) {
  const o = {}; let s1 = 0, s2 = 0, k = 0, br = 0;
  for (let i = 0; i < 600; i++) { const sv = s.time; s.time = 30 + i * 0.1; const r = s.seaSurfaceAt(x, Y, o); s.time = sv; if (!r) continue; const z = r.z - b.level; s1 += z; s2 += z * z; k++; if (r.brk > 0) br++; }
  const m = s1 / k; return { hs: 4 * Math.sqrt(Math.max(0, s2 / k - m * m)), brk: br / k, d: s.seaDepth(x, Y) };
}
const at = (d) => { for (let x = line; x > line - 400; x -= 0.5) if (s.seaDepth(x, Y) >= d) return x; return null; };

test('Over the shallows a wave is shorter and higher than over the open sea, by the sums', () => {
  const S0 = sea.surf;
  assert.ok(S0 && S0.nb > 0, 'the sea has its shore tables');
  let big = 0; for (let i = 1; i < sea.n; i++) if (sea.A[i] > sea.A[big]) big = i;
  const row = (h) => { const j = Math.min(S0.nh - 1, Math.round(h / W.surfModel.hStep)); return { kn: Math.abs(S0.KN[big * S0.nh + j]), g: S0.GG[big * S0.nh + j] }; };
  const open = row(S0.hOpen - 0.05), one = row(1);
  assert.ok(one.kn > 1.5 * open.kn, 'its wavenumber at 1 m ' + one.kn.toFixed(3) + ' against ' + open.kn.toFixed(3) + ' out to sea');
  assert.ok(one.g > 1.15, 'shoaled by ' + one.g.toFixed(2) + ' at 1 m');
});

test('Out where it is 3 m deep the sea hardly breaks; inshore of a metre nearly all of it does', () => {
  const deep = stats(at(3.1)), shallow = stats(at(0.7));
  assert.ok(deep.brk < 0.15, 'breaking ' + (100 * deep.brk).toFixed(0) + '% of the time at ' + deep.d.toFixed(1) + ' m');
  assert.ok(shallow.brk > 0.7, 'breaking ' + (100 * shallow.brk).toFixed(0) + '% of the time at ' + shallow.d.toFixed(1) + ' m');
});

test('The broken sea settles about where Thornton and Guza measured it, some 0.6 of the depth', () => {
  for (const d of [0.4, 0.7]) {
    const r = stats(at(d)), ratio = r.hs / r.d;
    assert.ok(ratio > 0.45 && ratio < 0.8, 'Hs ' + r.hs.toFixed(2) + ' m in ' + r.d.toFixed(2) + ' m of water: ' + ratio.toFixed(2));
  }
});

test('A boat\'s sections read the water\'s own flow there', () => {
  const o = W.under(sea, at(1), Y, 40, 0.3, {}, 1);
  let moved = 0; for (let t = 30; t < 40; t += 0.25) { const r = W.under(sea, at(1), Y, t, 0.3, {}, 1); moved = Math.max(moved, Math.hypot(r.vx, r.vy)); }
  assert.ok('vx' in o && 'vy' in o, 'the water\'s velocity is read');
  assert.ok(moved > 0.2, 'up to ' + moved.toFixed(2) + ' m/s under the waves 1 m deep');
});

test('With the surf off the sea is held by depth as before and never breaks', () => {
  W.surfModel.on = false;
  try {
    const r = stats(at(0.7));
    assert.equal(r.brk, 0, 'no breaking');
    assert.ok(r.hs < 0.75 * r.d + 0.05, 'held: Hs ' + r.hs.toFixed(2) + ' in ' + r.d.toFixed(2) + ' m');
  } finally { W.surfModel.on = true; }
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['waves.js', 'water.js', 'hull.js', 'landing.js', 'seaborne.js', 'shores.js'])
    new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');

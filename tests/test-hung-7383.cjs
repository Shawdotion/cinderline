/* Hung 7.383: what hangs on a man sags and swings (kit-draw.ts HANG: his pack on its straps, a bush hat on its cord, a
   helmet on its strap), drawing only, driven by where the drawing puts him. Shape and direction:
   - standing, his pack settles m g / k down his back, and a heavier pack lower
   - at a run (the page's own: his back rising and falling 18 m/s2 either way, 2.78 times a second) the bounce grows with the
     load, and packs of the battle's weights stay inside the straps' loops
   - paused (the clock still), nothing moves
   - the hat on its cord: standing it lies where it rested; it never goes into his back nor past its cord; its grip on his
     back keeps a sideways sway at its own beat smaller than it would be on a slippery back
   - a man found lying on his side has it on the ground at once
   - switched off, the old drawing (fixed to him); the pack's weight is the battle's own (outfit.ts)
   node tests/test-hung-7383.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'ragdoll.js')); require(path.join(TREE, 'kit-draw.js'));
const S = CinderSim.Simulation, KD = CinderKitDraw, HANG = KD.HANG;
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack || e)); } };

const fps = 60, dt = 1 / fps, g = 9.81;
/* his back rising and falling A m/s2 either way, f times a second, moving on at v; the pack's x (m) after 2 s */
function packRun(kg, f, A, secs, v) {
  const u = { id: kg }, U = [0, 0, 1], xs = [];
  for (let i = 0; i < secs * fps; i++) {
    const t = i * dt, z = 1.2 + (A / ((2 * Math.PI * f) ** 2)) * Math.sin(2 * Math.PI * f * t);
    const x = KD.hangPack(u, [v * t, 0, z], U, kg, t); if (t > 2) xs.push(x);
  }
  return { min: Math.min(...xs), max: Math.max(...xs), half: (Math.max(...xs) - Math.min(...xs)) / 2 };
}
/* the hat on its cord from a knot at his nape, resting 0.18 m down his back and 0.03 off it; his back faces -x */
const REST = [-0.03, 0, -0.18], N = [-1, 0, 0], L = Math.hypot(...REST);

test('Standing, his pack settles m g / k down his back, and a heavier one lower', () => {
  const a = packRun(6, 2.78, 0, 3, 0), b = packRun(20, 2.78, 0, 3, 0);
  assert(Math.abs(a.max - 6 * g / HANG.pack.k) < 1e-4 && Math.abs(b.max - 20 * g / HANG.pack.k) < 1e-4, a.max + ' ' + b.max);
  assert(b.max > 3 * a.max, 'the 20 kg pack sits lower');
});
test('At the page\'s run the bounce grows with the load; the battle\'s packs stay inside the loops', () => {
  const r = [6, 9, 12].map(kg => packRun(kg, 2.78, 18.3, 6, 3.2));
  assert(r[0].half < r[1].half && r[1].half < r[2].half, r.map(q => q.half.toFixed(3)).join(' '));
  assert(r[0].half > 0.01 && r[2].half < 0.05, 'centimetres, not millimetres or a hand\'s breadth: ' + r.map(q => q.half.toFixed(3)).join(' '));
  for (const q of r) assert(q.min > HANG.pack.lo + 1e-3 && q.max < HANG.pack.hi - 1e-3, 'within the stops');
});
test('Paused (the clock still), nothing moves', () => {
  const u = { id: 'p' }, U = [0, 0, 1];
  for (let i = 0; i < 90; i++) KD.hangPack(u, [i * 0.05, 0, 1.2 + 0.05 * Math.sin(i)], U, 12, i * dt);
  const x0 = KD.hangPack(u, [4.5, 0, 1.25], U, 12, 89 * dt), x1 = KD.hangPack(u, [4.6, 0, 1.15], U, 12, 89 * dt);
  assert.equal(x1, x0);
});
test('The hat on its cord: lies where it rested standing; never into his back nor past its cord; its grip keeps a sway smaller', () => {
  const still = KD.hangBob({ id: 's' }, 'cord', [0, 0, 1.45], REST, N, 0, 0.03, [0, 0, 0], 0);
  for (let i = 1; i < 60; i++) KD.hangBob({ id: 's' }, 'cord', [0, 0, 1.45], REST, N, 0, 0.03, still, i * dt);
  assert(Math.hypot(still[0] - REST[0], still[1] - REST[1], still[2] - REST[2]) < 1e-3, 'at rest: ' + still);
  /* swayed from side to side 2 cm at 1.3 times a second, leaning forward a little (his back faces partly up) */
  const sway = (mu) => {
    const keep = HANG.cord.mu; HANG.cord.mu = mu; const u = { id: 'w' + mu }, n = [-Math.cos(0.2), 0, Math.sin(0.2)], rest = [-0.03 * Math.cos(0.2) - 0.18 * Math.sin(0.2), 0, 0.03 * Math.sin(0.2) - 0.18 * Math.cos(0.2)];
    let wide = 0, bad = 0;
    for (let i = 0; i < 8 * fps; i++) {
      const t = i * dt, b = KD.hangBob(u, 'cord', [0, 0.02 * Math.sin(2 * Math.PI * 1.3 * t), 1.45], rest, n, 0, 0.03, [0, 0, 0], t);
      if (t > 2) wide = Math.max(wide, Math.abs(b[1]));
      if (b[0] * n[0] + b[1] * n[1] + b[2] * n[2] < rest[0] * n[0] + rest[2] * n[2] - 1e-4 || Math.hypot(...b) > Math.hypot(...rest) + 1e-4) bad++;   // a tenth of a millimetre (the push off his back after the cord leaves microns)
    }
    HANG.cord.mu = keep; return { wide, bad };
  };
  const slip = sway(0), grip = sway(HANG.cord.mu);
  assert.equal(slip.bad + grip.bad, 0, 'into his back or past its cord');
  assert(grip.wide < slip.wide * 0.6, 'grip ' + grip.wide.toFixed(3) + ' against slippery ' + slip.wide.toFixed(3));
});
test('Found lying on his side, his hat is on the ground at once', () => {
  /* his nape 0.2 m over the ground, his back facing -x: the hat would rest 0.18 m along his back (+y) */
  const b = KD.hangBob({ id: 'side' }, 'cord', [0, 0, 0.2], [-0.03, 0.18, 0], N, 0, 0.03, [0, 0, 0], 5);
  assert(Math.abs(0.2 + b[2] - 0.03) < 0.005, 'its middle 3 cm over the ground: ' + (0.2 + b[2]).toFixed(3));
  assert(Math.hypot(...b) <= L + 1e-6);
});
test('Switched off it is the old drawing; the pack\'s weight is the battle\'s own', () => {
  HANG.on = false;
  try {
    assert.equal(KD.hangPack({ id: 'o' }, [0, 0, 1.2], [0, 0, 1], 12, 1), 0);
    assert.deepEqual(KD.hangBob({ id: 'o' }, 'cord', [0, 0, 1.45], REST, N, 0, 0.03, [0, 0, 0], 1), REST);
  } finally { HANG.on = true; }
  S.settings = { mode: 'sandbox', mapSize: 180, squads: 0, environment: 'temperate', districtStyle: 'OPEN FIELDS', power: 0, timeOfDay: 'day', weather: 'CLEAR',
    lighting: 'natural', fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', factions: ['coalition', 'militia'], trees: 'none', season: 5 };
  const s = new S(7); s.onSound = () => {};
  const had = new Set(s.units); s.sandboxApply({ kind: 'MEDIC', x: 60, y: 114, team: 0, rotation: 0, behavior: 'static', stance: 'stand' });
  const u = s.units.find(v => !had.has(v) && v.team === 0);
  const o = S.outfitOf(u, s), sum = o.items.filter(it => it.place === 'pack').reduce((a, it) => a + it.kg, 0);
  assert(sum > 1 && Math.abs(S.outfitPackKg(u, s) - sum) < 1e-9, S.outfitPackKg(u, s) + ' against ' + sum);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

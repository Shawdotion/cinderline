/* The struggle 7.236: a load past what its men carry without straining is tried, not refused, and the struggle is in the
   physics and in their voices. Shape and direction:
   - four men take on a 153 kg log: slower up and slower on than a 90 kg one, down to rest their hands on the way, there all
     the same, nobody's hold torn; heard straining (groans and hard breath), where the 90 kg log is near silent
   - spent men try a log they would lift fresh: it does not come up, they set it down and say so, groaning as they heave
   - a hold kept up spends itself by Rohmert's curve, gives way under its own load when all spent, and comes back resting
   node tests/test-struggle-7236.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TH = CinderThings.model, GP = S.graspModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function yard() {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', season: 'spring', atlas: false, squads: 2, mapSize: 240, drones: 0 };
  const s = new S(741);
  for (const w of s.units) { w.alive = false; w.editorRemoved = true; w.withdrawnOff = true; w.path = []; }
  return s;
}
const run = (s, secs, f) => { for (let i = 0; i < secs * 30; i++) { s.step(dt); if (s.result) { s.result = null; s.endReason = null; } if (f && f()) return true; } return false; };
const place = (s, x, y) => { s.sandboxApply({ kind: 'RIFLE', x, y, team: 0, count: 1, stance: 'stand', behavior: 'hold', rotation: 90 }); return s.units.filter(w => w.alive && !w.editorRemoved).pop(); };
/* four men and a log of kg (0.32 m thick) carried 14 m; tired: their whole body's fatigue before they start */
function carry(kg, tired) {
  const s = yard(), X = 120, Y = 60, men = [];
  for (let i = 0; i < 4; i++) men.push(place(s, X + (i - 1.5) * 1.6, Y));
  run(s, 1);
  const r = 0.16, hz = kg / (TH.density.wood * Math.PI * r * r * 2);
  const log = s.thingAdd('hull', { x: X, y: Y + 5, yaw: 0 }, { parts: [{ c: [0, 0, 0], r, hz, axis: 'x' }], density: TH.density.wood, mat: 'wood', label: 'Log' });
  run(s, 1);
  if (tired) for (const u of men) u.fatigue = tired;
  const P = S.carryPlan(s, log, men), V = {}, z0 = log.pz, torn0 = GP.stats.torn, failed0 = GP.stats.failed || 0;
  s.effortLog = (u, k) => { V[k] = (V[k] || 0) + 1; };
  const J = s.teamCarryTo(men.slice(0, P.n), log, { x: X, y: Y + 19 }, P);
  assert.ok(J, P.words);
  let up0 = null, carryAt = null, carryT = 0, dist = 0, px = log.px, py = log.py, rose = 0;
  run(s, 240, () => {
    if (J.upCall != null && up0 == null) up0 = J.upCall;
    if (J.phase === 'carry') { if (carryAt == null) carryAt = s.time; carryT += dt; dist += Math.hypot(log.px - px, log.py - py); }
    px = log.px; py = log.py; rose = Math.max(rose, log.pz - z0);
    return GP.jobsOf(s).indexOf(J) < 0;
  });
  return { P, J, men, lift: carryAt != null ? carryAt - up0 : null, pace: carryT ? dist / carryT : 0, off: Math.hypot(log.px - X, log.py - (Y + 19)),
    torn: GP.stats.torn - torn0, failed: (GP.stats.failed || 0) - failed0, V, sounds: Object.values(V).reduce((a, b) => a + b, 0), rose };
}

test('four men take on a 153 kg log: slower up and on than a 90 kg one, a rest on the way, there all the same, heard straining', () => {
  const A = carry(90), B = carry(153);
  for (const [R, kg] of [[A, 90], [B, 153]]) console.log('  ' + kg + ' kg: ' + R.P.words + '; up ' + R.lift.toFixed(2) + ' s after UP, on at ' + R.pace.toFixed(2) + ' m/s, ' + R.J.rests + ' rest(s), ' + R.off.toFixed(2) + ' m from its place; heard ' + JSON.stringify(R.V));
  assert.ok(A.P.n === 4 && !A.P.struggle, 'the 90 kg log: four men, no struggle (no man past seven tenths of his best)');
  assert.ok(B.P.n === 4 && B.P.struggle, 'the 153 kg log: tried by the four, a struggle, not refused');
  assert.ok(B.lift > 1.4 * A.lift, 'slower up: the load-velocity line');
  assert.ok(B.pace < A.pace, 'slower on');
  assert.ok(B.J.rests >= 1 && A.J.rests === 0, 'down to rest their hands on the way, and only under the heavy one');
  assert.ok(A.off < 0.5 && B.off < 0.5, 'both got there');
  assert.equal(A.torn + B.torn, 0, 'nobody\'s hold torn');
  assert.ok((B.V.strain || 0) >= 4 && (B.V.breath || 0) >= 4, 'the struggle is heard: groans and hard breath');
  assert.ok(A.sounds * 3 < B.sounds, 'the easy log near silent beside it');
});

test('spent men try a log they would lift fresh: it does not come up, they set it down and say so', () => {
  const R = carry(153, 1);
  console.log('  ' + R.P.words + '; rose ' + R.rose.toFixed(2) + ' m; ' + R.J.why + '; heard ' + JSON.stringify(R.V) + '; ' + R.men[0].intent);
  assert.ok(R.P.struggle, 'planned on their fresh strength (they did not know how spent they were)');
  assert.equal(R.failed, 1, 'given up');
  assert.ok(R.rose < 0.12, 'it never came up off the ground: ' + R.rose.toFixed(2) + ' m');
  assert.ok(R.men.every(u => /could not get the log up/.test(u.intent)), 'they say so');
  assert.ok((R.V.strain || 0) >= 2, 'groaning as they heave');
});

test('a hold kept up spends itself by Rohmert\'s curve, gives way under its load when spent, and comes back resting', () => {
  const sim = { time: 0, _holdSpent: new Set() }, u = { id: 1, alive: true }, cap = 800, h = 1 / 30;
  const T = f => 60 * (-1.5 + 2.1 / f - 0.6 / (f * f) + 0.1 / (f * f * f));
  /* at half its best: T(0.5) = 66 s */
  let left = cap;
  for (let t = 0; t < T(0.5); t += h) { sim.time = t; left = GP.holdTire(sim, u, 0.5 * cap, cap, h); }
  console.log('  at half its best: spent ' + u.holdSpent.toFixed(2) + ' after T(0.5) = ' + T(0.5).toFixed(0) + ' s, giving ' + left.toFixed(0) + ' N of a fresh ' + cap + ' N, under a 400 N load');
  assert.ok(Math.abs(u.holdSpent - 1) < 0.02, 'all spent in T(f)');
  assert.ok(Math.abs(left - 0.5 * cap) < 0.02 * cap, 'what it can give has fallen to what it bears');
  /* a light hold under Rohmert's 15 % spends nothing */
  const v = { id: 2, alive: true };
  GP.holdTire(sim, v, 0.1 * cap, cap, 10);
  assert.ok(!(v.holdSpent > 0), 'a hold at a tenth of its best is kept up for good');
  /* hands free 40 s: a third left */
  sim.time += 1;
  for (let i = 0; i < 40 * 30; i++) GP.holdsBack(sim, h);
  console.log('  hands free 40 s: spent ' + (u.holdSpent || 0).toFixed(2));
  assert.ok(Math.abs(u.holdSpent - Math.exp(-1)) < 0.03, 'it comes back, a third left after 40 s');
});

console.log(n + ' passed');

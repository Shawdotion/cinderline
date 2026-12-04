/* Operation (7.151): the 172 worked as its handbook works it. Shapes and directions: the manifold is where the throttle
   plate's flow meets the cylinders' draw (at the air's pressure standing, pulled down at idle, near it wide open); the
   engine no longer turns itself over, the starter cranks it and it catches; the run-up's magneto, propeller and carb heat
   checks each drop the rpm, the magnetos within the handbook's 150 and 50; the mixture's cut-off stops it; with the fuel
   selector off the bowl runs dry and it stops; the gear will not rise on the ground, rises in the air on the pump's
   pressure, and the horn sounds with the throttle back and the gear up; the stall vane trips a few knots above the stall.
   node tests/test-operation-7151.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const W = CinderWings, IN = CinderPlaneInstruments, EN = CinderPlaneEngine, DEG = Math.PI / 180, KT = 0.514444, INHG = 3386.389, LB = 0.45359237;
const f0 = (v, n) => Number(v).toFixed(n == null ? 0 : n);
const S = CinderSim.Simulation;
S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}));
/* one battle, flown by its pilot to the crosswind leg, the moments the checks want kept */
const sim = new S(4), rec = sim.planes[0], seen = { idle: null, still: null, wot: null, gearUpGround: null, gearT0: null, gearT1: null };
let i = 0;
for (; i < 330 * 30 && !rec.crashed; i++) {
  sim.step(1 / 30);
  const st = rec.pilot, E = rec.eng, d = rec.ins && IN.dial(rec); if (!st || !E || !d) continue;
  if (seen.still == null && rec.p.rpm < 1) seen.still = d.mp;
  if (st.phase === 'taxi' && seen.idle == null && sim.time - st.since > 20) seen.idle = { mp: d.mp, rpm: d.rpm, ff: E.fuelFlow * 3600 / 2.72 };
  if (st.phase === 'takeoff' && rec.hands.throttle > 0.99 && seen.wot == null && d.kias > 40) seen.wot = { mp: d.mp, rpm: d.rpm, ff: E.fuelFlow * 3600 / 2.72, amb: (CinderAir.airOf(sim, rec.p.z).p) / INHG };
  if (rec.p.onGround && rec.hands.gear === 0) seen.gearUpGround = rec.b.ctl[W.CH.gear];
  if (rec.hands.gear === 0 && seen.gearT0 == null && !rec.p.onGround) seen.gearT0 = sim.time;
  if (seen.gearT0 != null && seen.gearT1 == null && rec.b.ctl[W.CH.gear] < 0.001) seen.gearT1 = sim.time;
  if (st.phase === 'circuit' && st.legName === 'crosswind') break;
}
const book = rec.book;

test('the intake: the manifold where the plate meets the cylinders\' draw', () => {
  say('standing', f0(seen.still, 1), 'inHg; at idle', f0(seen.idle.mp, 1), 'inHg,', f0(seen.idle.rpm), 'rpm,', f0(seen.idle.ff, 2), 'gph; wide open', f0(seen.wot.mp, 1), 'of', f0(seen.wot.amb, 1), 'inHg,', f0(seen.wot.rpm), 'rpm,', f0(seen.wot.ff, 1), 'gph');
  assert.ok(seen.still > 29 && seen.idle.mp < 15 && seen.idle.mp > 3, 'the air\'s pressure standing, pulled down at idle');
  assert.ok(seen.wot.mp > seen.wot.amb - 3 && seen.wot.mp <= seen.wot.amb + 1, 'near the air\'s (and the ram\'s) wide open');
  assert.ok(seen.idle.rpm > 500 && seen.idle.rpm < 900, 'an idle about the stop\'s 650 rpm');
});

test('the start and the run-up: the starter cranks it and it catches; each check drops the rpm, the magnetos within the handbook\'s limits', () => {
  const s = book.find((q) => q.what === 'started'), r = book.find((q) => q.what === 'runup');
  say('caught after', s && s.cranked, 's of cranking; run-up drops', JSON.stringify(r && r.drops));
  assert.ok(s && s.cranked > 0.1 && s.cranked < 10, 'cranked, and caught');
  const D = r.drops;
  assert.ok(D.magR > 10 && D.magR < 150 && D.magL > 10 && D.magL < 150 && Math.abs(D.magR - D.magL) < 50, 'each magneto a drop within 150 rpm, within 50 of the other');
  assert.ok(D.prop > 50 && D.carb > 10, 'the propeller cycle and the carb heat each a drop');
});

test('the gear and its horn: not up on the ground, up in the air on the pump, the horn with the throttle back and the gear up', () => {
  const t = seen.gearT1 - seen.gearT0;
  /* the horn: his hands taken, the throttle shut with the gear up; then the gear down */
  rec.player = true; rec.hands.throttle = 0;
  for (let k = 0; k < 30; k++) sim.step(1 / 30);
  const hornUp = rec.eng.horn;
  rec.hands.gear = 1;
  for (let k = 0; k < 12 * 30; k++) sim.step(1 / 30);
  const hornDown = rec.eng.horn, light = rec.eng.gearLight;
  say('on the ground with the lever up the legs stayed at', seen.gearUpGround == null ? '(never asked)' : f0(seen.gearUpGround, 2), '; up in', f0(t, 1), 's; horn, throttle shut and gear up:', hornUp, '; gear down:', hornDown, 'light', light);
  assert.ok(seen.gearUpGround == null || seen.gearUpGround > 0.99, 'the squat switch');
  assert.ok(t > 3 && t < 12, 'up in some seconds');
  assert.ok(hornUp && !hornDown && light === 1, 'the horn, and the green light once down and locked');
});

test('the mixture and the fuel: idle cut-off stops it; the selector off starves it; the stall vane trips a few knots above the stall', () => {
  const sim2 = new S(4), r2 = sim2.planes[0];
  for (let k = 0; k < 200 * 30 && !(r2.eng && r2.eng.firing && r2.p.rpm > 500); k++) sim2.step(1 / 30);
  r2.player = true; Object.assign(r2.hands, { throttle: 0.15, brake: 1, key: 3 });
  for (let k = 0; k < 5 * 30; k++) sim2.step(1 / 30);
  r2.hands.fuel = 0; let tStarve = null;
  /* (stopped firing: rolling, its propeller may windmill on) */
  for (let k = 0; k < 240 * 30; k++) { sim2.step(1 / 30); if (!r2.eng.firing) { tStarve = k / 30; break; } }
  r2.hands.throttle = 0.05;
  r2.hands.fuel = 3; r2.hands.key = 4;
  for (let k = 0; k < 8 * 30 && !(r2.eng.firing && r2.p.rpm > 500); k++) sim2.step(1 / 30);
  r2.hands.key = 3; const restarted = r2.p.rpm > 500;
  r2.hands.mix = 0; let tCut = null;
  for (let k = 0; k < 60 * 30; k++) { sim2.step(1 / 30); if (!r2.eng.firing) { tCut = k / 30; break; } }
  /* the stall vane: level flight at 2,650 lb, flaps up, by speed: where it trips against where the wing stalls (7.148's 54 KCAS) */
  const set = (b) => CinderC172.loadout(b, { front: 340 * LB, rear: 180 * LB, bagA: 200 * LB, gal: 62 }), f = EN.model.marks.c172rg;
  let trip = null;
  for (let kt = 75; kt >= 54; kt -= 0.5) {
    const t = W.trim('c172rg', { h: 0, V: kt * KT, ctl: { throttle: 0, flap: 0, gear: 1 }, set }); if (!Number.isFinite(t.alpha)) continue;
    const a = t.alpha + f.vaneInc - t.CL / (Math.PI * (W.resolve('c172rg').span ** 2 / W.resolve('c172rg').S) * 0.8);
    if (a > f.vaneTrip && trip == null) trip = kt;
  }
  say('fuel off: starved in', tStarve == null ? '-' : f0(tStarve), 's; restarted', restarted, '; idle cut-off: stopped in', tCut == null ? '-' : f0(tCut, 1), 's; the stall vane trips at', trip, 'KTAS level (the wing stalls at 54; rigged for 5 to 10 above)');
  assert.ok(tStarve != null && tStarve > 5 && tStarve < 240, 'the bowl runs dry and it stops');
  assert.ok(restarted && tCut != null && tCut < 20, 'restarted, then stopped by the cut-off');
  assert.ok(trip != null && trip - 54 >= 5 && trip - 54 <= 10, 'the vane trips 5 to 10 kt above the stall, as rigged');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;

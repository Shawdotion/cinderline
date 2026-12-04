/* Installed (7.167): the 172's propeller and engine as they are installed on it. Shapes and directions: each blade ring
   meets the air at its own Mach number, so the tips' drag rise costs efficiency at a high tip Mach and next to nothing at
   a low one; whatever stands in the slipstream (the fuselage's skin, the cooling inlets, the cowl flap, the nose leg, the
   struts' roots, the sundries) meets the stream's own speed, so the body's drag grows with the power; the cowl flap open
   costs speed; wide open and full rich the engine gives its rating (the throttle's channel at 1); the alternator's load is
   torque on the crankshaft; the pilot shuts the cowl flaps level and opens them when the heads run hot.
   node tests/test-installed-7167.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const W = CinderWings, C = CinderC172, PE = CinderPlaneEngine, S = CinderSim.Simulation, DEG = Math.PI / 180, KT = 0.514444, LB = 0.45359237, FT = 0.3048;
const LOAD = { front: 340 * LB, rear: 180 * LB, bagA: 200 * LB, bagB: 0, gal: 62 };

test('each ring meets its own Mach: the tips cost efficiency at Mach 0.85, next to nothing at 0.3', () => {
  const J = 0.5, b = 14 * DEG, eta = (m) => { const c = W.propChart(1, 2, J, b, m); return c[0] * J / c[1]; };
  const e0 = eta(0), e3 = eta(0.3), e85 = eta(0.85);
  say('efficiency at J 0.5 and 14 deg: incompressible', e0.toFixed(4) + ', tip Mach 0.3', e3.toFixed(4) + ', 0.85', e85.toFixed(4));
  assert.ok(Math.abs(e3 - e0) < 0.005, 'a slow tip as before');
  assert.ok(e85 < e0 - 0.01, 'a fast tip loses');
});

/* (a mark with every share in the stream taken out: the body as piece 1 had it) */
W.mark({ name: 'c172-unblown', parent: 'c172rg', why: 'a check bed: nothing in the slipstream but the tail', changes: [
  { op: 'set', part: 'fuselage', path: 'fuselage.slip', to: 0 }, { op: 'set', part: 'cowling', path: 'drag.slip', to: 0 },
  { op: 'set', part: 'cowlflap', path: 'drag.slip', to: 0 }, { op: 'set', part: 'skin', path: 'drag.slip', to: 0 },
  { op: 'set', part: 'struts', path: 'drag.slip', to: 0 }, { op: 'set', part: 'nose', path: 'drag.slip', to: 0 }] });
const push = (mark, thr) => {
  const b = W.body(mark, { psi: 0 }); C.loadout(b, LOAD); b.ctl[W.CH.throttle] = thr; b.ctl[W.CH.brake] = 1; b.vn = 0.01;
  let Wr = null; for (let i = 0; i < 4; i++) Wr = W.wrench(b, { datum: 0, dT: 0, steady: true });
  return Wr.fx;
};
test('the slipstream drags on what stands in it, the more the more power', () => {
  const d1 = push('c172-unblown', 1) - push('c172rg', 1), d5 = push('c172-unblown', 0.5) - push('c172rg', 0.5);
  say('the stream\'s drag on the body standing: full power', d1.toFixed(0), 'N, half throttle', d5.toFixed(0), 'N');
  assert.ok(d5 > 0 && d1 > d5);
});

test('the cowl flap open costs speed in a cruise', () => {
  try { W.mark({ name: 'c172rg-2500', parent: 'c172rg', why: 'a check bed: the governor set to 2500 rpm', changes: [{ op: 'set', part: 'engine', path: 'propeller.rpm', to: 2500 }] }); } catch (e) { /* (made already) */ }
  const h = 6000 * FT, level = (cowl) => {
    let lo = 45, hi = 90;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2, r = W.trim('c172rg-2500', { h, V: mid, ctl: { throttle: 0.8, flap: 0, gear: 0, brake: cowl }, set: (b) => C.loadout(b, LOAD) }); if (Number.isFinite(r.gamma) && r.gamma > 0) lo = mid; else hi = mid; }
    return lo / KT;
  };
  const shut = level(0), open = level(1);
  say('level at 6,000 ft, 2,500 rpm, the same throttle: cowl flap shut', shut.toFixed(1), 'KTAS, open', open.toFixed(1));
  assert.ok(open < shut - 1 && open > shut - 12);
});

S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.airRaceSettings({}));
const sim = new S(4), A = sim.planes[0];
/* (on until he has flown level for five seconds: the race opens with a zoom) */
let level = 0;
for (let i = 0; i < 120 * 30 && level < 5 * 30; i++) { sim.step(1 / 30); level = Math.abs(A.p.vz) < 1 ? level + 1 : 0; }
test('the pilot shuts the cowl flaps level, and opens them when the heads run hot', () => {
  say(A.id, 'level for', (level / 30).toFixed(1), 's at', sim.time.toFixed(0), 's: his cowl flap', A.hands.cowl, ', the flap\'s channel', A.b.ctl[W.CH.brake].toFixed(2));
  assert.ok(level >= 5 * 30, 'he levels off');
  assert.equal(A.hands.cowl, 0);
  A.ins.cht = 273.15 + 230;
  for (let i = 0; i < 3; i++) sim.step(1 / 30);
  say('the heads at', ((A.ins.cht - 273.15) * 1.8 + 32).toFixed(0), 'F: his cowl flap', A.hands.cowl);
  assert.equal(A.hands.cowl, 1);
});

test('wide open and full rich the engine gives its rating; the alternator\'s load is torque on the crankshaft', () => {
  A.player = true; Object.assign(A.hands, { throttle: 1, mix: 1, prop: 1, carb: 0, land: 0 });
  for (let i = 0; i < 4 * 30; i++) sim.step(1 / 30);
  const c = A.world.controls.throttle, q0 = A.b.loadQ;
  A.hands.land = 1;
  for (let i = 0; i < 2 * 30; i++) sim.step(1 / 30);
  const q1 = A.b.loadQ;
  say('wide open, full rich, at', A.p.z.toFixed(0), 'm: the throttle\'s channel', c.toFixed(3), '(the rating\'s charge over the intake, taken as 1:', PE.rateOf(PE.model.marks.c172rg, { P1: 180 * 745.7, f: 0.132, rpm: 2700, pc: 101325 }).toFixed(3) + ')');
  say('the accessories\' torque on the crankshaft', q0.toFixed(2), 'N m, the landing light on', q1.toFixed(2), 'N m');
  assert.ok(Math.abs(c - 1) < 0.03);
  assert.ok(q0 > 0 && q1 > q0 + 0.5);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;

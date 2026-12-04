/* Finals (7.180): what the 172's lessons found on final, each its own mechanism. Shapes and directions: the trim solver's
   balance is the body's own (held in its wind tunnel in still air, no pitching moment left, on the downwind, on final and
   in a climb; its propeller governed to its lever); carb heat keeps the ice off at descent power in the day's own air at
   I69, and without it ice grows there; the gear folding moves its weight aft, and the fuel and the second baggage area
   stand at the handbook's arms; on a field whose PAPI is lit the pilot flies its lights, one white and one red at 200 ft,
   and lands past the landing threshold.
   node tests/test-finals-7180.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, W = CinderWings, C = CinderC172, DEG = Math.PI / 180, KT = 0.514444, IN = 0.0254, f1 = (v) => (+v).toFixed(1);
const lesson = (start) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({ start })); return new S(4); };

test('the trim solver\'s balance is the body\'s own: held in its tunnel, nothing left to pitch it; its propeller governed to its lever', () => {
  const set = (b) => C.loadout(b, { front: 85, gal: 40 }), rows = [];
  for (const [what, V, ctl] of [['downwind', 92, { throttle: 0.42, flap: 0, gear: 0 }], ['final', 64, { throttle: 0.33, flap: 30 * DEG, gear: 1 }], ['climb', 84, { throttle: 1, flap: 0, gear: 0 }]]) {
    const tr = W.trim('c172rg', { h: 300, V: V * KT, ctl, set }), b = W.body('c172rg', { psi: 0, theta: tr.theta, vn: V * KT * Math.cos(tr.gamma), vd: -V * KT * Math.sin(tr.gamma) });
    set(b); for (const k in ctl) b.ctl[W.CH[k]] = b.cmd[W.CH[k]] = ctl[k]; b.ctl[W.CH.valve] = b.cmd[W.CH.valve] = 1; b.ctl[0] = b.cmd[0] = tr.de;
    let my = 0; for (let i = 0; i < 6 * 240; i++) my = W.tunnel(b, { datum: 300 }, 1 / 240).my;
    rows.push(what + ' ' + f1(tr.de / DEG) + ' deg of elevator, ' + my.toExponential(1) + ' N m left');
    assert.ok(Math.abs(my) < 1, what + ': the solver\'s balance holds in the body');
  }
  const r27 = W.trim('c172rg', { h: 1800, V: 130 * KT, ctl: { throttle: 0.75, flap: 0, gear: 0 }, set }), r24 = W.trim('c172rg', { h: 1800, V: 130 * KT, ctl: { throttle: 0.75, flap: 0, gear: 0, valve: 0.75 }, set });
  say(rows.join('; ') + '; at 130 kt and 0.75 of the charge, its path ' + f1(r27.gamma / DEG) + ' deg at 2,700 rpm, ' + f1(r24.gamma / DEG) + ' at 2,400');
  assert.ok(r24.gamma !== r27.gamma, 'the lever is read');
});

test('carb heat keeps the ice off at descent power in the day\'s own air; without it ice grows there', () => {
  const out = [];
  for (const heat of [1, 0]) {
    const sim = lesson('final'), rec = sim.planes[0]; rec.player = true; rec.hands.carb = heat;
    let cold = 1e9; for (let i = 0; i < 30 * 30; i++) { sim.step(1 / 30); cold = Math.min(cold, rec.eng.Tv); }
    out.push({ heat, ice: rec.eng.ice, cold, mp: rec.eng.pm / 3386.39 });
  }
  say('on final at I69 (' + f1(out[0].mp) + ' inHg): heat on, its coldest wall', f1(out[0].cold - 273.15), 'C and', (out[0].ice * 1000).toFixed(2), 'g of ice; heat off,', f1(out[1].cold - 273.15), 'C and', (out[1].ice * 1000).toFixed(2), 'g');
  assert.ok(out[0].ice === 0 && out[0].cold > 273.15, 'the heat keeps it clear');
  assert.ok(out[1].ice > 0 && out[1].cold < 273.15, 'without it, it ices');
});

test('the gear folding moves its weight aft; the fuel and the second baggage area at the handbook\'s arms', () => {
  const b = W.body('c172rg', { psi: 0 }); C.loadout(b, { front: 170, rear: 120, bagA: 30, gal: 62 });
  b.ctl[W.CH.gear] = 1; const down = C.arm(b); b.ctl[W.CH.gear] = 0; const up = C.arm(b), mom = -W.folded(b)[0] / (0.45359237 * IN);
  const armOf = (id) => -b.af.parts.find((p) => p.id === id).at[0] / IN;
  say('at', Math.round(b.m / 0.45359237), 'lb: gear down', f1(down), 'in, up', f1(up), 'in; the fold\'s moment', Math.round(mom), 'lb-in (the handbook\'s 2,424); fuel at', f1(armOf('tankL')), 'in, the second baggage area at', f1(armOf('bagB')));
  assert.ok(up - down > 0.3 && up - down < 3, 'aft, by about the handbook\'s');
  assert.ok(Math.abs(armOf('tankL') - 48) < 0.01 && Math.abs(armOf('bagB') - 115) < 0.01);
});

test('on a field whose PAPI is lit the pilot flies its lights to the runway, and lands past the landing threshold', () => {
  const sim = lesson('final'), F = sim.airstrip, rec = sim.planes[0];
  F.lit = { level: 3, until: 1e9, clicks: [], last: -9 };
  for (let k = 0; k < 140 * 60 && !F.landings.some((c) => c.done); k++) sim.step(1 / 60);
  const c = F.landings.find((q) => q.done);
  assert.ok(c && c.at200, 'a landing booked, its approach at 200 ft');
  say('on', c.end, ': at 200 ft', f1(c.at200.papi), 'deg on its PAPI (its path', c.at200.gp + '), touched down', f1(c.past), 'm past the landing threshold, sink', Math.round(c.sink / 0.00508), 'ft/min; aiming', f1(rec.field.aimS), 'm in from the pavement\'s end');
  assert.ok(Math.abs(c.at200.papi - c.at200.gp) < 0.25, 'one white, one red');
  assert.ok(c.past > 0 && rec.field.aimS > rec.field.thr, 'past the landing threshold');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;

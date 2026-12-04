/* The instructor (7.186): an instructor's plan of failures set at a moment read off the aeroplane, and the handbook's
   emergency lists brought up by what the pilot can see. Shapes and directions: a vacuum pump planned for the climb-out is
   set in the air past 200 ft in the first minute after the lift-off, booked, and at the same moment on the same seed again;
   its list comes up from the suction falling, not from the plan. An alternator belt broken at the hold lights LOW VOLTAGE
   once the run-up brings the engine past 1,500 rpm, and its list comes up; the avionics off and the master off and on again
   tick as the pilot does them; cleared, the light goes out and the list goes back to before take-off.
   node tests/test-instructor-7186.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, IN = CinderPlaneInstructor, F = CinderPlaneFailures, CK = CinderPlaneChecklist, FT = 0.3048;
const make = (c172) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings(c172)); return new S(4); };
const item = (r, id, k) => CK.view(r, id).items.find((it) => it.key === id + '.' + k);

test('a vacuum pump planned for the climb-out fails there, booked, at the same moment again; its list comes up from the suction', () => {
  const once = () => {
    const sim = make({ start: 'hold' }), r = sim.planes[0], seen = [];
    IN.plan(sim, r, 'vacuum', { how: 'sheared' }, 'climbout');
    let at = null, agl = null, list = null;
    for (let k = 0; k < 200 * 60 && list !== 'vacuum'; k++) {
      sim.step(1 / 60);
      if (at == null && r.fail && r.fail.vacuum) { at = sim.time; agl = r.p.agl / FT; }
      if (r.check && seen[seen.length - 1] !== r.check.list) seen.push(r.check.list);
      list = r.check && r.check.list;
    }
    return { at, agl, lift: r.check.m.liftAt, book: r.book.find((b) => b.what === 'failure'), seen, list, suction: r.ins.suction / 3386.389 };
  };
  const a = once(), b = once();
  say('set at', a.at && a.at.toFixed(2), 's,', a.agl && a.agl.toFixed(0), 'ft, ', a.at - a.lift, 's after the lift-off; again at', b.at && b.at.toFixed(2), 's; booked', JSON.stringify(a.book), '; lists', a.seen.join(' > '), '; suction', a.suction.toFixed(2), 'inHg');
  assert.ok(a.at != null && a.agl > 200 && a.at - a.lift < 60 && a.book && a.book.failure === 'vacuum');
  assert.equal(a.at, b.at);
  assert.equal(a.list, 'vacuum');
});

test('a broken belt at the hold: LOW VOLTAGE at the run-up, its list ticking as the pilot works it; cleared, back to before take-off', () => {
  const sim = make({ start: 'hold' }), r = sim.planes[0];
  r.player = true;
  IN.plan(sim, r, 'alternator', { how: 'belt' }, 'now');
  /* (the pilot's hands: the run-up's 1,800 rpm, the brakes held) */
  r.hands.park = 1; r.hands.brakeL = 1; r.hands.brakeR = 1;
  let list = null;
  for (let k = 0; k < 40 * 60 && list !== 'lowVoltage'; k++) { r.hands.throttle = Math.min(0.3, r.hands.throttle + 0.002); sim.step(1 / 60); list = r.check && r.check.list; }
  const lit = { list, volts: r.ins.volts, rpm: r.ins.rpm };
  r.hands.avionics = 0; for (let k = 0; k < 30; k++) sim.step(1 / 60);
  r.hands.master = 0; for (let k = 0; k < 30; k++) sim.step(1 / 60);
  r.hands.master = 1; for (let k = 0; k < 30; k++) sim.step(1 / 60);
  const avn = item(r, 'lowVoltage', 'avn').done, cyc = item(r, 'lowVoltage', 'cycle').done;
  F.clear(r, 'alternator'); r.hands.avionics = 1;
  for (let k = 0; k < 20 * 60 && list === 'lowVoltage'; k++) { sim.step(1 / 60); list = r.check.list; }
  say('the light at', lit.rpm.toFixed(0), 'rpm,', lit.volts.toFixed(2), 'V: list', lit.list, '; avionics off', avn ? 'ticked' : 'not', '; master off and on', cyc ? 'ticked' : 'not', '; cleared:', r.ins.volts.toFixed(2), 'V, list', list);
  assert.equal(lit.list, 'lowVoltage');
  assert.ok(lit.rpm > 1500 && avn && cyc);
  assert.equal(list, 'beforeTakeoff');
  assert.ok(r.book.some((b) => b.what === 'failure cleared' && b.failure === 'alternator'));
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok   ' + n); } catch (e) { fails++; console.log('  FAIL ' + n + '\n       ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' pass');
process.exitCode = fails ? 1 : 0;

/* Ears (7.161): the 172 heard. Shapes and directions: Gutin's law gives a propeller's tones from its thrust and torque,
   louder in the disc's plane than ahead of it, louder and richer in harmonics as the tips go faster; the 172 is a voice of
   the battle whose level comes from what its own propeller is doing (quiet taxiing, loud at full power on the
   roll); the cabin's walls take more off as their mass and the tone's frequency rise (the mass law), so the blades' low
   drone comes through nearly whole and the hiss does not. node tests/test-ears-7161.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
for (const f of ['vehicle-voice.js', 'planes-sound.js']) if (!globalThis[f === 'vehicle-voice.js' ? 'CinderVehicleVoice' : 'CinderPlanesSound']) require(path.join(GAME, f));
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const SA = CinderSoundAir, VV = CinderVehicleVoice, PS = CinderPlanesSound.MATH, KT = 0.514444;
const dB = (p) => 20 * Math.log10(p / 2e-5), f1 = (v) => Number(v).toFixed(1);
const S = CinderSim.Simulation;
S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}));

test('Gutin\'s law: louder in the disc\'s plane than ahead, louder and richer as the tips go faster', () => {
  const R = 76 * 0.0254 / 2, at = (rpm, T, Q, th) => SA.gutin({ B: 2, R, rpm, T, Q, theta: th });
  const full = at(2700, 2300, 474, Math.PI / 2), ahead = at(2700, 2300, 474, Math.PI / 4), cruise = at(2400, 1500, 420, Math.PI / 2);
  say('full power in the plane', full.slice(0, 4).map((p) => f1(dB(p))).join(' '), 'dB; 45 deg ahead', f1(dB(ahead[0])), '; at 2,400 rpm', cruise.slice(0, 4).map((p) => f1(dB(p))).join(' '), '; J1(1)', SA.besselJ(1, 1).toFixed(5));
  assert.ok(Math.abs(SA.besselJ(1, 1) - 0.44005) < 1e-4 && Math.abs(SA.besselJ(0, 2.40483)) < 1e-4, 'Bessel\'s function where its tables have it');
  assert.ok(dB(full[0]) > 118 && dB(full[0]) < 130, 'the blade pass at full power, at 1 m, over 118 dB');
  assert.ok(full[0] > ahead[0] * 2, 'the disc\'s plane louder than 45 deg ahead');
  assert.ok(full[0] > cruise[0] && full[3] / full[0] > cruise[3] / cruise[0], 'faster tips: louder, and the harmonics hold up');
});

test('the 172 a voice of the battle: its level from its own propeller, quiet taxiing, loud on the take-off roll', () => {
  const sim = new S(4), r = sim.planes[0], out = [];
  let idle = null, roll = null;
  for (let i = 0; i < 300 * 30 && !(roll && idle); i++) {
    sim.step(1 / 30);
    const st = r.pilot; if (!st || !r.eng) continue;
    if (!idle && st.phase === 'taxi' && sim.time - st.since > 5) { VV.gather(sim, out); const src = out.find((q) => q.id === 'plane:' + r.id); const m = {}; const ob = VV.observe(sim, src, m, 0); idle = { ob, src }; }
    if (!roll && st.phase === 'takeoff' && (r.p.ias || 0) > 25 * KT && r.hands.throttle > 0.99) { VV.gather(sim, out); const src = out.find((q) => q.id === 'plane:' + r.id); const ob = VV.observe(sim, src, {}, 0); roll = { ob, src }; }
  }
  const m = VV.airState(roll.src.D, {}, roll.ob, 0.1);
  say('taxiing:', Math.round(idle.ob.rpm), 'rpm, firing', idle.ob.fire, ', L1A', f1(idle.ob.L1), 'dB; on the roll at full power:', Math.round(roll.ob.rpm), 'rpm, power', f1(roll.ob.power * 100), '%, L1A', f1(roll.ob.L1), 'dB, its mode', m.mode, ', the level heard', f1(VV.levelOf(roll.src.D, m)));
  assert.equal(roll.src.D.key, 'c172rg');
  assert.ok(idle.ob.fire && idle.ob.rpm > 500 && idle.ob.rpm < 1300, 'taxiing, firing');
  assert.ok(roll.ob.rpm > 2500 && roll.ob.power > 0.6, 'full power on the roll');
  assert.ok(roll.ob.L1 > idle.ob.L1 + 20 && roll.ob.L1 > 105 && roll.ob.L1 < 130, 'twenty decibels and more louder at full power');
  assert.equal(m.mode, 'run'); assert.ok(Math.abs(VV.levelOf(roll.src.D, m) - roll.ob.L1) < 1e-9, 'the level the voice is played at is its propeller\'s');
});

test('the cabin\'s walls by the mass law: more off as the mass and the tone rise; the drone through, the hiss not', () => {
  const t1 = PS.massLaw(2.8, 500), t2 = PS.massLaw(5.6, 500), t3 = PS.massLaw(2.8, 1000);
  const at80 = PS.hullLoss(80), at500 = PS.hullLoss(500), at4k = PS.hullLoss(4000);
  say('skin at 500 Hz', f1(t1), 'dB, twice the mass', f1(t2), ', an octave up', f1(t3), '; the whole cabin at 80 Hz', f1(at80), ', 500 Hz', f1(at500), ', 4 kHz', f1(at4k), 'dB');
  assert.ok(Math.abs(t2 - t1 - 6.02) < 0.05 && Math.abs(t3 - t1 - 6.02) < 0.05, 'six decibels for each doubling');
  assert.ok(at80 < 3 && at500 > 14 && at500 < 20 && at4k > at500 + 10, 'the drone through, the hiss stopped');
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS', n); } catch (e) { fail++; console.log('FAIL', n, '\n', e && e.stack); } }
console.log(fail ? fail + ' FAILED' : 'all ' + tests.length + ' pass');
process.exitCode = fail ? 1 : 0;

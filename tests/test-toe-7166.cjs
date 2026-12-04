/* Toe brakes (7.166): each main wheel of the 172 braked by its own pilot's toe. Shapes and directions: taxiing, the left toe
   alone slows the aeroplane and turns it left, the right toe right, both straight on; the parking brake's valve keeps what
   the toes pressed in until it is pushed in; the pilot's brake lever (the rudder-shared one his laws use) brakes as before.
   node tests/test-toe-7166.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, PL = CinderPlanes, KT = 0.514444;
S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}));
/* a 172 on the ramp, its engine running, the player's hands, taxiing at a little power, then the toes for 8 s */
function taxi(L, R, lever) {
  const sim = new S(4), r = sim.planes[0], h = r.hands;
  r.player = true; Object.assign(h, { master: 1, key: 3, mags: 1, mix: 1, fuel: 3, prop: 1, throttle: 0, brake: 0, brakeL: 0, brakeR: 0 });
  for (const P of r.b.af.parts) for (const e of P.fx) if (e.def.name === 'propeller') r.b.s[e.off] = 700 * Math.PI / 30;
  for (let i = 0; i < 3 * 30; i++) sim.step(1 / 30);
  h.throttle = 0.08; for (let i = 0; i < 6 * 30; i++) sim.step(1 / 30);
  const a0 = r.p.angle;
  h.brakeL = L; h.brakeR = R; if (lever) h.brake = lever;
  for (let i = 0; i < 8 * 30; i++) sim.step(1 / 30);
  return { turn: Math.atan2(Math.sin(r.p.angle - a0), Math.cos(r.p.angle - a0)) * 180 / Math.PI, kt: Math.hypot(r.p.vx, r.p.vy) / KT, toe: Array.from(r.b.toe) };
}

test('taxiing: the left toe turns it left, the right toe right, both straight on and slower', () => {
  const none = taxi(0, 0), L = taxi(0.5, 0), R = taxi(0, 0.5), B = taxi(0.5, 0.5);
  say('8 s from 6 kt: no toes', none.turn.toFixed(1), 'deg,', none.kt.toFixed(1), 'kt; left toe', L.turn.toFixed(1), 'deg,', L.kt.toFixed(1), 'kt; right toe', R.turn.toFixed(1), 'deg; both', B.turn.toFixed(1), 'deg,', B.kt.toFixed(1), 'kt');
  assert.ok(L.turn < none.turn - 0.3 && R.turn > none.turn + 0.1, 'each toe its own way');
  assert.ok(Math.abs(B.turn - none.turn) < 0.3 && B.kt < none.kt - 3 && L.kt < none.kt - 2, 'both straight on; the toes slow it');
});

test('the parking brake\'s valve keeps what the toes pressed in, until it is pushed in', () => {
  const sim = new S(4), r = sim.planes[0], h = r.hands;
  r.player = true; h.brake = 0;
  const at = () => { PL.commandsOf(r, sim, 1 / 30); return Array.from(r.b.toe).map((v) => +v.toFixed(2)); };
  h.brakeL = 0.8; h.brakeR = 0.6; h.park = 1; const a = at();
  h.brakeL = 0; h.brakeR = 0; const b = at();
  h.brakeL = 1; const c = at(); h.brakeL = 0;
  h.park = 0; const d = at();
  say('toes 0.8/0.6, pulled:', a.join('/'), '; toes off:', b.join('/'), '; the left again:', c.join('/'), '; pushed in:', d.join('/'));
  assert.deepEqual(b, [0.8, 0.6]); assert.deepEqual(c, [1, 0.6]); assert.deepEqual(d, [0, 0]);
});

test('the pilot\'s brake lever brakes as before: the toes add to it, never take from it', () => {
  const lever = taxi(0, 0, 1), both = taxi(1, 1);
  say('lever on: 8 s later', lever.kt.toFixed(1), 'kt, toes', lever.toe.join('/'), '; both toes full:', both.kt.toFixed(1), 'kt');
  assert.ok(lever.kt < 1 && both.kt < 1 && lever.toe[0] === 0 && lever.toe[1] === 0);
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS', n); } catch (e) { fail++; console.log('FAIL', n, '\n', e && e.stack); } }
console.log(fail ? fail + ' FAILED' : 'all ' + tests.length + ' pass');
process.exitCode = fail ? 1 : 0;

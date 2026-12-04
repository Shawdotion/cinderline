/* The stack (7.156): an aeroplane's radios as sets of the battle's own radio. Shapes and directions: a pilot's call goes
   out on the frequency his COM is tuned to and is heard by every powered set tuned to it where radio.ts's link between
   the two reads, at that link's own strength; a set without its avionics power neither sends nor hears; two calls at once
   on one frequency block each other at a receiver.
   node tests/test-stack-7156.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, R = CinderRadio;
S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.airRaceSettings({}));
const sim = new S(4), [A, B, Cq] = sim.planes;
/* (the Spitfire's stack switched off before anyone speaks) */
Cq.hands.avionics = 0;
const pos = {}; for (const r of sim.planes) pos[r.id] = { x: r.p.x, y: r.p.y, alt: Math.max(1.5, r.p.agl) };
for (let i = 0; i < 3 * 30; i++) sim.step(1 / 30);
const radio = (r) => r.book.filter((b) => b.what === 'radio');

test('a call goes out on the tuned frequency and is heard where the battle\'s radio link reads, at its strength', () => {
  const sent = radio(A).find((b) => b.sent), heard = radio(B).find((b) => (b.heard || b.blocked) && (b.from === A.id || (b.blocked || []).includes(A.id)));
  say(A.id, 'sent "' + (sent && sent.sent) + '" on', sent && sent.f, 'MHz;', B.id, heard ? (heard.heard ? 'heard it at ' + heard.snr + ' dB' : 'had it blocked') : 'did not hear it');
  assert.ok(sent && Math.abs(sent.f - 122.8) < 1e-9);
  const L = R.link({ id: A.id, x: pos[A.id].x, y: pos[A.id].y, alt: pos[A.id].alt, set: 'airCom' }, { id: B.id, x: pos[B.id].x, y: pos[B.id].y, alt: pos[B.id].alt, set: 'airCom' }, { sim, f: 122.8, cache: false });
  say('radio.ts between them:', L.snr.toFixed(1), 'dB');
  assert.ok(heard && L.snr >= 9, 'heard where the link reads');
  if (heard.heard) assert.ok(Math.abs(heard.snr - L.snr) < 3, 'at the link\'s own strength');
});

test('without its avionics power a set neither sends nor hears', () => {
  say(Cq.id, 'with its avionics off:', radio(Cq).length, 'radio entries; others hearing it:', [A, B].filter((r) => radio(r).some((b) => b.from === Cq.id)).length);
  assert.equal(radio(Cq).length, 0);
  assert.ok(![A, B].some((r) => radio(r).some((b) => b.from === Cq.id)));
});

test('two calls at once on one frequency block each other at a receiver', () => {
  /* (the three racers call on the course in the same moment: switch the Spitfire's stack on and let two call over each
     other at a third) */
  const sim2 = new S(4), [a, b, c] = sim2.planes;
  sim2.step(1 / 30);
  const blocked = sim2.planes.filter((r) => radio(r).some((e) => e.blocked));
  say(blocked.map((r) => r.id + ' had ' + radio(r).find((e) => e.blocked).blocked.join(' and ') + ' over each other').join('; ') || 'none blocked');
  assert.ok(blocked.length >= 1);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;

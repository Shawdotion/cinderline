/* The Lab's sheet: what the Lab records of every man under its protocol (observatory.ts). Shape and direction.
   - a plasma round fills the sheet: the pulses that reached each man, the charge through his head against his own
     seizure threshold, his seizures, jolts and locks
   - a stopped heart is a line in the incident log and a medical stop: the round is over, and nobody won it
   About a minute. node tests/test-labsheet-7221.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const round = (seed) => { S.settings = Object.assign({}, S.arenaLaunch({ floor: 'hall', problem: 'pillars', match: '4:4', tiers: ['regular', 'regular'], arms: 'plasma' }), { aiProfile: 'tactical' }); const s = new S(seed); s.setAutoplay(true); return s; };

test('A plasma round fills the sheet: pulses, the head\'s charge against his own threshold, seizures, jolts and locks', () => {
  const s = round(7);
  for (let i = 0; i < 30 * 90 && !s.result; i++) s.step(1 / 30);
  const L = s.labSheet(), rows = Object.values(L), hit = rows.filter(w => w.pulses > 0);
  console.log('  ' + rows.length + ' men on the sheet; ' + hit.length + ' reached: ' + hit.map(w => w.pulses + ' pulses, ' + (w.qHead * 1e3).toFixed(1) + ' / ' + (w.seize * 1e3).toFixed(0) + ' mC, sz ' + w.seized + ' jt ' + w.jolts + ' lk ' + w.locks).slice(0, 3).join('; '));
  assert(rows.length >= 8, 'not every man under the protocol is on the sheet');
  assert(hit.length > 0 && hit.every(w => w.seize > 0), 'no man reached, or a man without his own threshold');
  assert(hit.some(w => w.seized + w.jolts > 0), 'no seizure or jolt recorded for the men reached');
});

test('A stopped heart: a line in the incident log and a medical stop; the round is over and nobody won it', () => {
  const s = round(3);
  for (let i = 0; i < 30 * 20; i++) s.step(1 / 30);
  const v = s.units.find(u => !u.civilian && u.alive && u.team === 1 && u.hallKit); s.rhythmFibrillate(v, s.time, 'the test');
  for (let i = 0; i < 30 * 15 && !s.arena.medical; i++) s.step(1 / 30);
  const inc = s.hallSheets.incidents;
  const stopped = !!s.arena.medical; for (let i = 0; i < 30 * 200 && !s.result; i++) s.step(1 / 30);
  console.log('  stopped ' + stopped + ', result ' + s.result + ', winner ' + s.arena.winner + '; incidents: ' + inc.map(e => e.what).join(' | ') + '; ' + s.endReason);
  assert(stopped, 'no medical stop was called');
  assert(inc.some(e => /cardiac arrest/.test(e.what) && e.who === v.id), 'no incident line for the stopped heart');
  assert.equal(s.result, 'MEDICAL STOP', 'the round went on');
  assert.equal(s.arena.winner, -1, 'a side was given the round');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

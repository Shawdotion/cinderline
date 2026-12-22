/* Braced 7.36.2: a wounded man screams at pain that is new, not on a clock. Shape and direction, on the wheat mission's
   small battle, seconds:
   - pain far past his mask, once he has answered the hit, is a scream; the same pain borne two minutes is not; a second
     wound on top of it is answered afresh
   - fear raises a call for help, never a scream
   - a tired voice: five seconds screamed in the last minute takes a quarter more pain to scream again
   - two minutes of one man lying with the worst wounds: a scream or two at the start, not one every six seconds
   (7.404, Through his teeth: the hit itself is a yelp and the scream needs half as much again as he holds in, so the pains
   here are larger and the counts smaller than 7.36.2 had them.)
   node tests/test-braced-7362.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const S = CinderSim.Simulation, CRY = S.cryModel;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
S.settings = { mode: 'skirmish', scenario: 'wheat', compactLayout: 'wheat', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR',
  lighting: 'natural', fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', squads: 2, wheat: { date: { month: 7, day: 15 } } };
const s = new S(3); s.setAutoplay(true);
const u = s.units.filter((v) => v.team === 0)[0];
u.injury = u.injury || s.injuryOf(u);
u.vitals.blood = 1; u.injury.chest = null; u.suppression = 0;
const mask = s.cryMask(u).pain;
/* new pain, k times his mask, the hit itself already answered (7.404) */
const fresh = (k) => { u._cry = null; u.injury.pain = k * mask; s.cryBorne(u); u._cry.hurtAt = -1e9; };
const bear = (secs) => { for (let t = 0; t < secs; t += .25) { s.time += .25; s.cryBorne(u); } };
const kind = () => { const c = s.cryVoice(u); return c ? c.kind : null; };

test('pain far past his mask is a scream; borne two minutes it is not; a second wound on top of it is answered afresh', () => {
  fresh(1.7);
  assert.equal(kind(), 'scream', 'new pain, far past what he holds in');
  bear(120);
  assert.ok(u._cry.borne > .95 * u.injury.pain, 'two minutes on, he has borne nearly all of it: ' + u._cry.borne.toFixed(2));
  assert.notEqual(kind(), 'scream', 'the same pain, borne: ' + kind());
  u.injury.pain = 2.2 * mask; s.cryBorne(u);
  assert.equal(kind(), 'yelp', 'a second wound: the new part of the pain is not yet borne');
});

test('fear raises a call for help, never a scream', () => {
  fresh(.5);
  u.suppression = 1.4; u.shotAtAt = s.time;
  const fd = s.cryFearDrive(u);
  assert.ok(fd >= 1, 'his fear is past its mask: ' + fd.toFixed(2));
  assert.equal(kind(), 'call', 'a mate within a shout');
  u.suppression = 0; u.shotAtAt = -99;
});

test('a tired voice: five seconds screamed in the last minute takes a quarter more pain to scream again', () => {
  fresh(1.6);
  assert.equal(kind(), 'scream');
  u._cry.spent = CRY.push.tire / 4;
  assert.notEqual(kind(), 'scream', 'hoarse, the same pain: ' + kind());
  u.injury.pain = 1.6 * 1.25 * mask; u._cry.borne = 0;
  assert.equal(kind(), 'scream', 'a quarter more pain gets through');
});

test('two minutes of one man lying with the worst wounds: a scream or two at the start, not one every six seconds', () => {
  for (const v of s.units) if (v !== u && v.injury) v.injury.pain = 0;
  fresh(1.5 / mask);
  u._scrAt = -99;
  const t0 = s.time, at = [];
  const base = s.cryRaise;
  s.cryRaise = function (v, c) { if (v === u && c.kind === 'scream') at.push(s.time - t0); return base.apply(this, arguments); };
  while (s.time - t0 < 120) { s.time += CRY.every; s.cryStep(); }
  delete s.cryRaise;
  assert.ok(at.length >= 1 && at.length <= 3, at.length + ' screams in two minutes (7.36.1: 22, one every 5 s; 7.36.2: 2 to 6): ' + at.map((t) => t.toFixed(0)).join(' '));
  assert.ok(at.every((t) => t < 30), 'all of them while the pain was new');
});

console.log(n + ' passed');

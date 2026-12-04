/* Nobody came 7.37.2: a wounded man whose calls bring nothing comes to believe nobody hears him, by Bayes' rule on what
   calls in the battle are like, and calls less; his belief comes back with time and at once with any sign of help.
   Shape and direction, on the wheat mission's small battle, seconds:
   - his first call is worth his whole drive; a call nothing followed takes his odds of being heard down by the odds of
     silence, and a frightened man with no great pain stops calling
   - a sign of help (a mate beside him) gives him back the belief he began with
   - a call spends his voice at a third of a scream's pressure
   - two minutes frightened, a mate in a shout's carry, the din drowning every call: a few calls, not one every eight
     seconds
   node tests/test-nobody-7372.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const S = CinderSim.Simulation, CRY = S.cryModel, H = CRY.hope;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
S.settings = { mode: 'skirmish', scenario: 'wheat', compactLayout: 'wheat', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR',
  lighting: 'natural', fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', squads: 2, wheat: { date: { month: 7, day: 15 } } };
const s = new S(3); s.setAutoplay(true);
const blue = s.units.filter((v) => v.team === 0), red = s.units.filter((v) => v.team === 1);
const u = blue[0], m = blue[1];
for (const v of blue.slice(2)) { v.x = u.x; v.y = Math.min(s.map.h - 2, u.y + 150); v.path = []; }
for (const v of red) { v.x = Math.min(s.map.w - 2, u.x + 200); v.path = []; }
u.injury = u.injury || s.injuryOf(u);
u.vitals.blood = 1; u.injury.chest = null; u.incapacitated = true; u.alive = false; u.posture = 'prone';
m.errand = null; m.treating = null; m.dragging = null; m.path = [];
const mk = s.cryMask(u);
let fear = 0;
s.fearNow = () => fear;
const at = (d) => { m.x = Math.max(1, u.x - d); m.y = u.y; };
const kind = () => { const c = s.cryVoice(u); return c ? c.kind : null; };
const reset = () => { u._cry = null; u._toldAt = undefined; };
/* the din of a fight drowns his calls, as in the trench (no first call of 39 heard there): nobody hears, nobody comes */
const hear = s.cryHear;
s.cryHear = function (v, ev) { if (v === u && ev.kind === 'call') return; return hear.apply(this, arguments); };
const odds = (p) => p / (1 - p);

test('his first call is worth his drive; one nothing followed takes his odds down by the odds of silence, and he stops', () => {
  reset(); at(30);
  u.injury.pain = .3; fear = .8 * mk.fear;
  const c = s.cryVoice(u);
  assert.equal(c.kind, 'call');
  assert.equal(c.hope, 1, 'nothing unanswered yet');
  s.cryRaise(u, c);
  s.time = u._cry.next;
  const un = CRY.stats.unanswered;
  s.cryListen(u);
  assert.equal(CRY.stats.unanswered, un + 1, 'nothing followed');
  const p = s.cryHope(u) * H.heard;
  assert.ok(Math.abs(odds(p) / odds(H.heard) - (1 - H.sign) / (1 - H.signAnyway)) < 1e-9, 'the odds of silence');
  assert.ok(.8 * s.cryHope(u) < CRY.call && kind() === null, 'worth ' + (.8 * s.cryHope(u)).toFixed(2) + ': he says nothing');
});

test('a sign of help gives him back the belief he began with', () => {
  assert.ok(s.cryHope(u) < 1);
  at(2);
  s.cryListen(u);
  assert.equal(s.cryHope(u), 1, 'a mate beside him');
  at(30);
});

test('a call spends his voice at a third of a scream\'s pressure', () => {
  reset(); at(30);
  const c = s.cryVoice(u);
  s.cryRaise(u, c);
  assert.ok(Math.abs(u._cry.spent - c.len * Math.pow(10, -15 / 30)) < 1e-9, 'spent ' + u._cry.spent.toFixed(3));
});

test('two minutes frightened, the din drowning every call: a few calls, not one every eight seconds', () => {
  reset(); at(30);
  u.injury.pain = .3; fear = mk.fear;
  const t0 = s.time, times = [];
  const c0 = CRY.stats.call;
  const raise = s.cryRaise;
  s.cryRaise = function (v, c) { if (v === u && c.kind === 'call') times.push(+(s.time - t0).toFixed(1)); return raise.apply(this, arguments); };
  for (let t = 0; t < 120; t += CRY.every) { s.time += CRY.every; s.cryStep(); }
  delete s.cryRaise;
  assert.equal(CRY.stats.call - c0, times.length);
  assert.ok(times.length >= 2 && times.length <= 5, 'calls at ' + times.join(', ') + ' s (7.37.1: 16)');
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  assert.ok(gaps.every((g) => g > 15), 'gaps ' + gaps.join(', ') + ' s');
});

console.log(n + ' passed');

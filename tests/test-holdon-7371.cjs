/* Hold on 7.37.1: a wounded man who knows help is coming tries his best to keep quiet. Shape and direction, on the wheat
   mission's small battle, seconds:
   - frightened and lying hurt with a mate in a shout's carry, he calls; he hears that mate shout MAN DOWN about him and
     holds it; half a minute on with nobody come, he calls again
   - a call of pain, a mate beside him: it comes out as a moan
   - fear past his whole mask: his best is not enough, he calls with help beside him
   - a mate on his way to him, in his sight: he knows help is coming
   node tests/test-holdon-7371.cjs */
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
const blue = s.units.filter((v) => v.team === 0), red = s.units.filter((v) => v.team === 1);
const u = blue[0], m = blue[1];
/* nobody else near: the rest of his side and the enemy far off */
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

test('frightened, with a mate in a shout, he calls; told MAN DOWN he holds it; half a minute with nobody come, he calls again', () => {
  reset(); at(30);
  u.injury.pain = .3; fear = .8 * mk.fear;
  assert.ok(s.cryPainDrive(u) < CRY.call && s.cryFearDrive(u) < 1, 'fear under his mask, pain under a call');
  assert.equal(kind(), 'call');
  assert.ok(s.cryTell(m, u, { x: u.x, y: u.y }), 'the mate shouts MAN DOWN');
  assert.equal(u._cry && u._cry.toldAt, s.time, 'he heard it, lying down');
  assert.equal(s.cryHelpComing(u), 'heard');
  assert.equal(kind(), null, 'he holds the call');
  s.time += CRY.help.keep + 1;
  assert.equal(s.cryHelpComing(u), null, 'nobody came');
  assert.equal(kind(), 'call', 'he calls again');
});

test('a call of pain, a mate beside him: it comes out as a moan', () => {
  reset(); at(30);
  u.injury.pain = .8 * mk.pain; fear = 0;
  assert.equal(kind(), 'call');
  at(2);
  assert.equal(s.cryHelpComing(u), 'beside');
  assert.equal(kind(), 'moan');
});

test('fear past his whole mask: his best is not enough, he calls with help beside him', () => {
  reset(); at(2);
  u.injury.pain = .3; fear = Math.min(1.4, 1.25 * mk.fear);
  assert.ok(s.cryFearDrive(u) >= CRY.help.hold, 'fear past his mask: ' + s.cryFearDrive(u).toFixed(2));
  assert.equal(kind(), 'call');
});

test('a mate on his way to him, in his sight: he knows help is coming', () => {
  reset(); at(8);
  m.errand = { until: s.time + 4, at: { x: u.x, y: u.y }, why: 'Moving to', care: u.id };
  assert.ok(s.seeMate(u, m), 'he can see the mate 8 m off');
  assert.equal(s.cryHelpComing(u), 'seen');
  m.errand = null;
  assert.equal(s.cryHelpComing(u), null, 'the same mate on no errand of his is not help');
});

console.log(n + ' passed');

/* Through his teeth 7.404: what a hurt man says is short and low, and the scream is for pain past bearing. Shape and
   direction, on one man of the wheat mission's small battle and on the renders themselves, seconds:
   - a hit is answered at once, and once, with the breath the man had: a yelp past his mask, a grunt under it, the same when
     the hit is what opens his chest, a gasp when it was open already; over his rest, not over a sound he is making
   - after it, past his mask, he groans, and after each groan calls for help; the scream needs half as much again
   - a hand on the wound, the dressing pulled tight, is a hurt too, if he has the breath to spare for it
   - a mate's grunt at a hit he can hold in is no news of a man down; his yelp is
   - the voices: short, in a chest voice well under the scream, the pitch falling; and no cry opens on a click
   node tests/test-teeth-7404.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const S = CinderSim.Simulation, CRY = S.cryModel, G = require(path.join(GAME, 'gunaudio.js'));
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
S.settings = { mode: 'skirmish', scenario: 'wheat', compactLayout: 'wheat', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR',
  lighting: 'natural', fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', squads: 2, wheat: { date: { month: 7, day: 15 } } };
const s = new S(3); s.setAutoplay(true);
const [u, mate] = s.units.filter((v) => v.team === 0);
for (const v of s.units) { v.injury = v.injury || s.injuryOf(v); v.injury.pain = 0; v.suppression = 0; }
u.vitals.blood = 1;
const mask = s.cryMask(u).pain, at = (k) => { u.injury.pain = k * mask; };
const clean = () => { u._cry = null; u._eff = null; u._scrAt = -99; u.injury.chest = null; at(0); };
/* what he says, look by look, for `secs` */
const said = (secs) => {
  const out = [], base = s.cryRaise, t0 = s.time;
  s.cryRaise = function (v, c) { if (v === u) out.push({ k: c.kind, t: s.time - t0 }); return base.apply(this, arguments); };
  while (s.time - t0 < secs) { s.cryStep(); s.time += CRY.every; }
  delete s.cryRaise;
  return out;
};

test('a hit is answered at once, and once: a yelp past his mask, a grunt under it, a gasp if his chest was open before it', () => {
  const hole = () => { u.injury.chest = { open: true, sealed: false, tension: false }; };
  clean(); s.time = 0; at(1.2);
  assert.notEqual(said(.25)[0].k, 'yelp', 'a man hurt before his battle began does not answer it as a hit');
  s.time = 10;
  for (const [k, chest, want] of [[1.2, '', 'yelp'], [.7, '', 'grunt'], [1.2, 'the hit opens it', 'yelp'], [1.2, 'open before', 'gasp']]) {
    clean();
    if (chest === 'open before') { hole(); at(.1); s.cryBorne(u); s.time += .25; }
    if (chest === 'the hit opens it') hole();
    at(k); const L = said(1.2);
    assert.deepEqual(L.map((c) => c.k), [want], k + ' of his mask' + (chest ? ', his chest: ' + chest : ''));
    assert.ok(L[0].t <= CRY.every, 'at once: ' + L[0].t.toFixed(2) + ' s');
  }
  clean(); hole(); at(1.2);
  assert.deepEqual(said(6).slice(0, 2).map((c) => c.k), ['yelp', 'gasp'], 'the air he had goes on the yelp; after it he is short');
  clean(); at(.2);
  assert.deepEqual(said(1), [], 'less than the quietest cry takes: nothing');
});

test('a second hit breaks into his rest, and waits for a sound he is making to end', () => {
  clean(); at(.6); said(5);
  const L = u._cry.last; s.time = L.t + L.len + .3;
  assert.ok(s.time < u._cry.next, 'he is resting between cries');
  at(1.2);
  assert.equal(said(CRY.every)[0].k, 'yelp', 'the hit does not wait for his rest');
  clean(); at(.4); s.cryBorne(u); u._cry.hurtAt = -1e9;
  s.cryRaise(u, { kind: 'moan', L1: 66, push: 1, len: .8, drive: .4 });
  s.time += .25; at(1.2);
  const M = said(1);
  assert.equal(M[0].k, 'yelp'); assert.ok(M[0].t >= .5, 'after the moan he was making: ' + M[0].t.toFixed(2) + ' s');
});

test('after it he groans, and after each groan calls; the scream needs half as much again as he holds in', () => {
  mate.x = u.x + 20; mate.y = u.y;
  clean(); at(1.3);
  const L = said(14).map((c) => c.k);
  assert.deepEqual(L.slice(0, 3), ['yelp', 'groan', 'call'], L.join(' '));
  clean(); at(1.3); assert.ok(!said(30).some((c) => c.k === 'scream'), 'pain he nearly holds in is no scream');
  clean(); at(1.8);
  const M = said(8).map((c) => c.k);
  assert.deepEqual(M.slice(0, 2), ['yelp', 'scream'], 'past bearing: the hit, a breath, and the scream: ' + M.join(' '));
});

test('the dressing pulled tight hurts: a grunt, a yelp past his mask, once; nothing from a man short of breath', () => {
  const tie = (k, chest) => {
    clean(); at(k); s.cryBorne(u); u._cry.hurtAt = -1e9;     // hurt a while since, and answered
    u.injury.chest = chest || null;
    const out = [], base = s.cryRaise;
    s.cryRaise = function (v, c) { if (v === u) out.push(c.kind); return base.apply(this, arguments); };
    s.applyCare(u, 'self', { region: 'legs', severity: .5, bleed: 0, control: 0 });
    delete s.cryRaise;
    return out.concat(said(.5).map((c) => c.k));
  };
  assert.deepEqual(tie(.7), ['grunt']); assert.deepEqual(tie(1.2), ['yelp']);
  assert.deepEqual(tie(.2), [], 'less than the quietest cry takes');
  assert.ok(!tie(1.2, { open: true, sealed: false, tension: false }).includes('yelp'), 'his chest open: he has no breath to spare');
});

test('a grunt at a hit he can hold in tells a mate nothing; a yelp tells him a man is down', () => {
  s._cryReports = [];
  for (const [kind, L1, news] of [['grunt', 84, false], ['yelp', 94, true]]) {
    mate.cries = {};
    s.cryHear(u, { kind, x: u.x, y: u.y, L1, single: L1, indoor: false, t: s.time, by: u.id, len: .4 });
    assert.equal(!!mate.cries[u.id], news, kind);
  }
});

const SR = 48000, take = (k, v) => G.renderScream(k, { sampleRate: SR, seed: 1 + v * 97, variation: v });
/* the pitch of 40 ms from `at` s: the lag whose copy fits best (normalised autocorrelation), 60 to 500 Hz, the shortest of near equals */
function pitch(x, t) {
  const W = Math.round(.04 * SR), i0 = Math.round(t * SR), r = [];
  for (let lag = 96; lag <= 800; lag++) { let a = 0, b = 0, c = 0; for (let i = 0; i < W; i += 2) { const p = x[i0 + i] || 0, q = x[i0 + i + lag] || 0; a += p * q; b += p * p; c += q * q; } r.push([a / Math.sqrt(b * c + 1e-12), lag]); }
  const top = Math.max(...r.map((q) => q[0]));
  return SR / r.find((q) => q[0] > top - .06)[1];
}
const med = (a) => a.slice().sort((p, q) => p - q)[Math.floor(a.length / 2)];

test('the short cries are short, in a chest voice, and fall', () => {
  for (const [k, lo, hi, f] of [['hurt', .3, .8, 280], ['grunt', .2, .65, 220], ['groan', .8, 1.7, 200]]) {
    const xs = [0, 1, 2, 3, 4, 5, 6, 7].map((v) => take(k, v)), secs = xs.map((x) => x.length / SR);
    assert.ok(Math.min(...secs) > lo && Math.max(...secs) < hi, k + ' lasts ' + Math.min(...secs).toFixed(2) + ' to ' + Math.max(...secs).toFixed(2) + ' s');
    const first = med(xs.map((x, i) => pitch(x, secs[i] * .15))), last = med(xs.map((x, i) => pitch(x, secs[i] * .6)));
    assert.ok(first < f, k + ' opens at ' + first.toFixed(0) + ' Hz (the scream is near 400)');
    assert.ok(last < first * .9, k + ' falls: ' + first.toFixed(0) + ' to ' + last.toFixed(0) + ' Hz');
  }
});

test('no cry opens on a click: its first cycle is under the voice that follows', () => {
  for (const k of ['hurt', 'grunt', 'groan', 'gasp', 'breath', 'moan', 'strain']) for (let v = 0; v < (G.VOICES[k].takes || 4); v++) {
    const x = take(k, v), c = Math.round(.004 * SR); let a = 0, b = 0;
    for (let i = 0; i < x.length; i++) if (i < c) a = Math.max(a, Math.abs(x[i])); else b = Math.max(b, Math.abs(x[i]));
    assert.ok(a < .7 * b, k + ' take ' + v + ': its first 4 ms reach ' + a.toFixed(2) + ' of ' + b.toFixed(2));
  }
});

console.log(n + ' passed');

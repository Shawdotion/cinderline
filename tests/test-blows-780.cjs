/* Blows 7.80: a frame's blow and a man's, each through the battle's own melee. Shape and direction only.
   - the punch an S7 throws (body.js's planner, through the contact engine) is its actuators': faster than a man's, with
     its arm held, and the melee's judge (meleeDerive) reads the same rules
   - an S7's punch to a man's jaw turns his head past the knock-out's middle; a man's does not
   - a rifleman's mean punch, square on, to a standing man's jaw or crown leaves his hand whole; the same punch on an S7's
     plate comes back past what it holds (a faster punch, or a big man's, can break it on a man too)
   - an S7's plate holds a man's punch (the frame keeps a few joules of it, nothing reaches its frame), a jab finds its
     lens and puts it out, a blade skates off its plate, and a struck frame does not scream
   - a frame is struck on what it has: the lens on the side struck, nothing on a head it has lost, and its own punch is
     no blow on it
   node tests/test-blows-780.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, P = S.prototype, C = S.meleeModel.contact, KO = S.meleeModel.knockout;
let n = 0; const test = (name, fn) => { fn(); console.log('PASS ' + name); n++; };
function lab() {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', mode: 'sandbox', mapSize: 180, squads: 0,
    armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', drones: 0, factions: ['coalition', 'machines'], trees: 'none' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false);
  for (let k = 0; k < 2; k++) { s.sandboxApply({ kind: 'RIFLE', x: 150 + k * 2, y: 150, team: 0, rotation: 0, behavior: 'hold' }); s.sandboxApply({ kind: 'RIFLE', x: 155 + k * 2, y: 150, team: 1, rotation: 0, behavior: 'hold' }); }
  return s;
}
function make(s, who, x) {
  const team = who === 'man' ? 0 : 1; s.sandboxApply({ kind: 'RIFLE', x, y: 60, team, rotation: 0, behavior: 'hold' });
  const u = s.units.filter(q => q.team === team).at(-1);
  if (/^S\d/.test(who)) { u.series = +who.slice(1); u.form = 'frame'; u.mb = null; s.mechBody(u); u.physique = undefined; u._mdc = null; }
  Object.assign(u, { y: 60, path: [], posture: 'stand', angle: 0, facing: 0, roe: 'hold' }); return u;
}
/* one bare-fist punch from a to v's part, as the contact engine resolves it (its struck mass, the fist's line) */
function punch(s, a, v, part) {
  const cover = v.mech ? (part === 'eye' ? 'bare' : 'plate') : 'bare';
  const d = s.meleeDerive(a, null, 'punch'), mt = s.meleeStruckMass(v, part, false), mu = d.me * mt / (d.me + mt);
  const res = s.meleeWound(null, 'thrust', { E: .5 * mu * d.v * d.v, v: d.v, mu, cosT: 1 }, part, cover, { target: v, by: a, side: 'r', hands: 1 });
  res.dir = [1, 0, 0];
  return res;
}
/* the punch the engine throws: a set to on b, the plan body.js makes for it (P.mcStrike) */
function thrown(who) {
  const s = lab(), u = make(s, who, 60), w = make(s, 'man', 60.8); let plan = null;
  const base = P.mcStrike;
  P.mcStrike = function (a) { const p = base.apply(this, arguments); if (p && a === u && !plan) plan = p; return p; };
  try {
    u._mfLost = { key: 'riflebutt' };   // his rifle is down: bare hands
    s.meleeEngage(u, w, 'engage');
    for (let i = 0; i < 45 && !plan; i++) { s.step(1 / 30); u.x = 60; u.y = 60; }
  } finally { P.mcStrike = base; }
  assert.ok(plan, who + ' threw nothing');
  return { plan, der: s.meleeDerive(u, null, 'punch') };
}

test('the punch an S7 throws is its actuators\': faster than a man\'s, its arm held, and judged by the same rules', () => {
  const m = thrown('man'), f = thrown('S7');
  assert.ok(f.plan.v > 1.3 * m.plan.v, 'S7 threw at ' + f.plan.v.toFixed(2) + ' m/s, a man at ' + m.plan.v.toFixed(2));
  assert.ok(f.plan.me > 2 * m.plan.me, 'S7 brought ' + f.plan.me.toFixed(2) + ' kg of arm, a man ' + m.plan.me.toFixed(2));
  for (const x of [m, f]) assert.ok(Math.abs(x.plan.v / x.der.v - 1) < .25, 'thrown ' + x.plan.v.toFixed(2) + ' judged ' + x.der.v.toFixed(2));
});

test('an S7\'s punch to a man\'s jaw turns his head past the knock-out\'s middle; a man\'s does not', () => {
  const s = lab(), m = make(s, 'man', 60), w = make(s, 'man', 61), f = make(s, 'S7', 63);
  const a1 = s.meleeKnockout(w, punch(s, m, w, 'jaw'), 0).alpha, a2 = s.meleeKnockout(w, punch(s, f, w, 'jaw'), 0).alpha;
  assert.ok(a1 < KO.at, 'a man\'s punch turned his head at ' + Math.round(a1) + ' rad/s2');
  assert.ok(a2 > KO.at, 'an S7\'s turned it at only ' + Math.round(a2) + ' rad/s2');
});

test('a rifleman\'s mean punch, square on, to a standing man\'s jaw or crown leaves his hand whole; on an S7\'s plate it breaks it', () => {
  const s = lab(), m = make(s, 'man', 60), w = make(s, 'man', 61), f = make(s, 'S7', 63);
  const F = {};
  for (const part of ['jaw', 'brain']) {
    const h0 = (m.wounds || []).length, r = punch(s, m, w, part); s.meleeFistBack(m, r, w); F[part] = r.F;
    assert.equal((m.wounds || []).length, h0, 'he broke his hand on a ' + part + ' at ' + Math.round(r.F) + ' N');
  }
  const h0 = (m.wounds || []).length, p = punch(s, m, f, 'trunk'); s.meleeFistBack(m, p, f);
  const hand = (m.wounds || []).slice(h0);
  assert.ok(p.F > 1.15 * Math.max(F.jaw, F.brain), 'the plate put ' + Math.round(p.F) + ' N back, a jaw ' + Math.round(F.jaw) + ', a crown ' + Math.round(F.brain));
  assert.ok(hand.length === 1 && hand[0].region === 'arms', 'his hand is whole on the plate: ' + JSON.stringify(hand.map(x => x.region)));
});

test('an S7\'s plate holds a man\'s punch, a jab puts out its lens, a blade skates off, and it does not scream', () => {
  const s = lab(), m = make(s, 'man', 60), f = make(s, 'S7', 63), t0 = f.mb.trunk, e0 = f.mb.eyes.left;
  f.angle = f.facing = Math.PI;   // facing the man
  const p = punch(s, m, f, 'trunk'); s.meleeWoundMan(f, p, m.id, null);
  const keep = p.F * p.F / (2 * C.kPlate);
  assert.ok(keep > 0 && keep < .15 * p.E, 'the frame kept ' + keep.toFixed(1) + ' J of ' + p.E.toFixed(0));
  assert.equal(f.mb.trunk, t0, 'the frame lost ' + (t0 - f.mb.trunk) + ' J of its frame to a fist');
  assert.equal(p.bone, false, 'a frame broke a bone');
  const e = punch(s, m, f, 'eye'); s.meleeWoundMan(f, e, m.id, null);
  assert.equal(f.mb.eyes.left, e0 - 1, 'a jab to its lens left ' + f.mb.eyes.left + ' of ' + e0);
  assert.ok(C.coverCut.plate >= 1e9 && C.coverStab.plate >= 1e9, 'a plate does not stop a blade');
  assert.equal(s.meleeScream(f, 1, 'contact'), false, 'a struck frame screamed');
});

test('a frame is struck on what it has: the lens on the side struck, nothing on a head it has lost, and its own punch is no blow on it', () => {
  const s = lab(), f3 = make(s, 'S3', 63), w = make(s, 'man', 61), f7 = make(s, 'S7', 60);
  f3.series = 3; f3.mb = null; s.mechBody(f3); f3.angle = f3.facing = Math.PI;   // an S3 facing -x, its two lenses at +-0.4 rad
  const jab = side => s.mechStruck(f3, { part: 'eye', side, mech: 'blunt', E: 60, keep: 5, F: 5000, dir: [1, 0, 0], owner: w.id });
  jab('l'); assert.ok(f3.mb.eyes.out[0] && !f3.mb.eyes.out[1], 'a blow at its left eye took ' + JSON.stringify(f3.mb.eyes.out));
  jab('r'); assert.ok(f3.mb.eyes.out[1], 'a blow at its right eye took ' + JSON.stringify(f3.mb.eyes.out));
  const sk = f3.mb.plates.skull.integrity; f3.mb.headOff = true;
  assert.equal(jab('l'), null, 'a blow landed on a head it has lost');
  assert.equal(f3.mb.plates.skull.integrity, sk, 'the lost head\'s plate was struck');
  assert.ok(!s.mcBoxesOf(f3, false).some(b => b.region === 'brain'), 'the melee still finds its head');
  const M0 = Object.assign({}, s.mechStats().melee), H0 = (s.mechStats().melee.hand || { blows: 0 }).blows, lh = f7.lastHit;
  const r = punch(s, f7, w, 'jaw'); s.meleeFistBack(f7, r, w, { side: 'R' });
  assert.equal(s.mechStats().melee.blows, M0.blows, 'its own punch was counted as a blow on it');
  assert.equal(s.mechStats().melee.hand.blows, H0 + 1, 'its hand did not meet its own blow');
  assert.equal(f7.lastHit, lh, 'its own punch was drawn as a hit on it');
});

console.log(n + ' passed');

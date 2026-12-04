/* In the seat 7.111: a helicopter's crew are the battle's soldiers, in their seats. Shape and direction:
   - every seat's man is a soldier seated in the aircraft, going where it goes, and his side's commander does not count
     its aircrew among the men he has lost
   - a round through the windscreen wounds the man it reaches where it reaches him, by the battle's own rule for a round in
     a man; the cockpit's plates stop a rifle round from the side
   - a pilot hurt in his right arm holds his hover worse
   - the man flying out, the other pilot takes the controls in his own time; nobody left, nobody flies it, and it does not
     fall out of the sky by rule
   - switched off, no soldier is made and a pilot is out by the old number
   node tests/test-seat-7111.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SEAT = S.rotorSeatModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const run = (s, t) => { for (let i = 0; i < t * 30; i++) s.step(1 / 30); };

/* open ground with nobody fighting on it, an H-60 held in a hover 10 m up */
function hover() {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
  const s = new S(3); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  /* (after the battle's first step, which seats its vehicles' crews) */
  s.step(1 / 30);
  const was = s.commanderStrength(0).strength;
  const at = s.rotorSpot({ x: 120, y: 120 }, CinderRotors.TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'SEAT 1' });
  s.rotorHover(h, at, 10, { heading: 0 });
  run(s, 16);
  return { s, h, was };
}
/* a round into the cockpit at seat i: dz over its eye, dy to its side, from ahead (through the windscreen) or the side */
function shoot(s, h, i, dz, dy, E, side) {
  const st = h.crew[i].seat, gz = s.rotorBase(h), c = Math.cos(h.angle), sn = Math.sin(h.angle), lx = st[0], ly = st[1] + dy;
  const v = side ? [-sn * 800, c * 800, 0] : [-c * 800, -sn * 800, -20];
  return s.rotorStrike(h, 'cockpit', { x: h.x + lx * c - ly * sn, y: h.y + lx * sn + ly * c, z: gz + st[2] + dz, energy: E, kind: 'bullet', owner: null, vx: v[0], vy: v[1], vz: v[2] });
}
const soldier = (s, h, i) => s.unitById(h.crew[i].unit);
const wander = (s, h, t) => { const P = []; for (let k = 0; k < t * 30; k++) { s.step(1 / 30); P.push([h.x, h.y]); } const mx = P.reduce((a, q) => a + q[0], 0) / P.length, my = P.reduce((a, q) => a + q[1], 0) / P.length; return Math.sqrt(P.reduce((a, q) => a + (q[0] - mx) ** 2 + (q[1] - my) ** 2, 0) / P.length); };

test('every seat\'s man is a soldier seated in the aircraft, going where it goes, not a man his commander has lost', () => {
  const { s, h, was } = hover();
  const men = h.crew.map((c, i) => soldier(s, h, i));
  assert(men.length === 4 && men.every(Boolean), 'four soldiers for an H-60\'s four seats');
  assert(men.every((u) => u.rotorSeated === h.id && !u.alive && !u.dead && u.editorRemoved), 'seated, off the field');
  assert(men.every((u) => Math.hypot(u.x - h.x, u.y - h.y) < 1e-6), 'where it is');
  /* (its crew's squad's establishment had been counted with none of its men: the commander read them as lost) */
  assert.equal(s.commanderStrength(0).strength, was, 'his side\'s strength as its commander reads it, the same with its aircrew seated');
});

test('a round through the windscreen wounds the man it reaches where it reaches him; the plates stop a rifle round from the side', () => {
  const { s, h } = hover(), f = h.flyingSeat, u = soldier(s, h, f), w0 = (u.wounds || []).length;
  shoot(s, h, f, -.4, .32, 1800, false);
  const w = (u.wounds || []).slice(w0);
  assert(w.length && w.every((x) => x.region === 'arms'), 'a round a hand\'s breadth to his side at his chest\'s height is in his arm: ' + JSON.stringify(w.map((x) => x.region)));
  const v = soldier(s, h, 1 - f), v0 = (v.wounds || []).length;
  shoot(s, h, 1 - f, -.4, 0, 1800, true);
  assert.equal((v.wounds || []).length, v0, 'a rifle round from the side stops on the plates');
  shoot(s, h, 1 - f, .1, 0, 1800, false);
  const hit = (v.wounds || []).slice(v0);
  assert(hit.length && hit[0].region === 'brain', 'one at his eye\'s height is in his head: ' + JSON.stringify(hit.map((x) => x.region)));
});

test('a pilot hurt in his right arm holds his hover worse', () => {
  const { s, h } = hover(), f = h.flyingSeat;
  const before = wander(s, h, 8);
  shoot(s, h, f, -.4, .32, 1800, false);
  const after = wander(s, h, 8);
  console.log('  a held hover wanders ' + before.toFixed(2) + ' m, and with his right arm hit ' + after.toFixed(2) + ' m');
  assert(h.hurtHands && h.hurtHands.shake > 1.5 && h.hurtHands.gain < .8, 'his cyclic hand shakes more and corrects less');
  assert(after > 2 * before, 'his hover wanders more than twice as far');
});

test('the man flying out, the other takes the controls in his own time; nobody left, nobody flies it, and it does not fall by rule', () => {
  const { s, h } = hover(), f = h.flyingSeat;
  shoot(s, h, f, .1, 0, 1800, false);
  assert(h.crew[f].out && h.handsOff, 'the man flying is out, and nobody has the controls');
  const t0 = s.time;
  let took = null;
  for (let i = 0; i < 6 * 30 && took == null; i++) { s.step(1 / 30); if (!h.handsOff) took = s.time - t0; }
  assert(took != null && took >= .9 && took <= 3.1 && h.flyingSeat === 1 - f, 'the other pilot has them after ' + (took == null ? 'never' : took.toFixed(1) + ' s'));
  shoot(s, h, 1 - f, .1, 0, 1800, false);
  assert(h.crew[1 - f].out && h.handsOff && h.takeoverAt == null, 'nobody left to take them');
  /* (the old rule had its door gunner fly it on as well as ever, and with him out too put it out of the sky: now its rotor
     goes on lifting with the collective where the last hand left it, and where it goes is its own) */
  const m = CinderFlight.massOf(CinderFlight.ROTOR.h60, h) * 9.81;
  run(s, 2);
  assert(h.state !== 'FALLING' && h.state !== 'DOWN', 'not fallen by rule: ' + h.state);
  assert(h.fm.T > .5 * m, 'its rotor still lifting, flown by nobody: ' + (h.fm.T / m).toFixed(2) + ' of its weight');
});

test('switched off, no soldier is made and a pilot is out by the old number', () => {
  const was = SEAT.on; SEAT.on = false;
  try {
    const { s, h } = hover();
    assert(h.crew.every((c) => c.unit == null), 'no soldiers');
    shoot(s, h, 1, -.4, 0, 1800, false);
    assert(h.crew[1].hurt > 0, 'the old number');
  } finally { SEAT.on = was; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

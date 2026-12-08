/* What he expects 7.314: shape and direction.
   - the time a word gives him, at any distance: told of a rifleman 20 m off he is quick or worse, 300 m off he has
     minutes, 3 km off all the time he wants, and nearer is always more pressing
   - how old is too old: a minute-old word of a rifleman 20 m off still points his eyes at the place, a little less
     pressing; once the circle the enemy could be in has grown round him it no longer keys him up
   - what it changes: the high ready for a word 20 m off, the low ready at 100 m, the patrol carry at 1 km; an idle man's
     eyes and body go to the place; a brief gives a belief from the start, kilometres off
   - switched off, nothing is gathered and nothing changes
   node tests/test-expect-7314.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, EX = S.expectModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 800, biome: 'arid', seed: 1, factions: ['federation', 'coalition'] };
const sim = new S(1);
for (let i = 0; i < 20; i++) sim.step(.1);
const men = sim.units.filter((m) => m.alive && !m.vehicle && !m.mounted && !m.zombie && /^(RIFLE|MARKSMAN|SCOUT)$/.test(m.weapon));
/* a man with his hands free: the company commander is on his radio giving the brief (Side picture 7.316), and a man
   with the handset at his ear carries his rifle as the act lets him, not as what he expects would have him */
const u = men.find((m) => m.team === 0 && !m.hands), mate = men.find((m) => m.team === 0 && m !== u);
for (const m of sim.units) if (m !== u && m !== mate && m.alive) { m.alive = false; m.editorRemoved = true; }
sim.vehicles = [];
if (sim.plans) for (const k in sim.plans) if (sim.plans[k]) sim.plans[k].contact = null;
/* He stands in the open; a mate called a rifleman R m east of him, age s ago, to 5 m. */
function told(R, age = 0, bearing = 0) {
  u.x = 300; u.y = 300; u.posture = 'stand'; u.seen = []; u.memory = null; u.suppression = 0; u.expect = null; u.mind = null;
  u.facing = u.head = 0; u.path = [];
  u.mk = u.mk || {}; u.mk.told = { x: u.x + R * Math.cos(bearing), y: u.y + R * Math.sin(bearing), err: 5, t: sim.time - age, by: mate.id, what: 'CONTACT', kind: 'man' };
  const E = sim.expectNow(u);
  return { E, m: sim.mindRead(u), carry: S.carryOf(sim, u, sim.time) };
}

test('the time a word gives him: 20 m quick or worse, 300 m minutes, 3 km all the time he wants', () => {
  assert.ok(EX && EX.on === true, 'the model on');
  const a = told(20), b = told(300), c = told(3000);
  assert.ok(/^(quick|hasty|frantic)$/.test(a.m.word), 'at 20 m: ' + a.E.T.toFixed(1) + ' s (' + a.m.word + ')');
  assert.ok(b.E.T > 60, 'at 300 m: ' + b.E.T.toFixed(0) + ' s');
  assert.ok(c.m.word === 'unhurried' && c.E.T > 3600, 'at 3 km: ' + c.E.T.toFixed(0) + ' s (' + c.m.word + ')');
  assert.ok(a.E.T < b.E.T && b.E.T < c.E.T, 'nearer is more pressing');
  assert.match(a.E.why, /one a mate called, 20 m east/);
});

test('how old is too old: a minute on, still pointing at the place; grown round him, it no longer keys him up', () => {
  const fresh = told(20), minute = told(20, 60);
  assert.ok(minute.E.T > fresh.E.T, 'a minute-old word is a little less pressing: ' + fresh.E.T.toFixed(1) + ' to ' + minute.E.T.toFixed(1) + ' s');
  assert.ok(minute.E.look && Math.hypot(minute.E.look.x - 320, minute.E.look.y - 300) < 1, 'his eyes still go to the place');
  const old = told(20, 900);
  assert.ok(old.E.T > 600 && old.m.word === 'unhurried', 'a quarter of an hour on: ' + old.E.T.toFixed(0) + ' s (' + old.m.word + ')');
});

test('what it changes: his carry by how soon, an idle man\'s eyes and body, a brief kilometres off', () => {
  assert.equal(told(20).carry, 'high', 'a word 20 m off: the high ready');
  assert.equal(told(100).carry, 'low', 'at 100 m: the low ready');
  assert.equal(told(1000).carry, 'patrol', 'at 1 km: the patrol carry');
  told(200, 11, Math.PI / 4);   // past the 10 s mates-word gives the told point itself
  sim.attend(u);
  assert.equal(u._lookKind, 'expect', 'his eyes go to it (' + u._lookKind + ')');
  assert.ok(Math.abs(u._bodyLook - Math.PI / 4) < .05, 'and his body turns to it');
  const brief = sim.briefedEnemy;
  sim.briefedEnemy = () => [{ x: 2300, y: 300 }];
  try { u.mk.told = null; u.expect = null; const E = sim.expectNow(u); assert.match(E.why, /the enemy he was briefed on, 2000 m east$/); }
  finally { sim.briefedEnemy = brief; }
});

test('switched off, nothing is gathered and nothing changes', () => {
  EX.on = false;
  try {
    const a = told(20);
    assert.equal(a.E, null, 'nothing gathered');
    assert.equal(a.carry, 'patrol', 'his carry as it was');
    assert.equal(a.m.word, 'unhurried', 'his frame of mind as 7.313 read it');
    sim.attend(u); assert.notEqual(u._lookKind, 'expect', 'his eyes as they were');
  } finally { EX.on = true; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

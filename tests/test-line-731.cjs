/* The line 7.31: shape-and-direction checks. node tests/test-line-731.cjs
   A sentence is read into its parts and said back the same; what the battle cannot make yet is refused with the reason;
   a line makes the battle's own men where its plan said, graded by their own talent, in the kit asked for; a sneaking
   party goes unseen; the same line on the same seed makes the same battle; the infected from an edge come in by their
   speeds, the fast ones first, and walk on in. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, L = CinderSpawnLine, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function battle(seed) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 180 };
  const s = new S(seed); s.setAutoplay(true);
  while (s.time < 1) s.step(dt);
  return s;
}
const keep = o => JSON.stringify(Object.fromEntries(Object.entries(o).filter(([k]) => !['chips', 'unit'].includes(k)).sort()));

test('a sentence is read into its parts, said back, and read the same again', () => {
  const ctx = { places: [{ names: ['the church', 'church'], name: 'the church', x: 60, y: 40 }] };
  for (const s of ['100 walkers from the north toward the church', 'a section of recruits with 2 mgs and a medic holding the church',
    '2 tanks for B from the east attacking the church', 'an officer with his car here', '8 soldiers side=1 at=60,60 doing=sneak to=120,80']) {
    const a = L.read(s, ctx), b = L.read(L.say(a.spec), ctx);
    assert.equal(keep(b.spec), keep(a.spec), s);
    assert.deepEqual(b.unread, []);
  }
  const r = L.read('a section of elite soldiers sneaking to here');
  assert.equal(r.spec.n, 8); assert.equal(r.spec.grade, 'elite'); assert.equal(r.spec.doing, 'sneak'); assert.ok(r.spec.to.here);
  assert.deepEqual(L.read('blorp the frobnicator').unread, ['blorp', 'frobnicator']);
});

const s = battle(31);
test('what the battle cannot make yet is refused, with the reason', () => {
  L.dev.on = false;
  assert.match(s.spawnLine('a spitfire against the walkers', { here: { x: 90, y: 60 } }).error, /seam/);
  assert.match(s.spawnLine('8 soldiers here against everyone', { here: { x: 90, y: 60 } }).error, /fights everyone/);
  assert.match(s.spawnLine('8 soldiers here marksmanship=.9', { here: { x: 90, y: 60 } }).error, /developer switch/);
  L.dev.on = true;
  assert.match(s.spawnLine('8 soldiers here aimbot=1', { here: { x: 90, y: 60 } }).error, /no aimbot/);
  L.dev.on = false;
});

test('a line makes the battle\'s own men where its plan said, graded and kitted as asked', () => {
  const here = { x: 90, y: 60 };
  const plan = s.spawnLinePlan('8 elite soldiers of random outfit', { here });
  const e = s.spawnLine('8 elite soldiers of random outfit', { here });
  assert.ok(e.ok);
  assert.deepEqual(e.made.map(id => { const u = s.entity(id); return [u.x, u.y]; }), plan.spots.map(p => [p.x, p.y]));
  const r = s.spawnLine('8 recruit soldiers', { here: { x: 90, y: 100 } });
  const mean = ids => ids.reduce((a, id) => a + s.entity(id).person.training, 0) / ids.length;
  assert.ok(mean(e.made) > mean(r.made) + 0.2, 'elite ' + mean(e.made).toFixed(2) + ' recruit ' + mean(r.made).toFixed(2));
  assert.ok(new Set(e.made.map(id => s.entity(id).faction)).size >= 2);
  assert.ok(e.made.every(id => s.entity(id).squad === e.sections[0] && !s.entity(id).zombie));
});

test('a sneaking party is covert, holds its fire and is ordered to move unseen', () => {
  const r = s.spawnLine('8 soldiers sneaking to the enemy', { here: { x: 40, y: 90 } });
  assert.ok(r.ok);
  for (const id of r.made) { const u = s.entity(id); assert.equal(u.covert, true); assert.equal(u.roeOrder, 'hold'); }
  /* The order as given: it goes over the section's net (radio, or a runner where there is no link) as the player's do. */
  const task = s.companyNode(0).issued[r.sections[0]];
  assert.equal(task.type, 'MOVE'); assert.equal(task.quiet, true); assert.equal(task.by, 'player');
});

test('the same line on the same seed makes the same battle', () => {
  const one = () => { const t = battle(77); const r = t.spawnLine('8 soldiers of random outfit sneaking to the enemy', { here: { x: 60, y: 80 } }); return r.made.map(id => { const u = t.entity(id); return u.squad + u.x + ',' + u.y + u.faction; }).join(' '); };
  assert.equal(one(), one());
});

test('the infected from an edge come in by their speeds, runners first, and walk on in', () => {
  const t = battle(9);
  assert.ok(t.spawnLine('40 walkers from the north edge', {}).ok);
  assert.ok(t.spawnLine('20 runners from the north edge', {}).ok);
  const on = k => [...t.infectedAll()].filter(z => z.alive && z.zombie === k).length;
  const t0 = t.time;
  while (t.time < t0 + 5) t.step(dt);
  assert.ok(on('runner') / 20 > on('walker') / 40, 'runners ' + on('runner') + '/20, walkers ' + on('walker') + '/40 at 5 s');
  while (t.time < t0 + 20) t.step(dt);
  const deep = Math.max(...[...t.infectedAll()].filter(z => z.alive && z.zombie).map(z => z.y));
  assert.ok(deep > 30, 'the front is ' + deep.toFixed(0) + ' m in');
});

console.log(n + ' passed');

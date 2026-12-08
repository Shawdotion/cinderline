/* Frame of mind 7.313: shape and direction.
   - the time a man feels he has: an armed man firing at him from 6 m leaves him under a second; a quiet one 400 m off,
     all the time he wants; the same man firing at 6 m with the shooter's heart at 175 feels three times as pressing
   - the press: a steady marksman 300 m from a man holds for the settle, and the share of his rounds on the man rises;
     at 8 m it lands on him whatever he does, and he presses at once
   - a man nobody has found yet does not open fire on a chance he does not rate; once a mate beside him has fired, he does
   - switched off, nothing is held
   node tests/test-mind-7313.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, MIND = S.mindModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 800, biome: 'arid', seed: 1, factions: ['federation', 'coalition'] };
const sim = new S(1);
for (let i = 0; i < 20; i++) sim.step(.1);
const men = sim.units.filter((m) => m.alive && !m.vehicle && !m.mounted && !m.zombie && /^(RIFLE|MARKSMAN|SCOUT)$/.test(m.weapon));
const u = men.find((m) => m.team === 0), v = men.find((m) => m.team === 1), mate = men.find((m) => m.team === 0 && m !== u);
for (const m of sim.units) if (m !== u && m !== v && m !== mate && m.alive) { m.alive = false; m.editorRemoved = true; }
sim.vehicles = [];
const p = sim.ensurePerson(u);
/* Two men on open ground, R m apart, the other facing him; mate out of the way unless asked for. */
function place(R, { firing = false, post = 'prone', tpost = 'stand', bpm = 80 } = {}) {
  u.x = 300; u.y = 300; v.x = 300 + R; v.y = 300; mate.x = 100; mate.y = 100; mate.shotAt = null;
  u.posture = post; v.posture = tpost; u.path = []; v.path = []; u.suppression = 0; u.shotAt = null; u.shotAtAt = null;
  u.facing = u.head = 0; v.facing = v.head = Math.PI; u._swing = 0; u._yawV = 0;
  v.shotAt = firing ? sim.time : null; u.seen = [v.id]; u.memory = null; u.bpm = bpm; u.bpmWork = 0;
  u.aimReady = sim.time; u._press = null; u.mind = null;
}
function marksman() {
  u.weapon = 'MARKSMAN'; u.role = 'MARKSMAN'; u.weaponId = null; sim.ensureWeapon(u);
  p.skills.marksmanship = .8; p.skills.discipline = .8;
}

test('the time he feels he has: a man firing at 6 m against a quiet one at 400 m', () => {
  assert.ok(MIND && MIND.on, 'the model on');
  place(6, { firing: true }); const near = sim.mindRead(u);
  place(400); const far = sim.mindRead(u);
  assert.ok(near.T < 1, 'at 6 m, firing: ' + near.T.toFixed(2) + ' s (' + near.word + ')');
  assert.ok(far.T > 8 && far.word === 'unhurried', 'at 400 m, quiet: ' + far.T.toFixed(1) + ' s (' + far.word + ')');
  place(6, { firing: true, bpm: 175 }); const racing = sim.mindRead(u);
  assert.ok(Math.abs(racing.felt / near.felt - 3) < .05, 'his heart at 175 makes it ' + (racing.felt / near.felt).toFixed(2) + ' times as pressing');
});

test('the press: held for the settle at 300 m, the share on the man rising; pressed at once at 8 m', () => {
  marksman();
  place(300); const far = sim.pressPlan(u, v, 300);
  assert.ok(far.hold > .3, 'held ' + far.hold.toFixed(2) + ' s');
  assert.ok(far.p1 > far.p0 + .05, 'share on him ' + far.p0.toFixed(2) + ' to ' + far.p1.toFixed(2));
  place(8, { post: 'stand' }); const near = sim.pressPlan(u, v, 8);
  assert.equal(near.hold, 0, 'nothing to wait for at 8 m (share ' + near.p0.toFixed(2) + ')');
});

test('a man nobody has found waits for a shot he rates; once a mate beside him fires, he does not', () => {
  u.weapon = 'RIFLE'; u.role = 'RIFLE'; u.weaponId = null; sim.ensureWeapon(u);
  p.skills.marksmanship = .25; p.skills.discipline = .9;
  place(450, { tpost: 'prone' }); const hidden = sim.pressPlan(u, v, 450);
  assert.ok(hidden.wait, 'waits: wants ' + hidden.want.toFixed(2) + ', has ' + hidden.pBest.toFixed(3));
  place(450, { tpost: 'prone' }); mate.x = u.x + 6; mate.y = u.y; mate.shotAt = sim.time;
  const found = sim.pressPlan(u, v, 450);
  assert.ok(!found.wait, 'his mate has given the place away: he fires');
});

test('switched off, nothing is held', () => {
  marksman(); place(300);
  MIND.on = false;
  try { assert.equal(sim.pressHold(u, v, sim.ensureWeapon(u), 300), false); } finally { MIND.on = true; }
  place(300); assert.equal(sim.pressHold(u, v, sim.ensureWeapon(u), 300), true, 'and on, he holds');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

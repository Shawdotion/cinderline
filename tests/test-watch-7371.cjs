/* Watch on wheels. Use the same script order and battle step as the page. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const GAME = process.env.TREE || path.join(__dirname, '..', 'game');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.resolve(GAME, f));
}
const S = CinderSim.Simulation, D = S.airDefence;
function lab() {
  S.settings = { mode: 'sandbox', mapSize: 240, environment: 'barren', squads: 2, weather: 'CLEAR', season: 'summer' };
  return new S(23);
}
function advance(s, n) { for (let i = 0; i < n; i++) s.step(s.stepSeconds); }
function test(name, f) { f(); console.log('PASS', name); }

test('both hulls, both sides, no overlap, one saved action per party', () => {
  const s = lab();
  for (const team of [0, 1]) for (const kind of ['bell', 'rook']) {
    const a = { kind, team, x: team ? 180 : 60, y: kind === 'bell' ? 45 : 130, rotation: 90, behavior: 'hold' };
    assert.equal(s.sandboxApply(a), null);
    const n = s.units.length;
    assert.ok(s.sandboxApply(a));
    assert.equal(s.units.length, n);
    const v = s.vehicles.at(-1), p = v.airSection;
    assert.equal(v.team, team);
    assert.equal(p.crew.length, 3);
    assert.deepEqual(p.members.map(id => s.units[id].weapon), D.parties[kind].roles);
    assert.equal(new Set([...p.members, ...p.crew]).size, v.crew.length);
    assert.equal(D.roll(s, v).aboard, p.members.length);
  }
  const plan = JSON.parse(JSON.stringify(s.sandboxBlueprint()));
  assert.equal(plan.actions.length, 4);
  const replay = S.fromSandboxBlueprint(plan);
  assert.deepEqual(D.record(s), D.record(replay));
  assert.deepEqual(s.vehicles.map(v => v.airSection), replay.vehicles.map(v => v.airSection));
});

test('the same passenger gets back out with his remaining stores', () => {
  const s = lab();
  assert.equal(s.sandboxApply({ kind: 'bell', x: 100, y: 100, team: 0, behavior: 'hold' }), null);
  const v = s.vehicles[0], u = s.units[v.airSection.members[0]], kit = u.aa;
  advance(s, 15);
  assert.ok(D.roll(s, v).moving > 0);
  advance(s, 440);
  assert.equal(D.roll(s, v).onFoot, 4);
  kit.tubes = 1;
  assert.ok(s.takeSeat(v, u, 0));
  advance(s, 5);
  assert.equal(D.roll(s, v).aboard, 1);
  assert.notEqual(kit.state, 'OUT');
  s.dismountOccupants(v);
  advance(s, 450);
  assert.equal(D.roll(s, v).onFoot, 4);
  assert.equal(u.aa, kit);
  assert.equal(kit.tubes, 1);
  assert.deepEqual(s.heat.gunners, [u.id]);
  v.hp = 0;
  assert.equal(D.roll(s, v).lost, true);
  assert.equal(D.roll(s, v).onFoot, 4);
  u.incapacitated = true;
  assert.equal(D.roll(s, v).unavailable, 1);
  assert.equal(D.roll(s, v).left, 0);
});

test('undo before, during and after exit never brings back a passenger', () => {
  const s = lab();
  for (const n of [0, 10, 440]) {
    const result = s.adminSpawn({ kind: 'bell', team: 1, x: 110, y: 110 });
    assert.ok(result.ok, result.error);
    advance(s, n);
    assert.ok(s.adminUndo().ok);
    advance(s, 12);
    assert.equal(D.record(s).sections.length, 0);
    assert.ok(s.units.every(u => !u.alive && !u.board && !u.mounted && u.editorRemoved));
    assert.deepEqual(s.heat.gunners, []);
  }
});

test('observer counts do not turn flares or completed flights into losses', () => {
  const s = lab(), h = s.heatOn();
  h.nextDecoy = 19; h.nextMissile = 52;
  h.missiles = [{ id: 51 }, { id: 50, end: 'ended' }];
  h.done = [{ id: 50, endAt: 30, end: 'ended' }];
  const a = D.record(s);
  assert.deepEqual([a.launched, a.flying, a.ended, a.flares, a.out], [51, 1, 50, 18, 0]);
  assert.deepEqual(D.record(s), a);
  assert.equal(h.missiles.length, 2);
});

test('the drop runs in the ordinary battle, with no hand edits', () => {
  S.settings = D.dropSettings();
  const s = new S(23);
  assert.equal(s.mode, 'skirmish');
  assert.ok(!s.adminUsed && !s.airRace);
  assert.ok(s.airborne.aircraft.length > 0);
  assert.equal(s.airborne.available, 0);
  assert.deepEqual(D.record(s).sections.map(b => [b.team, b.kind, b.aboard]), [[1, 'bell', 4], [1, 'rook', 2]]);
  s.setAutoplay(true);
  while (s.time < 60) s.step(1 / 30);
  const book = D.record(s);
  assert.equal(book.launched, book.ended + book.flying);
  assert.equal(book.sections[0].launches, book.launched);
  assert.ok(book.launched > 0, 'the existing battle recorded a flight');
});

test('the low course is unchanged unless Watch is selected', () => {
  const spec = { course: 'low', field: 'rotors' };
  S.settings = S.airRaceSettings(spec);
  const base = new S(23);
  assert.equal(D.record(base).sections.length, 0);
  S.settings = S.airRaceSettings({ ...spec, threat: 'watch' });
  const s = new S(23), R = s.airRace;
  assert.deepEqual(R.course.gates, base.airRace.course.gates);
  assert.deepEqual(R.racers.map(r => r.name), base.airRace.racers.map(r => r.name));
  assert.deepEqual(R.course.posts.map(p => p.kind), ['bell', 'rook', 'bell']);
  assert.deepEqual(D.record(s).sections.map(b => b.aboard), [4, 2, 4]);
  advance(s, 180);
  const midway = D.record(s).sections;
  assert.ok(midway.some(b => b.moving > 0) && midway.some(b => b.onFoot > 0));
  advance(s, 420);
  const deployed = D.record(s).sections;
  assert.deepEqual(deployed.map(b => b.aboard + b.moving), [0, 0, 0]);
  assert.deepEqual(deployed.map(b => b.onFoot + b.unavailable), [4, 2, 4]);
  assert.ok(deployed.every(b => b.onFoot > 0));
});

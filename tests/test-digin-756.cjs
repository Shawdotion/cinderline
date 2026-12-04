/* Dig in: a section that is quiet works its engineer's wall with him, and the player's own wall; filling goes at the hand
   rate the sources give. node tests/test-digin-756.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, SB = S.sandbagModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* a section told to defend where it stands, the enemy withdrawn (aftermath.js's way). A test bed: with no enemy left the
   battle would be decided and stop, so it is kept open, with no aftermath */
function quietSection(seed) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', aftermath: false };
  const s = new S(seed);
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const v of s.units) if (v.team === 1) { v.alive = false; v.withdrawnOff = true; v.editorRemoved = true; v.path = []; }
  for (const v of s.vehicles || []) if (v.team === 1) { v.departed = true; v.editorRemoved = true; v.withdrawnOff = true; v.path = []; }
  const eng = s.units.find(v => v.team === 0 && v.alive && v.weapon === 'ENGINEER');
  const key = eng.squad, men = s.units.filter(v => v.squad === key && v.alive);
  const c = { x: men.reduce((a, v) => a + v.x, 0) / men.length, y: men.reduce((a, v) => a + v.y, 0) / men.length };
  s.giveSectionTask(key, { type: 'DEFEND', at: { x: c.x, y: c.y }, id: 'test' });
  return { s, key };
}
/* E on the ground 1.6 m off, turned round until a wall can be marked there */
function markWall(s, u) {
  let m = null;
  for (let k = 0; k < 8 && !(m && m.ok); k++) {
    const a = k * Math.PI / 4, e = { x: u.x, y: u.y, z: s.heightAt(u.x, u.y) + 1.62 }, p = { x: u.x + Math.cos(a) * 1.6, y: u.y + Math.sin(a) * 1.6 };
    p.z = s.heightAt(p.x, p.y); const l = Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z);
    m = s.playerMarkWall(u, s.lookHit(e, { x: (p.x - e.x) / l, y: (p.y - e.y) / l, z: (p.z - e.z) / l }, 2.6));
  }
  return m;
}
const run = (s, sec) => { for (let i = 0; i < sec * 30; i++) { s.step(dt); if (s.result) { s.result = null; s.endReason = null; } } };

test('A bag by hand takes the sources\' 20 an hour in sand: 3 minutes', () => {
  assert.equal(SB.fill * SB.soil.sand + SB.tie, 180);
  assert.ok(SB.fill * SB.soil.loam + SB.tie > 200, 'loam slower than sand');
});

test('A quiet section comes to its engineer\'s wall once it has been settled and quiet for 45 s: not its gunner, not its commander; contact sends them back to their posts', () => {
  const { s, key } = quietSection(741);
  run(s, 40);
  assert.ok(!(s.bagWorks || []).some(W => W.team === 0 && W.party && W.party.length), 'not before it has been settled 45 s');
  run(s, 35);
  const Ws = (s.bagWorks || []).filter(W => W.team === 0 && W.party && W.party.length);
  assert.ok(Ws.length, 'a work with a party');
  const party = Ws.flatMap(W => W.party.map(id => s.unitById(id)));
  const node = s.commandNet && s.commandNet.squads[key];
  assert.ok(party.length >= 2, party.length + ' men at the work');
  assert.ok(party.every(v => v.weapon !== 'MG' && !(node && v.id === node.leader) && v.squad === key), 'not the gun, not the commander');
  /* contact: back to their posts */
  s.sectionAI[key].lastContactAt = s.time;
  run(s, 1);
  assert.ok(party.every(v => !v.workParty), 'gone back');
});

test('Men laying side by side never lay two bags in one place, nor one on a gap', () => {
  const { s } = quietSection(741);
  run(s, 600);
  for (const W of (s.bagWorks || []).filter(W => W.team === 0)) {
    const laid = W.slots.filter(q => q.laid);
    assert.equal(new Set(laid.map(q => q.t)).size, laid.length, 'one bag a place');
    for (const q of laid) if (q.c > 0) assert.ok(SB.canLay({ slots: W.slots.map(p => p === q ? { ...p, laid: false } : p) }, { ...q, laid: false }), 'every bag under it laid');
  }
  assert.ok((s.bagWorks || []).some(W => W.slots.some(q => q.laid)), 'bags laid in ten minutes');
});

test('The player\'s own wall: his section works it with him', () => {
  const { s, key } = quietSection(741);
  for (const v of s.units) if (v.squad === key && v.weapon === 'ENGINEER') { v.nextBuild = 1e9; if (v.buildSite) s.cancelBuild(v); }
  run(s, 20);
  const u = s.units.find(v => v.squad === key && v.alive && v.weapon === 'RIFLE');
  s.possess(u); s.playerStance(u, 'stand');
  const m = markWall(s, u);
  assert.ok(m.ok, m.words);
  run(s, 60);
  assert.ok(m.W.party && m.W.party.length >= 1, 'men of his section at his wall');
  assert.ok(m.W.party.every(id => s.unitById(id).squad === key));
});
test('Where a man stands to lay the next bag beside a run of laid bags is clear of them and in his reach (seed 744: an engineer stood for good with his fourth bag)', () => {
  const { s, key } = quietSection(744);
  const u = s.units.find(v => v.squad === key && v.alive && v.weapon === 'RIFLE');
  s.possess(u); s.playerStance(u, 'stand');
  const m = markWall(s, u);
  assert.ok(m.ok, m.words);
  const row = m.W.slots.filter(q => q.c === 0 && q.r === 0);
  for (const q of row.slice(0, 3)) SB.lay(s, m.W, q, s.thingAdd('sandbag', { x: q.x, y: q.y, z: q.z, yaw: q.yaw }));
  const q = row[3], b = row[1], al = Math.hypot(q.x - row[2].x, q.y - row[2].y), nx = -(q.y - row[2].y) / al, ny = (q.x - row[2].x) / al;
  /* he stands beside the bag two back, as the engineer stood; the old spot was on the straight line from the place to him */
  const man = { x: b.x + nx * 0.57, y: b.y + ny * 0.57 }, d = Math.hypot(man.x - q.x, man.y - q.y);
  const old = { x: q.x + (man.x - q.x) / d * 0.65, y: q.y + (man.y - q.y) / d * 0.65 };
  assert.ok(s.blocked(old.x, old.y, 0.25), 'the old spot is in the laid bags');
  const p = S.handleModel.standBy(s, man, q.x, q.y, 0.65, 0.8);
  assert.ok(!s.blocked(p.x, p.y, 0.25), 'clear of them');
  assert.ok(Math.hypot(p.x - q.x, p.y - q.y) <= 0.85, 'in his reach');
});
console.log(n + ' passed');

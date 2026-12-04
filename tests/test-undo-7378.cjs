/* Take it back 7.37.8: Ctrl+Z takes back the last hand edit, from the field tools or the line. Shape and direction:
   - a soldier placed, a line of four, a man taken off: three undos, newest first, and the field is as it began
   - what an undo takes off is out of the fight (not alive, off the editor's field) and its section with it
   - a noise is not kept (it has been heard), and with nothing left undo says so
   node tests/test-undo-7378.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const S = CinderSim.Simulation;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }

S.settings = { mode: 'sandbox', mapSize: 180, squads: 0, environment: 'temperate', timeOfDay: 'day', weather: 'CLEAR', fires: 'off',
  drones: 0, armour: 'none', transport: 'none', fireSupport: 'none' };
const s = new S(7); s.setAutoplay(true);
const live = () => s.units.filter(u => u.alive && !u.editorRemoved).length;
const c = { x: s.map.w / 2, y: s.map.h / 2 };

test('three edits, three undos, newest first, back to the start', () => {
  const start = live();
  assert.ok(s.adminSpawn({ kind: 'soldier', x: c.x + 3, y: c.y, team: 0 }).ok);
  const one = s.units[s.units.length - 1];
  assert.equal(live(), start + 1);
  assert.ok(s.spawnLine('4 soldiers at the centre').ok);
  const four = live() - start - 1;
  assert.ok(four >= 1, 'the line made men');
  const victim = one;
  assert.ok(s.adminSpawn({ kind: 'remove', x: victim.x, y: victim.y }).ok);
  assert.equal(live(), start + four);
  let r = s.adminUndo(); assert.ok(r.ok, r.error); assert.equal(live(), start + 1 + four, 'the man taken off is back');
  assert.ok(victim.alive && !victim.editorRemoved);
  r = s.adminUndo(); assert.ok(r.ok); assert.equal(live(), start + 1, 'the line\'s men are taken off');
  assert.ok(s.squads.some(q => q.editorRemoved), 'and their section with them');
  r = s.adminUndo(); assert.ok(r.ok); assert.equal(live(), start, 'the soldier is taken off');
  assert.ok(!one.alive && one.editorRemoved);
});

test('a noise is not kept, and with nothing left undo says so', () => {
  assert.ok(s.adminSpawn({ kind: 'gunshot', x: c.x, y: c.y }).ok);
  const r = s.adminUndo();
  assert.equal(r.error, 'Nothing to undo.');
  for (let i = 0; i < 20; i++) s.step(1 / 30);
});

console.log(n + ' passed');

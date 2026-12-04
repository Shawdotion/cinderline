/* Heave 7.40.1: a man carrying a thing between acts is drawn with his hands on it, and the drawing does not throw.
   In 7.40 handle.ts's carry pose (S.handsPoseAt with no act running) named no hand, and kit-draw.js actItem looked the hand
   up in the act's steps, which a man carrying between acts has none of: every frame of a page with a man carrying threw.
   node tests/test-heave-7401.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
require(path.join(GAME, 'ragdoll.js')); require(path.join(GAME, 'kit-draw.js'));
const S = CinderSim.Simulation, KD = CinderKitDraw, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }

test('A man carrying a crate between acts: the pose has his hands on it, and the kit drawing reads it without throwing', () => {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  for (let i = 0; i < 10; i++) s.step(dt);
  /* the man under the player's hand: since Take hold 7.43.2 a man of the battle's own carrying with no haul puts it down */
  s.possess(u);
  const t = s.thingAdd('crate', { x: u.x + 0.6, y: u.y });
  assert.ok(s.thingTake(u, t), 'taken up');
  for (let i = 0; i < 30; i++) s.step(dt);
  assert.ok(u.carry && !u.hands, 'carrying it, no act running');
  const H = S.handsPoseAt(s, u, s.time);
  assert.ok(H && H.act === 'carry' && H.hand, 'a carry pose that names its hand');
  const ai = KD.actItem(u, H);
  assert.ok(ai && ai.item && ai.item.kind === 'thing' && ai.item.id === t.id, 'the thing is the item in his hands');
  /* and a pose with no act and no hand named does not throw either */
  assert.doesNotThrow(() => KD.actItem(u, { ...H, hand: undefined }));
});
console.log(n + ' passed');

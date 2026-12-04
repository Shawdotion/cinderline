/* Tailgate: a convoy's stores come off its lorry by hand. The order is crates on its bed; at the drop the tailgate goes
   down, a man in the back passes the deep ones to the tail, men on the ground carry them to the dump, and the stores grow
   crate by crate. node tests/test-tailgate-758.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, UL = S.unloadModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* an economy battle, the enemy withdrawn; a test bed: with no enemy left the battle would be decided and stop, so it is
   kept open, with no aftermath */
function battle(seed) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', aftermath: false };
  const s = new S(seed);
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const v of s.units) if (v.team === 1) { v.alive = false; v.withdrawnOff = true; v.editorRemoved = true; v.path = []; }
  for (const v of s.vehicles || []) if (v.team === 1) { v.departed = true; v.editorRemoved = true; v.withdrawnOff = true; v.path = []; }
  return s;
}
const run = (s, sec, until) => { for (let i = 0; i < sec * 30; i++) { s.step(dt); if (s.result) { s.result = null; s.endReason = null; } if (until && until()) return true; } return false; };

test('A bought load of construction supplies comes as ten crates lashed on its lorry\'s bed, the lorry laden by them', () => {
  const s = battle(741);
  s.deliver(0, 'materials');
  const T = s.transports[s.transports.length - 1];
  run(s, 2);
  assert.ok(Array.isArray(T.load.things), 'its load is things');
  assert.equal(T.load.things.length, 10);
  assert.ok(T.load.things.every(x => x.kind === 'stores' && x.lashed && x.host === T && x.cargo.share === 5), 'crates, lashed, aboard, 5 each');
  assert.ok(T._ch && T._ch.rideKg >= 250, 'the lorry carries them');
});

test('At the drop the stores grow crate by crate as they reach the dump, not at once; all ten in, the lorry goes', () => {
  const s = battle(741);
  const sup0 = s.supplies[0];
  s.deliver(0, 'materials');
  const T = s.transports[s.transports.length - 1];
  run(s, 30, () => T.state === 'UNLOADING');
  run(s, 3);
  assert.equal(s.supplies[0], sup0, 'nothing at once');
  const seen = new Set();
  const done = run(s, 400, () => { seen.add(s.supplies[0] - sup0); return !s.transports.includes(T); });
  assert.ok(done, 'the lorry gone within 400 s');
  assert.equal(s.supplies[0] - sup0, 50, 'the whole order');
  assert.ok(seen.size >= 5, 'in steps of a crate: ' + [...seen].join(' '));
  assert.ok(T.load.things.every(x => x.cargo.done && !x.host), 'every crate off');
});

test('The tailgate goes down for the unloading (not a box things meet) and up again for the road', () => {
  const s = battle(741);
  s.deliver(0, 'materials');
  const T = s.transports[s.transports.length - 1];
  const TH = S.thingsModel;
  run(s, 30, () => T.tailDown);
  assert.ok(T.tailDown, 'down');
  run(s, 0.1);                                    // the hull's parts are made again at its next step
  const H = TH.api.hullOf(s, T, dt);
  assert.ok(!H.parts.some(p => p[7] === 'tailgate'), 'no tailgate box while it is down');
  run(s, 400, () => !s.transports.includes(T));
  assert.ok(!T.tailDown, 'up again');
});

test('A crate still lashed is not his to take; and with the model off the stores come at once as before', () => {
  const s = battle(741);
  s.deliver(0, 'materials');
  const T = s.transports[s.transports.length - 1];
  run(s, 2);
  const u = s.units.find(v => v.team === 0 && v.alive);
  const c = s.playerCanTake(u, T.load.things[0]);
  assert.ok(!c.ok && /lashed/.test(c.words), c.words);
  UL.on = false;
  try {
    const s2 = battle(741), sup0 = s2.supplies[0];
    s2.deliver(0, 'materials');
    const T2 = s2.transports[s2.transports.length - 1];
    assert.equal(T2.load, null, 'no load of things');
    run(s2, 30, () => s2.supplies[0] !== sup0);
    assert.equal(s2.supplies[0] - sup0, 50);
  } finally { UL.on = true; }
});
console.log(n + ' passed');

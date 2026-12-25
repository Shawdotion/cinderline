/* To hand 7.414: which key brings what, and which hand a button or a CTRL raises (key-slots.ts). Shape and direction:
   - each thing on one key, each key one thing; put on a key that has something, the two change places
   - no other piece takes a number before the player's table does (the ear kit had the secondary's)
   - a button and either CTRL are both hands; a hand up keeps what raised it; a tapped CTRL stays, tapped again it lowers
   - both hands come up where nothing loose lies (grips.ts)
   node tests/test-tohand-7414.cjs */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const GAME = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game')), text = (f) => fs.readFileSync(path.join(GAME, f), 'utf8');
require(path.join(GAME, 'key-slots.js'));
const K = globalThis.CinderKeySlots;
let bad = 0;
const ok = (name, f) => { try { f(); console.log('PASS', name); } catch (e) { bad++; console.log('FAIL', name, '-', e.message); } };

ok('a thing on one key, and two that meet change places', () => {
  const s = K.placed(K.DEFAULT, 'secondary', 1);
  assert.deepEqual([s[1], s[3], s[2]], ['secondary', 'hands', 'primary']);
  const t = K.placed(K.DEFAULT, 'SMOKE', 4);                 // from no key: what was there comes off
  assert.equal(t[4], 'SMOKE'); assert.ok(!Object.values(t).includes('grenade'));
  const m = K.placed(K.DEFAULT, 'ears', 9); assert.ok(m[9] === 'ears' && !m[5]);
  assert.deepEqual(K.clean({ 1: 'hands', 2: 'hands', 3: 'a sofa' }), { 1: 'hands' });
  assert.deepEqual([K.digitOf('Digit3'), K.digitOf('Numpad3'), K.digitOf('KeyE')], ['3', '3', null]);
});
ok('the secondary has a key of its own, asked before the keys lent to other pieces', () => {
  assert.equal(K.DEFAULT[3], 'secondary');
  assert.ok(!/Digit\d/.test(text('ears-ui.js')), 'the ear kit asks for no number');
  const pc = text('pov-control.js'), at = pc.indexOf('KS.digitOf(e.code)');
  assert.ok(at > 0 && at < pc.indexOf('for(const f of KEYH)'));
  const h = text('index.html'); assert.ok(h.indexOf('"key-slots.js"') > 0 && h.indexOf('"key-slots.js"') < h.indexOf('"pov-control.js"'));
});
ok('one button and either CTRL are both hands', () => {
  for (const c of ['cl', 'cr']) for (const [l, r] of [[true, false], [false, true]]) {
    const R = new K.Raise(); R.up(l, r); R.press(c, 0);
    assert.deepEqual(R.up(l, r), { L: true, R: true }, c);
  }
  const R = new K.Raise(); R.press('cr', 0); assert.deepEqual(R.up(false, false), { L: false, R: true }, 'alone, its own side');
});
ok('a hand up keeps what raised it; a tap stays until the next', () => {
  const R = new K.Raise(); R.up(true, false); R.press('cl', 0); R.up(true, false); R.release('cl', 0.1);
  assert.deepEqual(R.up(false, false), { L: false, R: true }, 'the button let go, CTRL keeps the right');
  R.press('cl', 1); R.release('cl', 1.1); assert.deepEqual(R.up(false, false), { L: false, R: false });
  R.press('cl', 2); R.up(false, false); R.release('cl', 3); assert.deepEqual(R.up(false, false), { L: false, R: false }, 'held, then let go');
});
/* The first hand up looked through a list of loose things that is not made until there is one, and the step ended there: his
   other hand never moved and the page stopped drawing. */
ok('both hands come up in a battle with nothing loose in it', () => {
  for (const [, f] of text('index.html').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
  const S = CinderSim.Simulation;
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR', environment: 'woodland',
    fires: 'off', drones: 0, factions: ['coalition', 'legion'], squadsBlue: 1, squadsRed: 1, armour: 'none', transport: 'none', fireSupport: 'none' };
  const sim = new S(7); sim.setAutoplay(false); sim.step(1 / 30);
  const u = sim.units.find((q) => q.team === 0 && q.alive && !q.vehicle), G = sim.handsOwn(u);
  sim.things = undefined;
  for (const s of ['L', 'R']) sim.handWant(u, s, { want: true, loc: [0.5, s === 'L' ? -0.1 : 0.1, -0.12] });
  for (let i = 0; i < 30; i++) { u.path = []; sim.step(1 / 30); }
  for (const X of [G.L, G.R]) assert.ok(Math.hypot(X.p[0] - X.T[0], X.p[1] - X.T[1], X.p[2] - X.T[2]) < 0.05, 'a hand short of its place');
});
if (bad) process.exit(1);

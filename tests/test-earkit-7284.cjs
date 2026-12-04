/* Ear kit 7.284: ear protection as a thing in a man's hands (ear-kit.ts). Shape and direction:
   - off and on: his cups come off round his neck and go back on, each in the time his hands take, not at once
   - down and taken up: off and set down on the ground, a pair lying there that he then takes up
   - his pack: from his neck into his pack and out again onto his ears, the pack off his back for it
   - the range: a pair laid at each firing point for a man with none of his own, taken up off the ground and worn
   - switched off: the range lays nothing and nobody's ears are covered (7.283)
   node tests/test-earkit-7284.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, EK = S.earKitModel;
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack || e)); } };
const settings = (a, b) => ({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: [a, b], mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'none' });
const battle = (a, b, seed) => { S.settings = settings(a, b); return new S(seed); };
const ears = (s, u) => S.earsOf(u, s);
/* one man held still and in the player's hands, his moves timed to the end of each act */
function rifleman() {
  const s = battle('coalition', 'militia', 3);
  const u = s.units.find((v) => v.team === 0 && !v.vehicle && v.weapon === 'RIFLE');
  u.manual = true; u.possessed = true; u.path = []; u.roe = 'hold';
  for (let i = 0; i < 10; i++) s.step(1 / 30);
  const move = (what, arg) => { const t0 = s.time, r = s.playerEars(u, what, arg); assert.ok(r.ok, what + ': ' + r.words); while (u.hands && s.time - t0 < 40) s.step(1 / 30); return s.time - t0; };
  return { s, u, move };
}
function drill(on) {
  EK.on = on;
  try {
    S.settings = settings('militia', 'baseline');
    const s = new S(4);
    s.applyDrill({ kind: 'range', practice: 'application', men: [{ name: 'A One' }, { name: 'B Two' }, { name: 'C Three' }, { name: 'D Four' }] });
    const men = s.units.filter((u) => u.team === 0 && !u.vehicle && u.alive && !u.zombie);
    let lyingMost = 0;
    for (let i = 0; i < 15 * 30; i++) { s.step(1 / 30); lyingMost = Math.max(lyingMost, (s.groundItems || []).filter((q) => q.kind === 'ears').length); }
    return { men: men.length, lyingMost, worn: men.map((u) => ears(s, u) && ears(s, u).worn) };
  } finally { EK.on = true; }
}

test('off and on: the cups come off round his neck and go back on, each in the time his hands take', () => {
  const { s, u, move } = rifleman(), e = ears(s, u);
  const k = e.worn;
  assert.ok(k, 'he starts with his own on');
  const off = move('off');
  assert.equal(e.worn, null); assert.equal(e.at[k], 'kept');
  const on = move('on');
  assert.equal(e.worn, k); assert.equal(e.at[k], 'ears');
  assert.ok(off > 1 && off < 5 && on > 1 && on < 5, 'off ' + off.toFixed(2) + ' s, on ' + on.toFixed(2) + ' s');
});

test('down and taken up: set down on the ground, a pair lying there, and taken up again', () => {
  const { s, u, move } = rifleman(), e = ears(s, u), k = e.worn;
  const spot = { x: u.x + Math.cos(u.angle) * 0.6, y: u.y + Math.sin(u.angle) * 0.6, z: s.heightAt(u.x, u.y), yaw: 0, on: 'the ground' };
  move('down', { at: spot });
  const lying = s.earItemsNear(u.x, u.y, 2);
  assert.equal(lying.length, 1); assert.equal(lying[0].ears.kind, k); assert.equal(e.at[k], undefined);
  assert.ok(Math.hypot(lying[0].x - spot.x, lying[0].y - spot.y) < 0.05, 'where he set it');
  const t = move('take', { item: lying[0] });
  assert.equal(s.earItemsNear(u.x, u.y, 2).length, 0); assert.ok(e.at[k], 'his again: ' + e.at[k]);
  assert.ok(t > 1, 'taking it up takes his hands ' + t.toFixed(2) + ' s');
});

test('his pack: from his neck into his pack and out onto his ears, slower than off and on by the pack', () => {
  const { s, u, move } = rifleman(), e = ears(s, u), k = e.worn;
  const off = move('off');
  const into = move('pack');
  assert.equal(e.at[k], 'pack');
  const out = move('on');
  assert.equal(e.worn, k);
  assert.ok(into > off * 2 && out > off * 2, 'neck ' + off.toFixed(2) + ' s, into pack ' + into.toFixed(2) + ' s, out and on ' + out.toFixed(2) + ' s');
});

test('the range lays a pair at each firing point for a man with none, and each takes his up and wears it', () => {
  const d = drill(true);
  assert.equal(d.men, 4);
  assert.equal(d.lyingMost, 4, 'one pair each');
  assert.ok(d.worn.every(Boolean), 'all wearing: ' + d.worn.join());
});

test('switched off: the range lays nothing and the men shoot open-eared (7.283)', () => {
  const d = drill(false);
  assert.equal(d.lyingMost, 0);
  assert.ok(d.worn.every((w) => !w), 'none wearing: ' + d.worn.join());
});

console.log(pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);

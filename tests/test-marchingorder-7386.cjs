/* Marching order 7.386: the order a man is in, and so what he carries (src/loads.ts; outfit.ts, kit-use.ts, cold.ts).
   Shape and direction:
   - each order its own bag: marching a bergen, patrol a daysack, light none; the bergen the deeper and the fuller, and
     what is in it what his load counts
   - fighting order: his bergen put down at his post, and his order read as fighting
   - he leans forward at his hips under it: a bergen more than a daysack, nothing on his back hardly at all
   - in the cold he is dressed at issue for the air and his work: a man sitting at his post with his warm layer on, a man
     marching under a bergen with it in his pack; in summer no one's
   - at a long quiet halt in the cold his layer goes on, half his section at a time
   - ashore he shivers for what his work does not cover: standing still, his core falls further with his layer in his pack
     than on him; marching, not at all
   - switched off, every man carries the pack he did before
   node tests/test-marchingorder-7386.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, LD = S.loadsModel;
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack || e)); } };

const BASE = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', scenario: 'none', compactLayout: '',
  mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', trees: 'none', factions: ['coalition', 'baseline'] };
/* a small battle with each side's order set (S.settings.kitOrders, as a battle's own word), laid and one step on */
function battle(orders, biome) {
  S.settings = { ...BASE, squads: 2, kitOrders: orders, biome: biome || 'summer' };
  const s = new S(11); s.onSound = () => {}; if (s.setAutoplay) s.setAutoplay(false); s.step(1 / 30);
  return s;
}
const men = (s, t) => s.units.filter((u) => u.team === t && u.alive && !u.vehicle && !u.zombie);
const rifle = (s, t) => men(s, t).find((u) => u.weapon === 'RIFLE');
const sum = (L) => L.reduce((a, i) => a + i[2], 0);
const deg = (r) => r * 180 / Math.PI;

test('each order its own bag: marching a bergen, patrol a daysack, light none; the bergen deeper and fuller', () => {
  const s = battle({ 0: 'marching', 1: 'patrol' }), m = rifle(s, 0), p = rifle(s, 1);
  assert.equal(m.kitPack, 'bergen'); assert.equal(S.loadsOrderOf(m), 'marching');
  assert.equal(p.kitPack, 'daysack'); assert.equal(S.loadsOrderOf(p), 'patrol');
  const pm = S.packOf(m), pp = S.packOf(p), bm = sum(S.packLoad(m, pm)), bp = sum(S.packLoad(p, pp));
  assert(pm.out > pp.out + .05, 'deeper: ' + pm.out.toFixed(3) + ' against ' + pp.out.toFixed(3) + ' m');
  assert(bm > bp + 8, 'his bergen holds ' + bm.toFixed(1) + ' kg, the daysack ' + bp.toFixed(1));
  /* what is in it is what his load counts, thing by thing */
  const items = S.outfitOf(m, s).items;
  for (const it of S.packLoad(m, pm)) assert(items.some((i) => (i.what || i.name) === it[0] && i.place === 'pack' && Math.abs(i.kg - it[2]) < 1e-9), 'counted: ' + it[0]);
  const l = rifle(battle({ 0: 'light' }), 0);
  assert.equal(l.kitPack, 'none'); assert.equal(S.packOf(l), null); assert.equal(S.loadsOrderOf(l), 'fighting');
});

test('fighting order: his bergen put down at his post, and his order read as fighting', () => {
  const s = battle({ 0: 'fighting' }), M = men(s, 0).filter((u) => u.kitPack === 'bergen');
  const posted = M.filter((u) => u.packOff && u.packOff.where === 'ground' && u.packOff.why === 'post');
  assert(M.length > 4 && posted.length === M.length, posted.length + ' of ' + M.length + ' bergens at their posts');
  assert(posted.every((u) => S.loadsOrderOf(u) === 'fighting'));
});

test('he leans forward at his hips under it: a bergen more than a daysack, nothing on his back hardly at all', () => {
  const s = battle({ 0: 'marching', 1: 'patrol' }), m = deg(S.packLeanOf(rifle(s, 0), s)), p = deg(S.packLeanOf(rifle(s, 1), s));
  const l = deg(S.packLeanOf(rifle(battle({ 0: 'light' }), 0), s));
  assert(m > p + 3 && p > l + 2 && Math.abs(l) < 2, 'bergen ' + m.toFixed(1) + ', daysack ' + p.toFixed(1) + ', none ' + l.toFixed(1) + ' degrees');
});

test('in the cold, dressed at issue for the air and his work: sitting at his post layer on, marching it packed; summer neither', () => {
  const s = battle({ 0: 'fighting', 1: 'marching' }, 'winter'), share = (t) => men(s, t).filter((u) => u.layerOn).length / men(s, t).length;
  assert(S.coldLandOn(s) && share(0) > .8 && share(1) < .2, 'posted ' + share(0).toFixed(2) + ', marching ' + share(1).toFixed(2) + ' wearing it');
  const w = battle({ 0: 'fighting', 1: 'marching' }, 'summer');
  assert(!S.coldLandOn(w) && w.units.every((u) => !u.layerOn), 'summer: no one');
});

test('at a long quiet halt in the cold his layer goes on, half his section at a time', () => {
  S.settings = { ...BASE, mode: 'sandbox', squads: 0, environment: 'temperate', biome: 'winter', districtStyle: 'OPEN FIELDS', power: 0, drones: 0 };
  const s = new S(7); s.onSound = () => {}; s.setAutoplay(true);
  const four = [];
  for (let i = 0; i < 4; i++) {
    const had = new Set(s.units); s.sandboxApply({ kind: 'RIFLE', x: 60 + i * 2, y: 114, team: 0, rotation: 0, behavior: 'static', stance: 'stand' });
    const u = s.units.find((v) => !had.has(v) && v.team === 0); u.roe = 'hold'; four.push(u);
  }
  for (const u of four) u.squad = four[0].squad;
  assert(four.every((u) => !u.layerOn && u.kitPack === 'daysack'), 'halted in his patrol order, layer in his pack');
  const began = new Map();
  while (s.time < 320) { s.step(1 / 30); for (const u of four) if (u.hands && u.hands.act === 'layerOn' && !began.has(u)) began.set(u, s.time); }
  const t = [...began.values()].sort((a, b) => a - b);
  assert(four.every((u) => u.layerOn) && t.length === 4, 'all four have it on: ' + four.map((u) => !!u.layerOn));
  assert(t[0] >= LD.layer.halt && t[2] - t[1] >= LD.layer.change * .8, 'two at a time, after the halt: ' + t.map((x) => x.toFixed(0)).join(', ') + ' s');
});

test('ashore he shivers for what his work does not cover: still, his core falls further layer packed; marching, not at all', () => {
  S.settings = { ...BASE, mode: 'sandbox', squads: 0, environment: 'temperate', biome: 'winter', districtStyle: 'OPEN FIELDS', power: 0, drones: 0, timeOfDay: 'night' };
  const s = new S(7); s.onSound = () => {};
  const had = new Set(s.units); s.sandboxApply({ kind: 'RIFLE', x: 60, y: 114, team: 0, rotation: 0, behavior: 'static', stance: 'stand' });
  const u = s.units.find((v) => !had.has(v) && v.team === 0);
  /* half an hour of the battle's own heat step, a second at a time, in -10 C night air: standing (204 W, Pandolf) or marching */
  const run = (kit, made) => { u.cold = undefined; s.coldOf(u); u.coreT = 37; for (let i = 0; i < 1800; i++) s.coldHeat(u, 1, 0, { a: -10, wind: .8, kit, made }); return 37 - u.coreT; };
  const packed = run(1, 204), worn = run(S.layerShare({ layerOn: true }), 204), marching = run(1, 450);
  assert(packed > worn + .1 && worn >= 0, 'fall in 30 min: packed ' + packed.toFixed(3) + ', worn ' + worn.toFixed(3) + ' C');
  assert(marching < .005, 'marching ' + marching.toFixed(4) + ' C');
});

test('switched off, every man carries the pack he did before', () => {
  LD.on = false;
  try {
    const s = battle({ 0: 'marching' }), u = rifle(s, 0), p = S.packOf(u);
    assert(p && p.bag === undefined && S.packLoad(u, p) === null && S.packLeanOf(u, s) === 0);
    assert(S.outfitOf(u, s).items.some((i) => (i.what || i.name) === 'assault pack'), 'the old assault pack');
  } finally { LD.on = true; }
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

/* Seed 7.1, materials as properties (materials.js; design/SEED-71-materials.md). Shape and direction, not golden numbers:
   every material a battle's objects carry has a row; the old tables come back out of the rows exactly; the faces that
   turn a round fall in the order of their hardness and turn more as the round slows; and with the switch on a man who
   knows what stops rounds walks past the hedge to the sandbags, where with it off, or knowing nothing, he does not. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require('../game/' + f);
}
const S = CinderSim.Simulation, CM = CinderMaterials;
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }

test('every material an object carries in a house, a landing and a town at night has its own row', () => {
  const C = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 1, factions: ['coalition', 'federation'] };
  const settings = [
    { squads: 3, mapSize: 120, mode: 'survival', scenario: 'house' },
    { ...C, environment: 'barren', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach', mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'mortars', squads: 6, landingScale: 'company', landingPrep: {} },
    { ...C, timeOfDay: 'night', environment: 'urban', mode: 'skirmish', mapSize: 240, squads: 6, armour: 'auto', transport: 'seeded', fireSupport: 'mortars' },
  ];
  const names = new Set();
  for (const set of settings) { S.settings = set; const s = new S(2); for (const o of s.objects) if (o.material) names.add(o.material); }
  for (const name of names) assert.notEqual(CM.row(name), CM.DEFAULT, name + ' has no row');
  assert(names.has('brick') && names.has('wood'), 'the maps were built: ' + [...names]);
  assert(S.materialsModel === CM.model, 'the switch is registered as S.materialsModel, the same object');
});

test('the old tables come back out of the rows: sim.js MAT in its key order, and wounds.js\'s penetration to the bit', () => {
  const OLD = { concrete: { resist: 95, color: '#999b8e' }, brick: { resist: 55, color: '#a17f68' }, wood: { resist: 14, color: '#a28e68' },
    sand: { resist: 70, color: '#99967a' }, steel: { resist: 150, color: '#667c72' }, canvas: { resist: 2, color: '#7c7a5e' },
    frame: { resist: 8, color: '#b3a487' }, veneer: { resist: 35, color: '#9a6c58' } };
  assert.equal(JSON.stringify(CM.legacyMAT()), JSON.stringify(OLD));
  assert.equal(JSON.stringify(CinderSim.MAT), JSON.stringify(OLD));
  /* wounds.js before Seed 7.1, word for word */
  const before = (o, hit) => { const solid = o.fixture === 'tree' || o.fixture === 'log' || o.fixture === 'stump'; const thickness = o.material === 'canvas' ? .004 : o.material === 'wood' && !solid ? .045 : o.material === 'steel' ? (o.vehicle ? .07 : .025) : hit.axis === 'x' ? o.w : hit.axis === 'y' ? o.d : o.h; const perMetre = { wood: 5000, brick: 26000, concrete: 40000, sand: 30000, steel: 500000, hedge: 260, canvas: 500 }; return thickness * (perMetre[o.material] || 30000); };
  const now = (o, hit) => { const m = CM.of(o); return CM.through(o, m, hit) * CM.perMetre(m); };
  for (const material of ['concrete', 'brick', 'wood', 'sand', 'steel', 'canvas', 'frame', 'veneer', 'hedge', 'stone', 'glass', 'clay'])
    for (const fixture of [undefined, 'tree', 'log', 'wall'])
      for (const vehicle of [false, true])
        for (const axis of ['x', 'y', 'z']) {
          const o = { material, fixture, vehicle, w: .37, d: 2.9, h: 1.13 };
          assert.equal(Object.is(now(o, { axis }), before(o, { axis })), true, material + ' ' + fixture + ' ' + vehicle + ' ' + axis);
        }
});

test('the faces that turn a round: harder turns steeper, a slower round skips more, sand by a fixed angle, a sheet never', () => {
  const V = (name) => CM.deflectV(CM.row(name));
  assert(V('steel') > V('stone') && V('stone') > V('concrete') && V('concrete') > V('brick') && V('brick') > V('wood') && V('wood') > 0,
    'steel ' + V('steel').toFixed(0) + ' stone ' + V('stone').toFixed(0) + ' concrete ' + V('concrete').toFixed(0) + ' brick ' + V('brick').toFixed(0) + ' wood ' + V('wood').toFixed(1));
  const at = (name, deg, v) => CM.deflects(CM.row(name), v * Math.sin(deg * Math.PI / 180), v);
  assert(at('steel', 14, 600) && !at('steel', 16, 600), 'mild steel turns a 600 m/s round below about 15 degrees');
  assert(at('brick', 10, 350) && !at('brick', 10, 900), 'a pistol round skips off brick where a rifle round bites');
  assert(at('sand', 6, 900) && at('sand', 6, 300) && !at('sand', 9, 300), 'sand turns a round below about 7 degrees at any speed');
  for (const name of ['canvas', 'frame', 'hedge', 'glass']) assert(!at(name, 1, 300), name + ' tears; it never turns a round');
  assert(CM.face({ material: 'veneer' }).name === 'brick' && CM.face({ material: 'veneer', partition: true }).name === 'veneer');
});

/* The set-piece: the threat 38 m east, a hedge just beside him, sandbags 3 m on, a brick wall 6 m the other way. */
function pick(who, on) {
  CM.model.on = on;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 3,
    scenario: 'none', compactLayout: '', mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', trees: 'none' };
  const s = new S(71);
  s.buildings = []; s.zones = []; s.relief = []; s.objects = [];
  for (const [y, material, w, h] of [[90, 'hedge', .9, 1.6], [93.2, 'sand', .6, 1.2], [83.6, 'brick', .23, 1.8]]) s.object(62, y, w, 2.4, h, material, 200).fixture = 'wall';
  s.rebuildSpatial();
  const u = s.units.find((v) => v.team === 0);
  s.cqbDress(u, who, 'seed71-mat-' + who);
  Object.assign(u, { x: 60, y: 90, path: [] });
  const c = s.findCover(u, { x: 100, y: 90 }, { x: 60, y: 90 }, { radius: 14 });
  CM.model.on = true;
  return s.objects.find((o) => o.id === c.id).material;
}
test('cover by what a man knows: off, everybody takes the hedge; on, the untrained still do and special forces do not', () => {
  assert.equal(pick('civ', false), 'hedge');
  assert.equal(pick('sf', false), 'hedge');
  assert.equal(pick('civ', true), 'hedge', 'to a man who knows nothing a hedge is a wall');
  assert.notEqual(pick('sf', true), 'hedge', 'a man who knows what stops rounds walks past it');
});

console.log(n + ' materials checks passed.');

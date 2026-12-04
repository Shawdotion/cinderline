/* Clear air 7.174: the battle keeps one record of the structures that fall, and its readers read it instead of walking
   every structure (the gore layer each picture, the trees each sixth step, the step each sixtieth, the minimap, the
   ways' ground).
   - a blast's falls are in the record at once, said by the blast; a structure lowered by nobody's blow is found by the
     sweep within sixty steps; the record's count of the down is a full count's
   - a trunk struck down is felled at the next sixth-step check, as before
   - on the 172's field, where nothing falls, the battle is the same with the record on as off, and a step reads a
     sixtieth of its structures
   - (the opening) the field is laid the same, its ground to the bit, when the relief index takes the last one's cells
     and bake (only roads, bridges or pads changed) as when every index is made from nothing; and it does take them
   Shape and direction, not golden numbers. node tests/test-clearair-7174.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, FM = S.fallsModel, dt = 1 / 30;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const run = (s, k) => { for (let i = 0; i < k; i++) s.step(dt); };
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', timeOfDay: 'day', weather: 'CLEAR' };
  const s = new S(741);
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = [];
  run(s, 3);
  return s;
}

test('the record is the battle\'s, on the engine, and on by default', () => {
  assert.equal(FM.on, true);
  for (const k of ['structureFell', 'fallsMark', 'fallsSince', 'structuresDown', 'standingVersion']) assert.equal(typeof S.prototype[k], 'function', k);
  assert(CinderEngine.describe().some((s) => s.name === 'falls.sweep'), 'the sweep is an engine system');
});

test('a blast\'s falls are in the record at once; one lowered by nobody is found within sixty steps', () => {
  const s = field(), walls = [];
  for (let i = 0; i < 20; i++) walls.push(s.object(300 + i * 1.2, 200, 1, 0.3, 2.5, 'brick', 40, 0));
  s.rebuildSpatial(); run(s, 2);
  const mark = s.fallsMark();
  s.blast({ x: 306, y: 200.6, z: (s.heightAt ? s.heightAt(306, 200.6) : 0) + .3, blastScale: 2, kind: 'shell', owner: null });
  const down = walls.filter((o) => o.hp <= 0), said = s.fallsSince(mark).map((f) => f.o);
  assert(down.length >= 5, 'the blast brings walls down: ' + down.length);
  assert(down.every((o) => said.includes(o)), 'every one of them in the record at once (' + said.length + ' of ' + down.length + ')');
  const quiet = walls.find((o) => o.hp > 0), m2 = s.fallsMark(), v0 = s.standingVersion();
  quiet.hp = 0;
  let k = 0; while (k < 70 && !s.fallsSince(m2).some((f) => f.o === quiet)) { s.step(dt); k++; }
  assert(k <= 60, 'the sweep finds it within sixty steps: ' + k);
  assert(s.standingVersion() > v0, 'the standing version moved');
  run(s, 60);
  assert.equal(s.structuresDown(), s.objects.filter((o) => o.hp <= 0).length, 'the record\'s count of the down is a full count');
});

test('a trunk struck down is felled at the next sixth-step check', () => {
  const s = field();
  const t = s.trees.find((t) => !t.felled && s.objects[t.trunk] && s.objects[t.trunk].hp > 0), o = s.objects[t.trunk];
  o.hp = 1;
  s.blast({ x: t.x + .5, y: t.y, z: (s.heightAt ? s.heightAt(t.x, t.y) : 0) + .5, blastScale: 1, kind: 'shell', owner: null });
  assert(o.hp <= 0, 'the blast took its strength');
  let k = 0; while (!t.felled && k < 12) { s.step(dt); k++; }
  assert(t.felled && k <= 6, 'felled within six steps: ' + k);
});

test('on the 172\'s field nothing falls; it is laid and flown the same with the record and the index\'s carry-over off', () => {
  const at = {};
  for (const on of [true, false]) {
    FM.on = on; S.reliefGrowModel.on = on; const kept0 = S.reliefGrowModel.kept;
    S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}));
    const s = new S(4);
    for (let i = 0; i < 600; i++) s.step(1 / 60);
    const u = s.units[0], p = s.planes[0];
    let g = 0; for (let i = 0; i < 4000; i++) g += s.heightAt((i * 977) % s.map.w, (i * 613) % s.map.h);
    let rh = 0; for (const f of s.relief) rh = (rh * 31 + Math.round(f.x * 100) + Math.round(f.h * 1000)) % 1000000007;
    at[on] = [u.x, u.y, p.p.z, p.p.rpm || 0, p.p.ias || 0, s.objects.length, s.relief.length, rh, g].map((v) => (+v).toFixed(6)).join(' ');
    if (on) assert(S.reliefGrowModel.kept > kept0, 'the index took the last one\'s cells and bake: ' + (S.reliefGrowModel.kept - kept0));
    if (on) {
      const N = s.objects.length;
      assert(N > 50000, 'a field of many structures: ' + N);
      assert.equal(s.structuresDown(), 0, 'nothing down');
      assert.equal(Math.ceil(N / FM.every), Math.ceil(N / 60), 'the sweep reads a sixtieth a step');
    }
  }
  FM.on = true; S.reliefGrowModel.on = true;
  assert.equal(at[true], at[false], 'the pilot, the aeroplane, the field and its ground the same');
});

console.log(n + ' passed');

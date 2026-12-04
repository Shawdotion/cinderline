/* Ridge 7.255: the hills heard on the battle's own hilly ground (the RIDGE country, the ground the atlas's valley battles
   are fought on), from the first shot at a new place. Shapes and directions.
   node tests/test-ridge-7255.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation;
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 800,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, districtStyle: 'RIDGE', biome: 'summer', season: 7 };
const battle = new S(7);
globalThis.window = globalThis;
globalThis.document = { readyState: 'complete', querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}) };
Object.assign(globalThis, { playSound() {}, enableAudio() {}, updateVehicleAudio() {}, audio: null, audioOn: true, W: 1280, H: 800, rotation: 0, shotKey: () => 'm4a1_556' });
require(path.join(GAME, 'soundscape.js'));
globalThis.sim = battle;
const R = CinderSoundscape.relief, M = R.model, dB = (g) => 20 * Math.log10(g);
let pass = 0; const ok = (name, fn) => { fn(); pass++; console.log('ok  ', name); };
/* the crest: the highest ground a quarter of the way down; the ear on the floor 150 m short of it */
const yq = battle.map.h * .25; let crest = { x: 0, h: -1 };
for (let x = 20; x < battle.map.w - 20; x += 2) { const h = battle.heightAt(x, yq); if (h > crest.h) crest = { x, h }; }
const L = { x: crest.x - 150, y: yq, z: (battle.heightAt(crest.x - 150, yq) || 0) + 1.62 };
const taps = (off) => { const p = { x: L.x - off, y: L.y, z: 1.45 }, d = Math.hypot(p.x - L.x, p.y - L.y, L.z - 1.45); return R.reliefTaps(p, { listener: L, distance: d, inside: false }, d, 1.45, () => 1); };

ok('the battle\'s RIDGE ground has its ridge: some 12 m over the valley floor', () => {
  console.log('     the crest at x ' + crest.x + ', ' + crest.h.toFixed(1) + ' m; the ear 150 m short of it at ' + (L.z - 1.62).toFixed(1) + ' m');
  assert.ok(crest.h > 8 && crest.h < 20);
});

ok('the ridge answers the first shot at a new place: the ear\'s view is looked at nearest first, so its first slice has it', () => {
  const first = R.reliefFrom(L.x, L.y, L.z);     // one slice, as one frame builds it (or one shot, before)
  const near = first.filter(q => Math.hypot(q[0] - L.x, q[1] - L.y) < 200);
  console.log('     the first slice: ' + first.length + ' patches facing the ear, ' + near.length + ' of them within 200 m');
  assert.ok(near.length > 0, 'the slope of the ridge is not in the first slice of the view');
});

ok('the ridge answers 0.7 s late from 120 to 150 m, faint against a shot beside the ear and some 30 dB plainer against one 300 m off', () => {
  for (let i = 0; i < 8; i++) R.reliefFrom(L.x, L.y, L.z);
  const near = taps(2), far = taps(300);
  console.log('     2 m off: ' + near.map(t => t[0].toFixed(2) + ' s ' + dB(t[1]).toFixed(1) + ' dB').join(', ') + '; 300 m off: ' + far.map(t => t[0].toFixed(2) + ' s ' + dB(t[1]).toFixed(1) + ' dB').join(', '));
  assert.ok(near[0][0] > .6 && near[0][0] < .9, 'late by the path there and back');
  assert.ok(dB(near[0][1]) < -55 && dB(near[0][1]) > -80, 'faint against a shot 2 m off');
  assert.ok(dB(far[0][1]) - dB(near[0][1]) > 25, 'plainer against a far shot\'s weaker direct');
});

ok('with the hills' + "'" + ' answer off (RELIEF.on false), none', () => {
  M.on = false; const t = taps(2); M.on = true;
  assert.equal(t, null);
});
console.log('PASS ' + pass + ' checks');

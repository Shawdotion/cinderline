/* Arc flash: a transformer that fails arcs as a discharge (lightning.ts arcFlash). Shape and direction, not numbers.
   - at night its arc lights the street for a moment (the battle's own light, a hundredfold and more) and is a record
   - a man close by who sees it is dazzled at night; by day nobody is
   - nobody in the street under it is burnt
   About half a minute. node tests/test-arcflash-7216.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
function town(tod) {
  S.settings = { aiProfile: 'tactical', timeOfDay: tod, weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 2, mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, biome: 'summer', power: 3, grid: 'intact' };
  const s = new S(17); for (let i = 0; i < 20; i++) s.step(1 / 30);
  const pole = s.power && s.power.nodes.find(n => n.kind === 'pole' && n.xfmr && !n.xfmrDead);
  const M = s.units.filter(u => !u.vehicle && !u.civilian && !u.mech && u.alive).slice(0, 2);
  for (const u of s.units) if (!M.includes(u)) { u.x = 2; u.y = 2; u.editorRemoved = true; }
  M.forEach((m, i) => { m.x = pole.x + (i ? 6 : 3); m.y = pole.y; m.posture = 'stand'; m.path = []; m.dazzleUntil = 0; m.team = M[0].team; m.angle = Math.PI; m.facing = Math.PI; });
  return { s, pole, M };
}

test('At night its arc lights the street for a moment and is a record', () => {
  const { s, pole } = town('night'), g = s.heightAt(pole.x, pole.y) || 0, at = { x: pole.x + 10, y: pole.y, z: g + 1.6 };
  const before = s.luxAt(at);
  s.killTransformer(pole, 'the test');
  const flash = s.luxAt(at), rec = (s.strokes || []).find(r => r.kind === 'arc');
  console.log('  10 m off: ' + before.toFixed(2) + ' lux, in the flash ' + Math.round(flash) + ' lux; record ' + (rec && Math.round(rec.E / 1000) + ' kJ'));
  assert(rec, 'no record of the arc');
  assert(flash > 100 * Math.max(.05, before), 'the arc did not light the street');
});

test('A man close by who sees it is dazzled at night; by day nobody is', () => {
  const n = town('night'), d = town('day');
  n.s.killTransformer(n.pole, 'the test'); d.s.killTransformer(d.pole, 'the test');
  const dn = Math.max(0, (n.M[0].dazzleUntil || 0) - n.s.time), dd = Math.max(...d.M.map(m => Math.max(0, (m.dazzleUntil || 0) - d.s.time)));
  console.log('  3 m off at night: dazzled ' + dn.toFixed(1) + ' s; by day the longest ' + dd.toFixed(1) + ' s');
  assert(dn > 1, 'a man beside it at night was not dazzled');
  assert.equal(dd, 0, 'somebody was dazzled by day');
});

test('Nobody in the street under it is burnt', () => {
  const { s, pole, M } = town('night');
  s.killTransformer(pole, 'the test');
  const burnt = M.filter(m => (m.wounds || []).some(w => w.burn)).length;
  console.log('  men 3 and 6 m from the pole burnt: ' + burnt);
  assert.equal(burnt, 0, 'a man on the ground was burnt by a pole-top arc');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

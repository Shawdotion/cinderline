/* Weather and the laser: the channel's laser goes through the battle's own air (stroke.ts laserReach, light-seen.ts depth).
   - fog takes the hall carbine's channel well short of its reach in clear air
   - the worse the air, the shorter the lance's channel: clear, rain, a storm, fog
   About ten seconds. node tests/test-weatherlaser-7222.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, SK = S.strokeModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const reach = (w, lance) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: w, lighting: 'natural', environment: 'barren', squads: 1, mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, biome: 'summer', power: 0 };
  const s = new S(5); for (let i = 0; i < 5; i++) s.step(1 / 30); for (const u of s.units) u.editorRemoved = true;
  const cx = s.map.w / 2, cy = s.map.h / 2, a = { x: cx, y: cy, z: (s.heightAt(cx, cy) || 0) + 30 };
  return (lance ? s.strokeLay(a, { x: 1, y: 0, z: 0 }, SK.arms.lance.reach, null, SK.arms.lance.laserJ) : s.strokeLay(a, { x: 1, y: 0, z: 0 }, SK.channel.reach, null)).L;
};
test('Fog takes the hall carbine\'s channel well short of its reach in clear air', () => {
  const c = reach('CLEAR'), f = reach('FOG');
  console.log('  clear ' + c.toFixed(1) + ' m, fog ' + f.toFixed(1) + ' m');
  assert(f < .7 * c, 'fog did not shorten the channel');
});
test('The worse the air, the shorter the lance\'s channel: clear, rain, a storm, fog', () => {
  const r = ['CLEAR', 'RAIN', 'STORM', 'FOG'].map(w => reach(w, true));
  console.log('  ' + r.map(x => x.toFixed(0)).join(' > ') + ' m');
  for (let i = 1; i < r.length; i++) assert(r[i] <= r[i - 1], 'a worse air gave a longer channel');
  assert(r[3] < .5 * r[0], 'fog hardly shortened the lance\'s channel');
});
let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

/* Into the hill 7.338: a motorway held deeper than a cutting goes is bored (motorway.ts MW.tunnel), a body is put down
   only where its springs take the ground (chassis.ts CH.setDown), and one hull gone wrong does not take the men near it
   with it (hullmen.ts meet). The page's own battle at the Low Valley fort, with two squads a side. Shape and direction.
   node tests/test-intothehill-7338.cjs   (TREE=<dir> for another tree; about 1 min) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, W = CinderWar, MW = W.motorwayModel, CH = S.chassisModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
/* the page's settings for its 906-man battle (2026-12-10), two squads a side */
const SET = { aiProfile: 'tactical', firePlan: 'quick', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', mode: 'skirmish',
  squads: 6, mapSize: 1000, groundPlace: '', traffic: 'none', evacuation: true, fireSupport: 'none', aew: 'none', scenario: 'none', compactLayout: '',
  biome: 'winter', season: 'auto', country: 'off', vehicleLoadout: 'varied', transport: 'none', armour: 'none', obstacles: 'none', power: 'seeded',
  grid: 'seeded', fires: 'off', drones: 0, factions: ['coalition', 'legion'], foundryYear: 'four', squadsBlue: 2, squadsRed: 2, sides: { 1: { transport: 'none' } },
  districtStyle: 'OPEN FIELDS',
  atlas: { where: { sheet: 'vir', land: 'vir', place: 'the Low Valley fort', kind: 'fieldsW', riverKm: 930, bank: 'east', lat: 47.5173, lon: 24.1313, x: 9.86, y: -331.49,
    elev: 1185, cover: 'fields', bearing: 0 },
  when: { t: 32438316900, y: 2027, m: 12, d: 6, hh: 13, mm: 35, weekday: 'Monday', doy: 340, zone: 2, warDay: 791, warYear: 3 },
  season: { name: 'winter', snowCm: 22.5, leaf: 0, riverIce: 18.7, stillIce: 26.7, grass: 'under snow', frost: true },
  weather: { kind: 'SNOWFALL', fog: false, tempC: -6, dayMeanC: -8.2, windMs: 6.3, windDir: 311, cloud: 0.98, visKm: 2, precipMm: 1.8 },
  who: { 0: { army: 'coalition' }, 1: { army: 'legion' } }, source: 'shaped', exercise: false, outside: false } };
const DEPTH = MW.tunnel.depth;
const make = (depth) => { MW.tunnel.depth = depth; S.settings = JSON.parse(JSON.stringify(SET)); try { const g = new S(2); g.setAutoplay(true); return g; } finally { MW.tunnel.depth = DEPTH; } };
/* the most the battle's ground lies under the country (its bake), every 25 m */
const cutOf = (g) => { const B = g._groundBake; let m = 0; for (let y = 10; y < 1000; y += 25) for (let x = 10; x < 1000; x += 25) m = Math.max(m, B.h[y * B.nx + x] - g.heightAt(x, y)); return m; };
const finiteMen = (g) => g.units.every((u) => !u.alive || (Number.isFinite(u.x) && Number.isFinite(u.y)));
/* the lorry put across the camp road's edge: where the ground falls 20 m and more within a metre, east of where it stood */
const across = (g) => { const v = g.vehicles.find((x) => x.id === 'camp0-truck-0'); let x = v.x;
  while (x < v.x + 12 && !(g.heightAt(x, v.y) - g.heightAt(x + 1, v.y) > 20)) x += 0.25;
  v.x = x; v.angle = 0; return v; };
const run = (g, secs) => { let fast = 0; for (let k = 0; k < secs * 30; k++) { g.step(1 / 30); for (const v of g.vehicles) if (v._ch) { const b = v._ch, sp = Math.hypot(b.vx, b.vy, b.vz); fast = sp === sp ? Math.max(fast, sp) : Infinity; } } return fast; };

const pit = make(0);
test('Held at 4 per cent through these hills the motorway lies hundreds of metres under them; as a cutting it sank the whole battle', () => {
  assert(pit.motorway && pit.motorway.stretches.length, 'no motorway laid with the bores off');
  const c = cutOf(pit); assert(c > 100, 'the battle lay only ' + c.toFixed(0) + ' m under the country');
});
const bored = make(DEPTH);
test('Bored: none of it is laid in the battle, and the battle\'s ground is the country\'s', () => {
  assert(!bored.motorway || !bored.motorway.stretches.length, 'a stretch was laid');
  const c = cutOf(bored); assert(c < 8, 'the ground still lies ' + c.toFixed(1) + ' m under the country');
});
test('A bore is where the design lies deeper than MW.tunnel.depth under the country, and short daylight between two is bored', () => {
  const M = { line: [], z: [], g: [] }; for (let i = 0; i < 100; i++) { M.line.push([i * MW.ds, 0]); M.z.push(0); M.g.push(i < 30 ? 10 : i < 50 ? 80 : i < 55 ? 20 : i < 80 ? 80 : 10); }
  const b = W.motorwayBore(M, { landform: null }, { x0: 0, y0: 0, size: 1000 });
  assert(b[10] === 0 && b[40] === 1 && b[52] === 1 && b[70] === 1 && b[90] === 0, 'bored ' + Array.from(b).join(''));
});
test('A lorry put down across the camp road\'s 190 m step is set down off it, and nothing is thrown', () => {
  const v = across(pit), x0 = v.x, y0 = v.y, m0 = CH.stats.moved;
  assert(pit.heightAt(x0 - 2.5, y0) - pit.heightAt(x0 + 2.5, y0) > 100, 'not across the step');
  const fast = run(pit, 2);
  assert(CH.stats.moved > m0, 'nothing was set down elsewhere');
  assert(Math.hypot(v.x - x0, v.y - y0) > 2, 'the lorry stayed on the step');
  assert(fast < 5, 'a body went ' + fast.toFixed(1) + ' m/s');
  assert(finiteMen(pit), 'a man lost his place');
});
test('Put down there with the rule off, it is thrown, and the men near it keep their places', () => {
  CH.setDown.on = false;
  try { const g = make(0); across(g); const fast = run(g, 3); assert(fast > 50, 'it went only ' + fast.toFixed(1) + ' m/s'); assert(finiteMen(g), 'a man lost his place to the hull'); }
  finally { CH.setDown.on = true; }
});
test('A hull whose place is not a number is passed by: a man beside it keeps his own', () => {
  const v = pit.vehicles.find((x) => x._ch), u = pit.units.find((m) => m.alive && !m.mounted && !m.inVehicle);
  assert(v && u, 'no seated hull or free man');
  const x = v.x, y = v.y; u.x = x + 0.5; u.y = y; v.x = NaN; v.y = NaN;
  S.hullMenModel.step(pit);
  assert(Number.isFinite(u.x) && Number.isFinite(u.y), 'he was put at ' + u.x + ', ' + u.y);
  v.x = x; v.y = y; v._ch.vx = NaN; u.x = x + 0.5; u.y = y;
  S.hullMenModel.step(pit);
  assert(Number.isFinite(u.x) && Number.isFinite(u.y), 'a hull moving at NaN put him at ' + u.x + ', ' + u.y);
});
console.log(n + ' passed');

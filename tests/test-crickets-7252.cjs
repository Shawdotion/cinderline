/* Crickets 7.252: the insects, where they live and when they sing; hushed by a shot and by a man's feet; their chorus.
   Shape and direction.   node tests/test-crickets-7252.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, G = require(path.join(TREE, 'gunaudio.js')), M = S.insectModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 2, mapSize: 480,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const act = (s) => ({ cricket: +s.insectActivity('cricket').toFixed(2), grasshopper: +s.insectActivity('grasshopper').toFixed(2), cicada: +s.insectActivity('cicada').toFixed(2) });
const tall = (s) => { for (let y = 30; y < s.map.h - 30; y += 4) for (let x = 30; x < s.map.w - 30; x += 4) { const g = s.swardAt(x, y); if (g && g.height > 0.3) return { x, y }; } return null; };

test('who sings when: crickets on a summer night, grasshoppers in a summer day, nothing in winter or rain; cicadas only where it is hot', () => {
  const night = battle({ biome: 'summer', season: 7 }), day = battle({ biome: 'summer', season: 7, timeOfDay: 'day' }), winter = battle({ biome: 'winter' }),
    rain = battle({ biome: 'summer', season: 7, weather: 'RAIN' }), arid = battle({ biome: 'arid', season: 7, timeOfDay: 'day' });
  const a = { night: act(night), day: act(day), winter: act(winter), rain: act(rain), arid: act(arid) };
  console.log('  ' + JSON.stringify(a) + ', air ' + night.airTempC() + ' / ' + day.airTempC() + ' / ' + arid.airTempC() + ' °C');
  assert(a.night.cricket > .9 && a.night.grasshopper === 0 && a.day.grasshopper > .9 && a.day.cricket < a.night.cricket, 'the hours');
  assert(Object.values(a.winter).every(v => v === 0) && Object.values(a.rain).every(v => v === 0), 'winter or rain');
  assert(a.arid.cicada > .5 && a.day.cicada === 0, 'cicadas where it is hot, by day');
});

test('how fast: a cricket chirps by the air (Dolbear: 7.2 T - 32 a minute), and its chorus is rendered so', () => {
  const s = battle({ biome: 'summer', season: 7 }), T = s.airTempC(), N = s.insectRate();
  assert.equal(+N.toFixed(1), +(7.2 * T - 32).toFixed(1));
  /* the chorus of one cricket: its chirps counted off the loop's envelope */
  const sr = 48000, y = G.renderChorus({ kind: 'cricket', tempC: T, n: 1, seconds: 12, seed: 5, sampleRate: sr });
  let on = false, chirps = 0, last = -1;
  for (let i = 0, w = Math.round(sr * .005); i + w < y.length; i += w) { let e = 0; for (let j = i; j < i + w; j++) e += y[j] * y[j]; const loud = e / w > 1e-3;
    if (loud && !on && (i - last) / sr > .1) { chirps++; last = i; } on = loud; }
  const perMin = chirps / 12 * 60;
  console.log('  ' + T + ' °C: Dolbear ' + N.toFixed(0) + ' a minute; the rendered cricket ' + perMin.toFixed(0));
  assert(Math.abs(perMin - N) / N < .15, 'the rendered chirps are not at the air\'s rate');
});

test('where: crickets in standing grass, none on a road; a shot hushes every caller within earshot for a minute or two, and they come back', () => {
  const s = battle({ biome: 'summer', season: 7 }), p = tall(s), A = { cricket: 1, grasshopper: 0 };
  assert(p, 'no tall grass on the summer map');
  const road = (() => { for (let y = 20; y < s.map.h - 20; y += 3) for (let x = 20; x < s.map.w - 20; x += 3) if (s.groundKindAt && s.groundKindAt(x, y) === 'road') return { x, y }; return null; })();
  assert(s.insectsAt(p.x, p.y, A).cricket > 0, 'no crickets in tall grass');
  if (road) assert.equal(s.insectsAt(road.x, road.y, A).cricket, 0, 'crickets on a road');
  s.sound('rifle', { x: p.x + 200, y: p.y });
  const q = s.insects.loud[0];
  console.log('  a rifle 200 m off hushes them out to ' + q.r.toFixed(0) + ' m, for ' + (q.until - s.time).toFixed(0) + ' s');
  assert(q.r > 400 && q.r < 1200 && s.insectsAt(p.x, p.y, A).cricket === 0, 'not hushed by the shot');
  for (let t = 0; t < 130; t += .5) s.step(.5);
  assert(s.insectsAt(p.x, p.y, A).cricket > 0, 'not back two minutes after');
});

test('a man walking through the grass is the middle of a hole that moves with him; they start again behind him', () => {
  const s = battle({ biome: 'summer', season: 7 }), p = tall(s), A = { cricket: 1, grasshopper: 0 };
  const u = s.units.find(u => u.alive && !u.vehicle);
  /* he walks east through it at 1.4 m/s for two seconds (the battle's own gait reads his going from where he is) */
  u.x = p.x - 2.8; u.y = p.y;
  for (let i = 0; i < 60; i++) { u.x += 1.4 / 30; u.y = p.y; s.step(1 / 30); }
  const at = s.insectsAt(u.x + 1, u.y, A).cricket, off = s.insectsAt(u.x + 12, u.y, A).cricket;
  console.log('  a metre from him ' + at + ', 12 m off ' + off.toFixed(3) + ' a square metre (his gait ' + (u._strideHz || 0).toFixed(2) + ' Hz)');
  assert(at === 0 && off > 0, 'no hole round a walking man');
  for (let t = 0; t < 60; t += .5) s.step(.5);
  assert(s.insectsAt(p.x + 1, p.y, A).cricket > 0, 'not back behind him');
});

test('a battle is fought the same with them as without (they draw no dice and change nothing)', () => {
  const run = (on) => { M.on = on; const s = battle({ biome: 'summer', season: 7 }, 11); for (let i = 0; i < 400; i++) s.step(1 / 30);
    M.on = true; return s.units.map(u => u.alive + ':' + u.x.toFixed(4) + ',' + u.y.toFixed(4)).join('|'); };
  assert.equal(run(true), run(false));
});

let fail = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fail++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(fail ? fail + ' FAILED' : 'all passed'); process.exit(fail ? 1 : 0);

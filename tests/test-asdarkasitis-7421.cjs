/* As dark as it is 7.421: shapes and directions.
   - the night asked for is the night drawn, and it is as bright as its own sky: a full moon, a half, stars, cloud with no
     moon, each darker than the one before
   - a bare eye reaches as far as the light lets it, on the same law everywhere; goggles reach farther, and an old tube less
     far than a new one
   - what is on a man lights him and nothing else: the light he is seen by says nothing to his legs, which go by a full moon
     as fast as by day; under cloud with no moon and no lamp he goes by what he can see of the ground, and with goggles as ever
   - snow on the ground lifts the night, from the first step
   - the infected see by the same light as men
   node tests/test-asdarkasitis-7421.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {})), EY = globalThis.CinderEyesight;
let n = 0, bad = 0; function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } }

function battle(sky, more, seed = 4) {
  S.settings = { ...JSON.parse(JSON.stringify(FIRST)), aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 320, timeOfDay: sky === 'day' ? 'day' : 'night', nightSky: sky, weather: 'CLEAR', biome: 'woodland',
    fires: 'off', grid: 'down', drones: 0, factions: ['militia', 'militia'], squadsBlue: 1, squadsRed: 1, armour: 'none', transport: 'none', ...(more || {}) };
  const s = new S(seed); s.setAutoplay(false); s.step(1 / 30); return s;
}
const SKIES = ['full', 'half', 'none', 'over'], NIGHTS = SKIES.map((k) => battle(k));

test('a night is as bright as its own sky', () => {
  const lux = NIGHTS.map((s) => s.ambientLux());
  for (let i = 1; i < lux.length; i++) assert.ok(lux[i] < lux[i - 1] * 0.8, SKIES[i] + ' ' + lux[i] + ' is not darker than ' + SKIES[i - 1] + ' ' + lux[i - 1]);
  assert.ok(lux[0] > 0.03 && lux[0] < 0.3, 'a full moon gives ' + lux[0] + ' lux');      // (0.05 to 0.3 as measured outdoors)
  assert.ok(lux[3] < 0.0015, 'cloud and no moon gives ' + lux[3] + ' lux');
});

test('the sky asked for is the sky drawn, whatever the seed', () => {
  const NL = S.nightModel; let out = 0, all = 0;
  for (const sky of SKIES) for (let seed = 1; seed <= 12; seed++) {
    S.settings = { nightSky: sky, timeOfDay: 'night' };
    const L = S.skyLight({ operationSeed: seed, seed, timeOfDay: 'night', weather: 'CLEAR', time: 0, biome: { key: 'woodland' }, isDark() { return true; } }), K = NL.skies[sky]; all++;
    if (!L || L.illum < K.illum[0] - 0.01 || L.illum > K.illum[1] + 0.01 || L.moon < K.elev[0] - 1 || L.moon > K.elev[1] + 1) out++;
  }
  assert.equal(out, 0, out + ' of ' + all + ' nights had another moon than was asked for');
});

test('an eye reaches as far as the light lets it, goggles farther, old ones less far than new', () => {
  let was = 0; for (const E of [0.0002, 0.002, 0.02, 0.2, 2, 200]) { const r = EY.reach(E); assert.ok(r > was, E + ' lux: ' + r + ' m'); was = r; }
  const sees = NIGHTS.map((s) => s.visibility); for (let i = 1; i < 4; i++) assert.ok(sees[i] < sees[i - 1], SKIES[i] + ' sees ' + sees[i]);
  const dark = NIGHTS[3].ambientLux(); assert.ok(EY.tubeReach(dark, 'old') > EY.reach(dark) * 1.5 && EY.tubeReach(dark) > EY.tubeReach(dark, 'old') * 1.2, 'cloud: eye ' + EY.reach(dark) + ', old tube ' + EY.tubeReach(dark, 'old') + ', new ' + EY.tubeReach(dark));
});

/* one man alone on open ground, told to run for three seconds: how far does he get? */
function run(sky, nv) {
  const s = battle(sky, { biome: 'arid', environment: 'desert' }), u = s.units.find((v) => v.team === 0 && v.alive);
  for (const v of s.units) if (v !== u) { v.alive = false; v.editorRemoved = true; }
  const p = s.standable({ x: 42, y: 134 }, 0.4); u.x = p.x; u.y = p.y; u.manual = true; u.nightSight = !!nv; u.lamps = { g: u.weaponId, d: 0, f: null, list: [] }; u.torch = false;
  u.stanceOrder = u.posture = 'stand'; for (let i = 0; i < 15; i++) s.step(1 / 30);
  u.path = [{ x: u.x + 60, y: u.y }]; u.paceOrder = 'run'; const x = u.x; for (let i = 0; i < 90; i++) s.step(1 / 30); return u.x - x;
}
test('by a full moon he runs as by day; under cloud he feels his way, unless he has goggles', () => {
  const day = run('day'), full = run('full'), over = run('over'), nv = run('over', true);
  assert.ok(Math.abs(full / day - 1) < 0.1, 'by day ' + day.toFixed(1) + ' m in three seconds, by a full moon ' + full.toFixed(1));
  assert.ok(over < day * 0.6, 'under cloud ' + over.toFixed(1) + ' m, by day ' + day.toFixed(1));
  assert.ok(nv > day * 0.85, 'in goggles ' + nv.toFixed(1) + ' m');
});

test('snow lifts the night, and is there from the first step', () => {
  const bare = NIGHTS[3], snow = battle('over', { biome: 'winter' });
  assert.ok(snow.visibility > bare.visibility * 1.5, 'over snow ' + snow.visibility + ', over grass ' + bare.visibility);
  const first = snow.visibility; for (let i = 0; i < 60; i++) snow.step(1 / 30); assert.ok(Math.abs(snow.visibility / first - 1) < 0.05, 'the first step ' + first + ', two seconds on ' + snow.visibility);
});

test('the infected see by the same light', () => {
  const sees = NIGHTS.map((s) => S.infectedEye(s.infectedLight(s.units[0]), 22));
  for (let i = 1; i < 4; i++) assert.ok(sees[i] < sees[i - 1], SKIES[i] + ' ' + sees.map((v) => v.toFixed(2)));
  assert.ok(sees[3] > 0.1 && sees[0] < 1, sees.map((v) => v.toFixed(2)).join(' '));
});

/* (the page places its battles in the war, on a day and at an hour of that country's: the placing alone, without the battle; an hour
   drawn in the last of the twilight kept its own moon until 2026-12-24) */
test('and in a battle placed in the war', () => {
  const P = S.prototype, setup = P.setup; P.setup = function () {}; require(path.join(GAME, 'atlas-place.js'));
  const T = globalThis.CinderAtlasTime, NL = S.nightModel; let out = 0, all = 0;
  for (const sky of ['full', 'half', 'crescent', 'none', 'over']) for (let seed = 1; seed <= 24; seed++) {
    S.settings = { mode: 'skirmish', scenario: 'none', timeOfDay: 'night', nightSky: sky, atlas: 'shape', factionBlue: 'coalition', factionRed: 'federation' };
    P.setup.call({ operationSeed: seed, seed, atlas: 1 }); const r = S.settings.atlas, K = NL.skies[sky]; if (!r || !r.when) continue; all++;
    const m = T.moon(r.where.lat, r.where.lon, r.when.t), dark = T.sun(r.where.lat, r.where.lon, r.when.t).elev < -11.5;
    if (!dark || m.illum < K.illum[0] - 0.02 || m.illum > K.illum[1] + 0.02 || (sky === 'none' || sky === 'over') && m.elev > 0) out++;
  }
  P.setup = setup; assert.ok(all > 60, 'placed ' + all); assert.equal(out, 0, out + ' of ' + all + ' placed nights had another moon than was asked for');
});

console.log(n + ' passed' + (bad ? ', ' + bad + ' FAILED' : '')); process.exit(bad ? 1 : 0);

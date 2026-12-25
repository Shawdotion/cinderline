/* Out of the corner of his eye 7.426: shapes and directions.
   - by day an eye is blunt to the side and finds a still man there half as far off as it did; by starlight nearly as far as ahead
   - a man who moves is caught from further than one who stands, and a flash by night from further still; ahead nothing has changed
   - the table is the law, and a man of the battle has it: his look to the side stops where the law says
   - a lamp shining in his eye takes from its edges too, and goggles are blunt to the side on any night
   - a man in a house lit by lamps of its own is a man in a lit room
   node tests/test-cornereye-7426.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FIRST = JSON.parse(JSON.stringify(S.settings || {})), EY = globalThis.CinderEyesight, RAD = Math.PI / 180;
let n = 0, bad = 0; function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } }
const m = (E, deg, what = 0) => 500 * EY.share(E) * EY.aside(E, 0, 1, deg * RAD, what), DAY = 2000, MOON = 0.16, STAR = 0.0018;

test('blunt to the side by day, and by starlight nearly as good as ahead', () => {
  assert.ok(Math.abs(m(DAY, 60) - 156) < 4 && Math.abs(m(MOON, 60) - 131) < 4 && Math.abs(m(STAR, 60) - 46) < 3, [DAY, MOON, STAR].map((E) => m(E, 60).toFixed(0)).join(', '));
  const part = (E) => EY.aside(E, 0, 1, 60 * RAD); assert.ok(part(DAY) < 0.4 && part(MOON) > part(DAY) && part(STAR) > 0.7 && part(STAR) > part(MOON));
  for (const E of [DAY, MOON, STAR]) { assert.equal(m(E, 0), 500 * EY.share(E)); let was = 1; for (let d = 0; d <= 100; d += 5) { const x = EY.aside(E, 0, 1, d * RAD); assert.ok(x <= was + 1e-9 && x >= 0, E + ' lux at ' + d); was = x; } }
});
test('a mover is caught from further than a still man, and a flash by night from further still', () => {
  for (const d of [30, 60, 80]) assert.ok(m(DAY, d, 1) > m(DAY, d, 0) * 1.3); assert.ok(m(MOON, 60, 1) > m(MOON, 60, 0)); assert.ok(m(2e-4, 80, 2) > m(2e-4, 80, 1), 'a flash fades with the ground');
});
test('the table is the law', () => {
  for (const E of [2000, 40, 1.3, 0.16, 0.012, 0.0011]) for (const d of [21, 37, 60, 83]) for (const w of [0, 1]) { const a = EY.aside(E, 0, 1, d * RAD, w), b = EY.both(EY.reachAside(E, 0, d * RAD, w)) / EY.both(EY.reach(E)); assert.ok(Math.abs(a - b) < 0.012, E + ' lux, ' + d + ' deg: ' + a.toFixed(3) + ' and ' + b.toFixed(3)); }
});

/* two men on bare ground, the one's head held where it is put */
function pair(tod, sky) {
  S.settings = { ...JSON.parse(JSON.stringify(FIRST)), aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 1000, timeOfDay: tod, nightSky: sky, weather: 'CLEAR', environment: 'temperate', biome: 'woodland', grid: 'down', fires: 'off', drones: 0, squadsBlue: 1, squadsRed: 1, armour: 'none', transport: 'none', factions: ['militia', 'militia'] };
  const s = new S(11); s.setAutoplay(false); s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.trees = []; s.foliage = []; s.rebuildSpatial(); s.step(1 / 30);
  const f = s.units.filter((u) => u.alive && !u.vehicle), a = f.find((u) => u.team === 0 && u.weapon === 'RIFLE'), b = f.find((u) => u.team === 1 && u.weapon === 'RIFLE');
  for (const u of s.units) if (u !== a && u !== b) { u.alive = false; u.editorRemoved = true; }
  s.glassOf = () => null; s.binosGlass = () => null; a.nightSight = b.nightSight = false; a.posture = b.posture = 'stand'; for (let i = 0; i < 90; i++) { s.time += 1 / 30; s.tick++; s.stepAdaptation(a); }
  const t0 = s.time;
  s.eye = (deg, moving) => { a._hx = 1; a._hy = 0; a.x = a.y = 300; b.x = 300 + 40 * Math.cos(deg * RAD); b.y = 300 + 40 * Math.sin(deg * RAD); b.path = moving ? [{ x: 0, y: 0 }] : []; b._speed = moving ? 1.4 : 0; b.shotAt = -99; s.tick++; return { ...s.eyeWeight(a, b, 40) }; };
  s.sees = (deg, d) => { s.time = t0; a.lastPerception = t0; a.spotted = {}; a.seen = []; a.aimTarget = null; a.memory = null; a.suppression = 0; b.path = []; b._speed = 0; b.shotAt = -99;
    for (let i = 0; i < 30; i++) { s.time += 0.33; s.tick++; a.x = a.y = 300; b.x = 300 + d * Math.cos(deg * RAD); b.y = 300 + d * Math.sin(deg * RAD); a._hx = 1; a._hy = 0; s._sightLines = null; s.perceive(a); if (a.seen.includes(b.id)) return true; } return false; };
  return { s, a, b };
}
test('a man of the battle sees by it: a still man 60 degrees off at noon is found at 140 m and not at 175, and at 450 ahead', () => {
  const { s } = pair('day'); assert.ok(s.sees(0, 450)); assert.ok(s.sees(60, 140)); assert.ok(!s.sees(60, 175)); assert.ok(s.eye(60, true).range > s.eye(60, false).range * 1.3);
  const old = S.sideSightModel; old.on = false; try { assert.ok(s.sees(60, 280), 'the switch does not bring the shares back'); } finally { old.on = true; }
});
test('light in his eye takes from its edges, and goggles are blunt to the side', () => {
  const { s, a } = pair('night', 'none'), clear = s.eye(60, false).range; a._eyN = 0; assert.ok(s.eye(60, false).range < clear * 0.8); a._eyN = -4;
  a.nightSight = true; assert.ok(s.gogglesOn(a)); assert.ok(s.eye(60, false).range < clear);
  assert.ok(EY.beside(EY.tubeReach(DAY), 1, 60 * RAD) < EY.beside(EY.tubeReach(1e-4), 1, 60 * RAD), 'a grainy picture is not blunter ahead');
});
test('a house on lamps of its own has lit rooms', () => {
  const { s, b } = pair('night', 'none'), rate = s.eye(0, false).rate, b0 = { id: 7, x: 0, y: 0, w: 9, d: 9, rooms: [] }, room = { id: 3 }; s.power = null; s.roomAtCached = (v) => (v === b ? { b: b0, room } : null);
  s.interiorLamps = new Set(); const dark = s.eye(0, false).rate; s.interiorLamps = new Set(['7:3']); const lit = s.eye(0, false).rate;
  assert.ok(dark < rate && lit > rate, 'open ' + rate.toFixed(2) + ', dark room ' + dark.toFixed(2) + ', lit ' + lit.toFixed(2));
});
console.log(n + ' passed' + (bad ? ', ' + bad + ' FAILED' : '')); process.exit(bad ? 1 : 0);

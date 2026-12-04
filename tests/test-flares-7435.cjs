/* Flares 7.43.5: shape-and-direction checks. The jet here is held level by hand (a MARKED TEST BED no player sees: an
   A-10 crossing a quiet map 120 m up at 140 m/s), its salvo set off by hand; the battle's own crews throw the flares.
   - a flare's light to the eye is its band light through Planck's curve: an MJU-7 at full burn is some hundreds of
     thousands of candela, orange (red over green over blue), and the same sum for 6500 K is white;
   - the smoke it leaves stays after it is out, keeps its mass, widens and thins with time, and is gone in the end;
   - two puffs made one keep their mass, their middle and their spread;
   - a parachute candle drifts with the wind where it hangs and leaves a column of smoke above it;
   - with the smoke aloft switched off (S.aloftModel.on = false) nothing is laid.
   node tests/test-flares-7435.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, FL = CinderFlight, HT = CinderHeat, AL = CinderAloft;
let n = 0; const t0 = Date.now();
function test(name, f) { f(); console.log('PASS ' + name); n++; }
const SET = { mode: 'sandbox', mapSize: 240, squads: 0, environment: 'temperate', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none' };
/* the test bed: the jet held by hand, its salvo of `pairs` from 2 s */
function bed(pairs) {
  S.settings = JSON.parse(JSON.stringify(SET));
  const s = new S(7); s.setAutoplay(true);
  const cy = s.map.h / 2, v = 140;
  const p = { id: 'testbed:hog', team: 1, model: 'hog', callsign: 'TESTBED', kind: 'attack', x: -200, y: cy, z: 0, angle: 0, speed: v, pitch: 0, roll: 0, dive: 0, skill: .8, stores: 0, target: { x: 9000, y: cy }, released: true };
  FL.wingState(s, p); s.aircraft = [p]; s.heatOn({});
  const hold = () => { p.x = -200 + v * s.time; p.y = cy; p.z = FL.ground(s, 120, cy) + 120; p.angle = p.pitch = p.roll = 0; p.speed = v; p.fm.vx = v; p.fm.vy = p.fm.vz = 0; p.fm.gnd = false; p.fm.n = 1;
    if (s.time >= 2 && p.cm && !p.set) { p.cm.salvo = pairs; p.cm.salvoNext = s.time; p.set = true; } };
  const run = (until) => { while (s.time < until) { hold(); s.step(1 / 30); } };
  return { s, p, run };
}
const puffs = (s) => (s.aloft ? s.aloft.trails : []).flatMap((t) => t.puffs);
const mass = (s) => puffs(s).reduce((a, q) => a + q.m, 0);

test('A flare\'s light to the eye is its band light through Planck\'s curve: hundreds of thousands of candela, orange', () => {
  const full = HT.decoyCandela({ born: 0, bright: 60, burn: 4.5 }, 1);
  assert.ok(full > 3e5 && full < 1.5e6, 'an MJU-7 at full burn: ' + Math.round(full) + ' cd');
  const half = HT.decoyCandela({ born: 0, bright: 30, burn: 4.5 }, 1);
  assert.ok(Math.abs(half / full - .5) < 1e-9, 'half the band light, half the candela');
  assert.equal(HT.decoyCandela({ born: 0, bright: 60, burn: 4.5 }, 5), 0, 'out when it has burned');
  const c = HT.flameColour(), w = HT.flameColour(6500);
  assert.ok(c[0] > c[1] && c[1] > c[2], 'a 2200 K flame is orange: ' + c.map((x) => x.toFixed(2)));
  assert.ok(Math.abs(.2126 * c[0] + .7152 * c[1] + .0722 * c[2] - 1) < 1e-9, 'its colour carries a luminance of one');
  assert.ok(Math.max(...w) / Math.min(...w) < 1.08, '6500 K is white: ' + w.map((x) => x.toFixed(3)));
});

test('The smoke a salvo leaves stays after the flares are out, keeps its mass, widens and thins, and is gone in the end', () => {
  const { s, run } = bed(8);
  run(9);
  assert.equal(s.heat.decoys.length, 0, 'every flare has burned out by 9 s');
  const m9 = mass(s), P9 = puffs(s);
  /* 16 MJU-7s at 0.3 kg each, as they burned (the lighting and the fade cost a little) */
  assert.ok(m9 > 16 * 300 * .8 && m9 < 16 * 300 * 1.01, 'the smoke laid: ' + Math.round(m9) + ' g');
  const sig9 = Math.max(...P9.map((q) => Math.sqrt(q.s2))), tau9 = Math.max(...P9.map(AL.tau));
  run(40);
  const P40 = puffs(s), m40 = mass(s);
  assert.ok(P40.length > 0, 'still there at 40 s');
  assert.ok(Math.abs(m40 - m9) / m9 < .02, 'its mass kept while it can be seen: ' + Math.round(m9) + ' g, ' + Math.round(m40) + ' g');
  assert.ok(Math.max(...P40.map((q) => Math.sqrt(q.s2))) > sig9 * 1.5, 'wider');
  assert.ok(Math.max(...P40.map(AL.tau)) < tau9, 'thinner');
  assert.ok(P40.length < P9.length, 'fewer, wider puffs: ' + P9.length + ' to ' + P40.length);
  /* the rest of its life by the smoke's own step alone (the battle has nothing more to do with it) */
  for (let t = 40; t < 400; t += .5) { s.time = t; AL.step(s, .5); }
  assert.equal(puffs(s).length, 0, 'gone by 400 s');
});

test('Two puffs made one keep their mass, their middle and their spread', () => {
  S.settings = JSON.parse(JSON.stringify(SET));
  const s = new S(3);
  const o = {};
  AL.lay(s, o, 'flare', 50, 50, 100, 50.4, 50, 100, 10, 1 / 30);
  const tr = s.aloft.trails[0];
  tr.puffs = [{ x: 50, y: 50, z: 100, s2: 4, m: 6, born: 0 }, { x: 50.5, y: 50, z: 100, s2: 4, m: 2, born: 0 }];
  const sec = (P) => { const M = P.reduce((a, q) => a + q.m, 0), cx = P.reduce((a, q) => a + q.m * q.x, 0) / M;
    return { M, cx, I: P.reduce((a, q) => a + q.m * (3 * q.s2 + (q.x - cx) ** 2), 0) }; };
  const a = sec(tr.puffs);
  s.windAt = () => ({ x: 0, y: 0, z: 0 }); AL.model.on = true;
  const lift = AL.model.lift[0]; AL.model.lift[0] = 0;
  try { AL.step(s, 1e-9); } finally { AL.model.lift[0] = lift; }
  assert.equal(tr.puffs.length, 1, 'made one');
  const b = sec(tr.puffs);
  assert.ok(Math.abs(a.M - b.M) < 1e-12 && Math.abs(a.cx - b.cx) < 1e-9 && Math.abs(a.I - b.I) / a.I < 1e-6, 'mass, middle and second moment kept');
});

test('A parachute candle drifts with the wind where it hangs and leaves a column of smoke above it', () => {
  S.settings = JSON.parse(JSON.stringify(SET));
  const s = new S(5); s.setAutoplay(true);
  const f = s.fireFlare(null, { x: 120, y: 88 }, 'HAND');
  for (let i = 0; i < 30 * 6; i++) s.step(1 / 30);
  assert.ok(f.burning, 'alight');
  const x0 = f.x, y0 = f.y, t0 = s.time, h = f.z - (s.heightAt ? s.heightAt(f.x, f.y) || 0 : 0), W = s.windAt(f.x, f.y, h, s.time);
  for (let i = 0; i < 30 * 10; i++) s.step(1 / 30);
  const moved = Math.hypot(f.x - x0, f.y - y0), want = Math.hypot(W.x, W.y) * (s.time - t0);
  assert.ok(Math.abs(moved - want) < .25 * want + .5, 'carried ' + moved.toFixed(1) + ' m in 10 s, the wind there ' + want.toFixed(1));
  const P = s.aloft.trails.find((t) => t.kind === 'candle').puffs;
  assert.ok(P.length > 5 && P.every((q) => q.z > f.z - 1), 'its smoke above it: ' + P.length + ' puffs, the lowest at ' + Math.min(...P.map((q) => q.z)).toFixed(0) + ' m, the candle at ' + f.z.toFixed(0));
});

test('With the smoke aloft switched off nothing is laid', () => {
  AL.model.on = false;
  try { const { s, run } = bed(3); run(4); assert.ok(!s.aloft || puffs(s).length === 0); }
  finally { AL.model.on = true; }
});

console.log(n + ' passed in ' + Math.round((Date.now() - t0) / 1000) + ' s');

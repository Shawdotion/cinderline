/* The proving air 7.197: gusts put into the battle's one air, pushes on an aeroplane's parts, and the aeroplane's own
   physics answering them. Shape and direction:
   - a gust put in is in the air where it is (the air every flier reads, and the air near the ground men and the grass
     read), and nowhere else: a front of the codes' shape, a ball, both carried with the air
   - a 172 flying hands off into the codes' design gust takes about the load factor Pratt's formula gives it, and its
     nose goes down as its tail meets the gust after its wing
   - a ball of rising air under one wing banks it away from that wing
   - a push down on the left half of its tailplane raises its nose and drops its left wing
   - the instructor's plan puts a gust ahead of it and a push on a part of it, at the plan's moment
   - a gust near the ground blows the smoke
   node tests/test-provingair-7197.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, W = CinderWings, AIR = CinderAir, IN = CinderPlaneInstructor, Field = CinderSmokeField, DEG = 180 / Math.PI;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* the 172 on the downwind leg, hands off from a second in: the controls where its trim left them */
function downwind(seed) {
  S.settings = S.c172Settings({ gal: 40, start: 'circuit' });
  S.settings.weather = 'CLEAR';
  const s = new S(seed || 5); s.setAutoplay(true);
  const rec = s.planes[0];
  for (let i = 0; i < 30; i++) s.step(1 / 30);
  rec.player = true;
  const p = rec.p, sp = Math.hypot(p.vx, p.vy);
  return { s, rec, tx: p.vx / sp, ty: p.vy / sp };
}
function fly(F, secs) {
  const out = [];
  for (let i = 0; i < Math.round(secs * 30); i++) { F.s.step(1 / 30); const E = W.eulerOf(F.rec.b); out.push({ nz: F.rec.b.nz, th: E.theta * DEG, ph: E.phi * DEG }); }
  return out;
}
const most = (r, k) => r.reduce((m, q) => Math.max(m, q[k]), -Infinity), least = (r, k) => r.reduce((m, q) => Math.min(m, q[k]), Infinity);

test('a gust put in is in the air where it is, and nowhere else', () => {
  S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 4 };
  const s = new S(4);
  const g = s.heightAt(120, 120);
  const ball = s.airGust({ kind: 'puff', x: 120, y: 120, z: g + 30, R: 10, U: 8, dir: [0, 0, 1], rise: 0, hold: 5, fall: 0, carry: [0, 0, 0] });
  const w0 = Math.hypot(s.wind.x, s.wind.y);
  /* (what it adds: the air every flier reads with it, less the same air without it; the wind has its own gusts) */
  const added = (x, y, z) => { const a = AIR.wind(s, x, y, z, s.time), keep = s.airEvents; s.airEvents = []; const b = AIR.wind(s, x, y, z, s.time); s.airEvents = keep; return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }; };
  const mid = added(120, 120, g + 30), edge = added(120, 120 + 9.9, g + 30), out = added(120, 120 + 12, g + 30);
  console.log('  a ball of 8 m/s up, 10 m round, in the wind of ' + w0.toFixed(1) + ' m/s: it adds ' + mid.z.toFixed(2) + ' m/s at its middle, ' + edge.z.toFixed(3) + ' at 9.9 m, ' + out.z.toFixed(3) + ' outside');
  assert(Math.abs(mid.z - 8) < .5, 'its strength at its middle');
  assert(edge.z > 0 && edge.z < .1 && Math.abs(out.z) < 1e-9, 'fading to nothing at its edge, none outside');
  /* near the ground, through the air men and the grass read */
  const low = s.airGust({ kind: 'puff', x: 60, y: 60, z: s.heightAt(60, 60) + 1, R: 6, U: 5, dir: [1, 0, 0], rise: 0, hold: 5, fall: 0, carry: [0, 0, 0] });
  const base = s.airGustAt(60, 60, s.heightAt(60, 60) + 1), w = s.windAt(60, 60, 1, s.time);
  s.airGustClear(); const calm = s.windAt(60, 60, 1, s.time);
  assert(Math.abs(base.x - 5) < .3 && Math.abs((w.x - calm.x) - 5) < .3, 'in the air near the ground: ' + (w.x - calm.x).toFixed(2));
  /* a front: nothing before its way in, the most at H, nothing past 2H; carried with the air */
  const fr = s.airGust({ kind: 'front', x: 100, y: 100, z: g + 40, way: [1, 0, 0], dir: [0, 0, 1], U: 15.24, H: 18.6, carry: [3, 0, 0] });
  const zA = (dx) => s.airGustAt(100 + dx, 100, g + 40).z;
  assert(Math.abs(zA(-1)) < 1e-9 && Math.abs(zA(18.6) - 15.24) < 1e-6 && Math.abs(zA(37.3)) < 1e-9, 'the codes\' 1 - cos shape');
  for (let i = 0; i < 30; i++) s.step(1 / 30);
  assert(Math.abs(s.airGustAt(100 + 18.6 + 3, 100, g + 40).z - 15.24) < .05, 'carried with its air: 3 m on after a second');
  void ball; void low; void fr;
});

test('a 172 hands off in the codes\' design gust takes about Pratt\'s load factor, nose down as its tail meets it', () => {
  const calm = fly(downwind(), 6);
  const F = downwind(), p = F.rec.p;
  F.s.airGust({ kind: 'front', x: p.x + F.tx * 80, y: p.y + F.ty * 80, z: p.z, way: [F.tx, F.ty, 0], dir: [0, 0, 1], U: 15.24, H: 18.6 });
  const b = F.rec.b, m = b.m, Sw = 16.17, rho0 = 1.225, rho = b.rho, V = b.tas, Ve = V * Math.sqrt(rho / rho0), a = 4.8, c = 1.49;
  const mu = 2 * (m * 9.81 / Sw) / (rho * c * a * 9.81), Kg = 0.88 * mu / (5.3 + mu), dn = rho0 * 15.24 * Ve * a * Kg / (2 * m * 9.81 / Sw);
  const hit = fly(F, 6);
  const got = most(hit, 'nz') - 1, dive = least(hit, 'th') - least(calm, 'th');
  console.log('  ' + (V / 0.514444).toFixed(0) + ' kt, ' + m.toFixed(0) + ' kg: Pratt ' + dn.toFixed(2) + ' g more, the battle\'s ' + got.toFixed(2) + ' (calm at most ' + (most(calm, 'nz') - 1).toFixed(2) + '); its nose ' + dive.toFixed(1) + ' deg lower than in calm air; then ' + least(hit, 'nz').toFixed(2) + ' g');
  assert(got > .6 * dn && got < 1.6 * dn, 'about Pratt\'s');
  assert(dive < -3, 'the tail lifted after the wing: the nose goes down');
});

test('a ball of rising air under one wing banks it away from that wing', () => {
  const bank = (side) => {
    const F = downwind(), p = F.rec.p, k = side * 4.5;
    /* (the battle's right of the track (tx, ty) is (-ty, tx)) */
    F.s.airGust({ kind: 'puff', x: p.x + F.tx * 80 - F.ty * k, y: p.y + F.ty * 80 + F.tx * k, z: p.z, R: 6, dir: [0, 0, 1], U: 8, rise: 0, hold: 30, fall: 0, carry: [0, 0, 0] });
    const r = fly(F, 5);
    return Math.abs(most(r, 'ph')) > Math.abs(least(r, 'ph')) ? most(r, 'ph') : least(r, 'ph');
  };
  const calm = fly(downwind(), 5), c = Math.abs(most(calm, 'ph')) > Math.abs(least(calm, 'ph')) ? most(calm, 'ph') : least(calm, 'ph');
  const L = bank(-1), R = bank(1);
  console.log('  bank at most: calm ' + c.toFixed(1) + ' deg; under the left wing ' + L.toFixed(1) + ', under the right ' + R.toFixed(1) + ' (+ is the right wing down)');
  assert(L > c + 4, 'the left wing lifted: it banks right');
  assert(R < c - 2, 'the right wing lifted: it banks left');
});

test('a push down on the left of its tailplane raises its nose and drops its left wing', () => {
  const calm = fly(downwind(), 4);
  const F = downwind(), at = IN.partAt(F.rec, 'left tailplane');
  assert(at && at[0] < -4 && at[1] < 0, 'the left tailplane, aft and to the left: ' + at);
  W.load(F.rec.b, at, [0, 0, -2000], F.s.time + .5, .5, true);
  const r = fly(F, 4);
  console.log('  2 kN down on the left tailplane for half a second: pitch to ' + most(r, 'th').toFixed(1) + ' deg (calm ' + most(calm, 'th').toFixed(1) + '), ' + most(r, 'nz').toFixed(2) + ' g, bank to ' + least(r, 'ph').toFixed(1) + ' (calm ' + least(calm, 'ph').toFixed(1) + ')');
  assert(most(r, 'th') > most(calm, 'th') + 3, 'nose up');
  assert(least(r, 'ph') < least(calm, 'ph') - 1, 'its left wing down');
});

test('the instructor\'s plan puts a gust ahead of it and a push on a part of it', () => {
  const F = downwind(), s = F.s, r = F.rec, p = r.p;
  IN.planAir(s, r, 'gust', { kind: 'front', U: 15.24, size: 37, way: 'up', where: 'ahead' }, 'now');
  const ev = s.airEvents && s.airEvents[0];
  assert(ev && ev.kind === 'front', 'a front in the air');
  const ahead = (ev.x - p.x) * F.tx + (ev.y - p.y) * F.ty;
  assert(ahead > 30 && ahead < 120, 'ahead on its path, where it will be a second and a half on: ' + ahead.toFixed(0) + ' m');
  IN.planAir(s, r, 'push', { part: 'right wing tip', N: 1000, way: 'up', secs: 1 }, 'after', 2);
  assert(!(r.b.loads && r.b.loads.length), 'not before its moment');
  for (let i = 0; i < 90; i++) s.step(1 / 30);
  assert(r.b.loads && r.b.loads.length === 1 && r.b.loads[0].at[1] > 4, 'on the right wing tip at its moment');
  console.log('  the front ' + ahead.toFixed(0) + ' m ahead; the push on the right wing tip at ' + r.b.loads[0].t0.toFixed(1) + ' s');
});

test('a gust near the ground blows the smoke', () => {
  const geo = { groundAt: () => 0, roofedAt: () => false, solidsIn: () => [], solidity: () => 1 };
  const run = (gust) => {
    S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 4 };
    const s = new S(4); s.wind = { x: 0, y: 0 };
    const F = s.smokeField = Field.create(240, 240, geo);
    for (let k = 0; k < 9; k++) Field.inject(F, 118 + (k % 3), 118 + Math.floor(k / 3), 0, 40);
    if (gust) s.airGust({ kind: 'puff', box: [30, 30, 10], edge: 4, x: 120, y: 120, z: s.heightAt(120, 120), U: 4, dir: [1, 0, 0], rise: 0, hold: 10, fall: 0, carry: [0, 0, 0] });
    const air = CinderSmoke.airOf(s);
    for (let i = 0; i < 20; i++) { Field.step(F, .1, air); s.time += .1; }
    let m = 0, mx = 0; Field.eachBlock(F, 1, (x, y, L, sm) => { m += sm; mx += sm * x; });
    return mx / m;
  };
  const still = run(false), blown = run(true);
  console.log('  the cloud\'s middle after 2 s: ' + (still - 120).toFixed(1) + ' m in still air, ' + (blown - 120).toFixed(1) + ' m in a 4 m/s gust along x');
  assert(blown > still + 3, 'blown along with it');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

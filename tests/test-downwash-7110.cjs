/* Downwash 7.110: the air a helicopter's rotor drives down, the dust it lifts, and the pilot in it. Shape and direction:
   - the wash is a wall jet carrying the rotor's thrust: held at twice the induced velocity where the column turns, then
     slower and thicker as it goes out, its momentum along the ground most of the thrust
   - it is in the battle's one air for everyone but the aircraft making it
   - the smoke field carries it: a cloud put by a hovering rotor is blown out from it
   - over dry bare ground it lifts dust into the field and the pilot loses the ground; over grass far less; switched off,
     none
   - a pilot who cannot see the ground does not feel a slow drift; a trained one plans a dust landing on ground he can
     see will give dust, an untrained one does not
   node tests/test-downwash-7110.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, D = CinderDownwash, WASH = S.rotorWashModel, FM = S.rotorFlownModel, Field = CinderSmokeField;
const tests = []; const test = (n, f) => tests.push([n, f]);
const run = (s, t, stop) => { const n = Math.round(t * 30); for (let i = 0; i < n; i++) { s.step(1 / 30); if (stop && stop(s)) return true; } return false; };

/* open ground with nobody fighting on it: every man one of ours, at the edge */
function ground(biome, seed) {
  S.settings = { mode: 'battle', mapSize: 240, biome, seed };
  const s = new S(seed); s.setAutoplay(true);
  for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
  return s;
}
/* an H-60 held in a hover over a spot */
function hover(s, H) {
  const at = s.rotorSpot({ x: 120, y: 120 }, CinderRotors.TYPES.h60, 150);
  const h = s.rotorMake('h60', 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'TEST 1' });
  s.rotorHover(h, at, H, { heading: 0 });
  run(s, 12, () => h.state === 'HOVER' && Math.abs(h.h - H) < .5 && s.time > 6);
  return { h, at };
}

test('the wash is a wall jet carrying the thrust: held at 2 vi where it turns, then slower and thicker going out', () => {
  const s = ground('arid', 3), { h } = hover(s, 5);
  const W = s.rotorWash.list.find(w => w.id === h.id), o = [0, 0];
  assert(W, 'its wash is in the battle');
  D.jetAt(W, W.R * 1.2, o); const near = o[0];
  assert(Math.abs(near - 2 * W.vi * Math.sqrt(W.share)) < 1e-9, 'held at twice the induced velocity where the column turns: ' + near.toFixed(1));
  const u = [], d = [];
  for (const r of [20, 30, 45, 70]) { D.jetAt(W, r, o); u.push(o[0]); d.push(o[1]); }
  assert(u.every((v, i) => i === 0 || v < u[i - 1]) && d.every((v, i) => i === 0 || v > d[i - 1]), 'slower and thicker going out');
  /* its momentum along the ground at 4 radii: 2 pi r rho Um^2 delta, times the profile's integral of f^2 */
  let f2 = 0; for (let e = .0005; e < 6; e += .001) f2 += D.profile(e) ** 2 * .001;
  const r = 4 * W.R; D.jetAt(W, r, o);
  const M = 2 * Math.PI * r * W.rho * o[0] * o[0] * o[1] * f2;
  console.log('  ' + (W.T / 1000).toFixed(1) + ' kN thrust; ' + near.toFixed(1) + ' m/s at its tip; at 20, 30, 45, 70 m ' + u.map(v => v.toFixed(1)).join(', ') + ' m/s; momentum along the ground at 4 radii ' + (M / W.M).toFixed(2) + ' of its jet');
  assert(M / W.M > .6 && M / W.M < 1.05, 'most of the thrust runs along the ground: ' + (M / W.M).toFixed(2));
});

test('it is in the battle\'s one air for everyone but the aircraft making it', () => {
  const s = ground('arid', 3), { h, at } = hover(s, 5);
  const w = s.windAt(at.x + 16, at.y, .3, s.time), base = Math.hypot(s.wind.x, s.wind.y);
  assert(w.x > 10 + base, 'outward along the ground 16 m off: ' + w.x.toFixed(1) + ' m/s');
  WASH.except = h.id;
  const own = s.windAt(at.x + 16, at.y, .3, s.time);
  WASH.except = null;
  assert(Math.abs(own.x) < base + 1, 'not in the air its own pilot flies through: ' + own.x.toFixed(1));
});

test('the smoke field carries it: a cloud by a hovering rotor is blown out from it', () => {
  const geo = { groundAt: () => 0, roofedAt: () => false, solidsIn: () => [], solidity: () => 1 };
  const cloud = (flows) => {
    const F = Field.create(200, 200, geo);
    for (let k = 0; k < 9; k++) Field.inject(F, 108 + (k % 3), 98 + Math.floor(k / 3), 0, 40);
    const air = { wx: 0, wy: 0, z0: .1, night: false };
    const s0 = { list: [{ id: 1, x: 100, y: 100, R: 8.18, H: 8, c: 400, dk: .09, vi: 12.8, fallV: 19, cap: 25.6, reach: 140, T: 84000, M: 84000, rho: 1.225, share: 1 }] };
    if (flows) D.airFlows({ rotorWash: s0 }, air);
    for (let i = 0; i < 20; i++) Field.step(F, .1, air);
    let m = 0, mx = 0;
    Field.eachBlock(F, 1, (x, y, L, sm) => { m += sm; mx += sm * x; });
    return mx / m;
  };
  const still = cloud(false), blown = cloud(true);
  console.log('  its middle 9 m from the rotor\'s: ' + (still - 100).toFixed(1) + ' m in still air, ' + (blown - 100).toFixed(1) + ' m in the wash, after 2 s');
  assert(blown > still + 10, 'blown out from the rotor');
});

test('over dry bare ground it lifts dust and the pilot loses the ground; over grass far less; off, none', () => {
  const s = ground('arid', 3), { h, at } = hover(s, 5);
  const tot = Field.total(s.smokeField), dusty = D.dustOf(s, at.x + 20, at.y);
  const eye = { x: h.x + 2.2, y: h.y, z: s.heightAt(h.x, h.y) + h.h + 1.6 }, g = s.heightAt(h.x + 20, h.y);
  const tau = Field.depth(s.smokeField, eye.x, eye.y, eye.z, h.x + 20, h.y, g);
  const lost = Math.log(.3 / .02);
  console.log('  ' + tot.toFixed(0) + ' m2 of dust in the air; the pilot\'s look at the ground 20 m ahead ' + tau.toFixed(1) + ' deep (lost at ' + lost.toFixed(1) + ')');
  assert(tot > 1000 && tau > lost, 'a brownout over dry ground');
  /* the same ground under grass: its soil feels a fraction of the friction, and gives by the cube of it */
  const sg = ground('summer', 3), grassy = [];
  for (let x = 20; x < 220; x += 8) for (let y = 20; y < 220; y += 8) { const sw = sg.swardAt(x, y); if (sw && sw.height > .3) grassy.push(D.dustOf(sg, x, y)); }
  const mean = grassy.reduce((a, v) => a + v, 0) / grassy.length;
  assert(grassy.length > 20 && mean < dusty / 5, 'a meadow gives under a fifth of dry earth: ' + mean.toFixed(3) + ' against ' + dusty.toFixed(2));
  const was = WASH.on; WASH.on = false;
  try { const so = ground('arid', 3); hover(so, 5); assert(!so.smokeField || Field.total(so.smokeField) === 0, 'off, no dust'); }
  finally { WASH.on = was; }
});

test('a pilot blind in his dust does not feel a slow drift; a trained one plans a dust landing there, an untrained one does not', () => {
  const plan = (skill) => {
    const s = ground('arid', 3), spot = s.rotorSpot({ x: 120, y: 120 }, CinderRotors.TYPES.h60, 150);
    const h = s.rotorMake('h60', 0, { x: spot.x - 600, y: spot.y, h: 60, speed: 30, angle: 0, state: 'ENROUTE', callsign: 'TEST ' + skill });
    h.skill = skill;
    s.rotorFly(h, [{ x: spot.x - 200, y: spot.y, h: 40 }, { x: spot.x, y: spot.y }], 'land', { lz: spot, task: 'land' });
    let dust = null, blind = 0, err = 0;
    run(s, 120, () => {
      if (h.ap && dust == null) dust = !!h.ap.dust;
      const K = h.sense;
      if (K && K.t === s.time && K.seen < 1 && h.state === 'APPROACH') { blind += 1 / 30; err = Math.max(err, Math.hypot(K.vx - h.fm.vx, K.vy - h.fm.vy)); }
      return h.state === 'LANDED' || h.state === 'DOWN';
    });
    return { dust, blind, err, state: h.state };
  };
  const novice = plan(.2), trained = plan(.8);
  console.log('  untrained: ' + (novice.dust ? 'dust landing' : 'a hover first') + ', ' + novice.blind.toFixed(1) + ' s blind, his drift misread by up to ' + novice.err.toFixed(2) + ' m/s; trained: ' + (trained.dust ? 'dust landing' : 'a hover first') + ', ' + trained.blind.toFixed(1) + ' s blind');
  assert(novice.dust === false && trained.dust === true, 'the trained pilot plans a dust landing, the untrained a hover');
  assert(novice.blind > 0 && novice.err > .05, 'blind, his sense of his drift departs from the truth: ' + novice.err.toFixed(2));
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

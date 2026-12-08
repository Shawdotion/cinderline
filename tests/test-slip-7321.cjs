/* What a slip costs 7.321: shapes and directions. On the woodland battle's damp meadow bank (22 degrees) a boot's end is
   kicked into the loam and stands on a flatter step; a man keeps fewer sigmas there under fire than calm, and goes quicker on
   his feet; calm he puts his hands down going down it; on the pass in February, where a slide would take him off a crag, he
   keeps more than 7.282's three; off, 7.320's footing.  node tests/test-slip-7321.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(GAME + '/' + f); }
for (const f of ['atlas-time.js', 'atlas-place.js']) require(GAME + '/' + f);
const S = CinderSim.Simulation, SM = S.steepModel, AP = S.atlasPlace, T = globalThis.CinderAtlasTime;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0,
  factions: ['coalition', 'federation'], environment: 'woodland', mode: 'battle', mapSize: 1000, squads: 3, armour: 'full', transport: 'none', fireSupport: 'none' };
const s = new S(2); s.setAutoplay(true); for (let i = 0; i < 30; i++) s.step(1 / 30);
s.thinkUnit = function () {};
const fallOf = (sim, x, y) => { const H = (a, b) => sim.heightAt(a, b), gx = (H(x + 1, y) - H(x - 1, y)) / 2, gy = (H(x, y + 1) - H(x, y - 1)) / 2; return { gx, gy, f: Math.hypot(gx, gy) }; };
/* ALPHA's ground: the roadside ditch's bank, 21.9 degrees of meadow, damp (wet 0.5) */
const X = 719.5, Y = 337, F = fallOf(s, X, Y), dx = -F.gx / F.f, dy = -F.gy / F.f;   // (dx, dy) down the fall line
const u = s.units.find((v) => v.alive && !v.vehicle && v.team === 0);
/* his footing read as the battle reads it, going (hx, hy), calm or feeling a hurt-rate of felt a second */
const read = (hx, hy, felt) => {
  u.x = X; u.y = Y; u._foot = undefined; u.path = [{ x: X + hx * 6, y: Y + hy * 6 }]; u._pw = u._pr = u.posture = 'stand';
  u._handsHeld = u._handsHeld || {}; u._handsHeld.long = 'hand';
  u.mind = felt ? { at: s.time, felt } : undefined;
  return { ...S.steepRead(s, u) };
};

ok('kicked in: his heel goes centimetres into the damp loam going down, and the step he stands on is flatter; off, 2 mm', () => {
  u.x = X; u.y = Y; u._foot = undefined;
  const on = { ...s.footHold(u, dx, dy, SM.vMin, false) };
  const across = { ...s.footHold(u, -dy, dx, SM.vMin, false) };
  SM.kick.on = false; const off = { ...s.footHold(u, dx, dy, SM.vMin, false) }; SM.kick.on = true;
  console.log('     down: print ' + (on.z * 1000).toFixed(1) + ' mm, slope under his sole ' + on.tanS.toFixed(3) + ' of ' + on.tan.toFixed(3) +
    '; across: ' + (across.z * 1000).toFixed(1) + ' mm, ' + across.tanS.toFixed(3) + '; off: ' + (off.z * 1000).toFixed(1) + ' mm');
  assert.ok(on.z > 0.015 && on.z < 0.06, 'a heel kicked in goes 1.5 to 6 cm');
  assert.ok(on.tanS < on.tan - 0.05, 'and stands on a flatter step');
  assert.ok(across.z < on.z && across.tanS < on.tanS, 'across: the long edge goes in less, but over the sole\'s narrow width it levels more');
  assert.ok(off.z < 0.005, 'off: the sole laid flat on the loam, a few millimetres');
});

ok('what a slip costs: under fire he keeps fewer sigmas than calm and goes down quicker on his feet; calm his hands go down', () => {
  const calm = read(dx, dy, 0), fire = read(dx, dy, 0.5);
  console.log('     calm: ' + calm.mode + ', his feet keep ' + calm.k.toFixed(2) + ' sigmas, ' + calm.v.toFixed(2) + ' m/s (a slip ' + (calm.cx.C).toFixed(3) + ' men, a second ' + calm.cx.w.toExponential(1) + ')' +
    '; under fire: ' + fire.mode + ', ' + fire.k.toFixed(2) + ' sigmas, ' + fire.v.toFixed(2) + ' m/s');
  assert.ok(fire.k < calm.k, 'under fire the margin is thinner');
  assert.equal(calm.mode, 'hands', 'calm, a hand on a damp bank costs less than a crawl on his feet');
  assert.equal(fire.mode, 'walk', 'under fire his feet cost less');
  assert.ok(fire.v > calm.v, 'and he goes quicker');
  assert.ok(calm.cx.harm === 0 && calm.cx.len < 2, 'a slip on the bank is a sit-down at its foot: no harm, a short slide');
});

ok('above a crag: where a slide would carry him off a lip he keeps more than three sigmas', () => {
  const rec = AP.record({ x: -45, y: -427, land: 'vir', name: 'the pass' }, T.t(2026, 2, 18, 13, 30, 2), { 0: { army: 'coalition' }, 1: { army: 'federation' } }, 'shaped', {});
  const was = S.settings;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 3, mapSize: 2000,
    armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, atlas: rec };
  const p = new S(61941968); p.setAutoplay(true); for (let i = 0; i < 30; i++) p.step(1 / 30);
  S.settings = was;
  p.thinkUnit = function () {};
  const m = p.units.find((v) => v.alive && !v.vehicle && v.team === 0);
  const Fp = fallOf(p, 96, 40);
  m.x = 96; m.y = 40; m._foot = undefined; m.mind = undefined; m._pw = m._pr = m.posture = 'stand';
  const hx = -Fp.gy / Fp.f, hy = Fp.gx / Fp.f, cx = S.slipCost(p, m, hx, hy), R = { ...p.footHold(m, hx, hy, SM.vMin, false, cx) };
  console.log('     ' + (Math.atan(Fp.f) * 57.3).toFixed(0) + ' degrees of snow on the pass: a slide ' + cx.len.toFixed(0) + ' m, ' + (cx.lip ? 'off a lip' : 'unchecked') +
    ', harm ' + cx.harm.toFixed(2) + ' of a man; he keeps ' + R.k.toFixed(2) + ' sigmas');
  assert.ok(cx.harm > 0.5, 'a slide there would hurt him badly');
  assert.ok(R.k > SM.keep, 'and he keeps more than 7.282\'s three');
});

ok('off: three sigmas, no print in soil, and his hands chosen by his slowest step (7.320)', () => {
  SM.kick.on = false; SM.cost.on = false;
  try {
    const r = read(dx, dy, 0.5);
    assert.equal(r.k, SM.keep);
    assert.equal(r.mode, 'hands', 'under fire or not, 7.320 put his hands down on this bank');
  } finally { SM.kick.on = true; SM.cost.on = true; }
});
console.log(n + ' passed');

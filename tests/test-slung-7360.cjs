/* Slung 7.360: shapes and directions. A skier's rifle goes onto his back, his hands to his poles, where that saves him more
   on his way than slinging it and taking it up again cost him: weighed in the seconds of his way (oversnow.ts sling), not
   in its metres. Up a slope his skins will not hold, 20 m of way is minutes of skin track and he slings it; 10 m on the
   level is a few seconds and he keeps it in his hands.  node tests/test-slung-7360.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(GAME + '/' + f); }
for (const f of ['atlas-time.js', 'atlas-place.js']) require(GAME + '/' + f);
const S = CinderSim.Simulation, AP = S.atlasPlace, T = globalThis.CinderAtlasTime, SK = S.snowKitModel;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };
/* the atlas pass in February, as test-oversnow-7281 raises it: 1.9 m of snow, nobody thinking for himself */
const raise = () => {
  const rec = AP.record({ x: -45, y: -427, land: 'vir', name: 'the pass' }, T.t(2026, 2, 18, 13, 30, 2), { 0: { army: 'coalition' }, 1: { army: 'federation' } }, 'shaped', {});
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 3, mapSize: 2000,
    armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, atlas: rec };
  const c = new S(61941968); c.setAutoplay(true); for (let i = 0; i < 30; i++) c.step(1 / 30);
  c.thinkUnit = function () {}; for (const v of c.units) if (v.alive) { v.roe = 'hold'; v.path = []; }
  return c;
};
/* the first place whose ground falls between lo and hi (tan) for 24 m along its fall line, in snow; [x, y, nx, ny] */
const find = (c, lo, hi) => {
  const H = (x, y) => c.heightAt(x, y), grad = (x, y) => [(H(x + 1, y) - H(x - 1, y)) / 2, (H(x, y + 1) - H(x, y - 1)) / 2];
  for (let y = 100; y < 1900; y += 13) for (let x = 100; x < 1900; x += 13) {
    const [gx, gy] = grad(x, y), f = Math.hypot(gx, gy); if (f < lo || f > hi || !((S.snowFieldAt(c.snow, x, y) || 0) > .5)) continue;
    const nx = f > 1e-3 ? gx / f : 1, ny = f > 1e-3 ? gy / f : 0; let good = true;
    for (let t = 0; t <= 24 && good; t += 2) { const [ax, ay] = grad(x + nx * t, y + ny * t), ff = Math.hypot(ax, ay); if (ff < lo || ff > hi) good = false; }
    if (good) return [x, y, nx, ny];
  }
  return null;
};
/* one skier on skins, his rifle in his hands, sent d metres up the fall line (or along it on the level); 40 s */
const climb = (lo, hi, d) => {
  const c = raise(), at = find(c, lo, hi); assert.ok(at, 'no such ground on the pass');
  const u = c.units.find(v => v.alive && v.team === 0 && v.snowKit && v.snowKit.kind === 'ski'), k = u.snowKit;
  u.posture = 'stand'; u.stanceOrder = 'stand'; u.x = at[0]; u.y = at[1]; k.worn = true; k.skins = true; k.at = -99;
  const goal = { x: at[0] + at[2] * d, y: at[1] + at[3] * d }; u.path = [goal];
  if (c.rebuildSpatial) c.rebuildSpatial();
  const s0 = SK.stats.slings; let held = 0, steps = 0;
  for (let i = 0; i < 40 * 30; i++) { if (!u.path || !u.path.length) u.path = [goal]; c.step(1 / 30); steps++; if (!u._handsHeld || u._handsHeld.long === 'hand') held++; }
  return { u, slings: SK.stats.slings - s0, back: !!(u._handsHeld && u._handsHeld.long === 'back'), held: held / steps, f: Math.hypot(at[2], at[3]) };
};

ok('20 m of way up a slope his skins will not hold: under the 25 m he stops for kit, and he slings his rifle', () => {
  const r = climb(.5, .62, 20);
  console.log('  ' + r.slings + ' sling(s), his rifle ' + (r.back ? 'on his back' : 'in his hands') + ', in his hands ' + (100 * r.held).toFixed(0) + ' % of 40 s');
  assert.ok(20 < SK.run, 'the way is not under SK.run');
  assert.ok(r.slings >= 1 && r.back, 'he kept it in his hands');
  assert.ok(r.held < .5, 'in his hands ' + r.held);
});
ok('10 m of way on the level (under 4.6 degrees): a few seconds, and his rifle stays in his hands', () => {
  const r = climb(0, .08, 10);
  console.log('  ' + r.slings + ' sling(s), his rifle ' + (r.back ? 'on his back' : 'in his hands'));
  assert.equal(r.slings, 0, 'slung it for 10 m of level');
  assert.ok(!r.back, 'on his back');
});
console.log('all ' + n + ' passed');

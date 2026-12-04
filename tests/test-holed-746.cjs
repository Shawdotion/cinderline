/* Holed: the sea into a ship through her holes, compartment by compartment, from her own lines.

   Shape and direction: that a hole under her waterline fills its compartment at the orifice's rate at first and she
   settles by the water over her waterplane; that the water free to run in a hold costs her the metacentric height the
   textbook's rho mu i / displacement gives (within a fifth), where the same water fixed would not; that her damage
   control's counter-flooding takes most of a wing hit's list away; that four charges along one side, nobody fighting
   them, list her past 25 degrees, her captain orders her abandoned, and she capsizes; and that the page's changed
   scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, HM = S.holedModel, CH = S.chassisModel, G = S.gunneryModel;
function sea(cls, cargoT, seed) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force: 0, hours: 1, swell: 'none', from: 0, size: 3000, ships: [{ cls, heading: 90, x: 1500, y: 1500, speed: 0.01, cargoT: cargoT || 0 }] } };
  const s = new S(seed || 5); s.setAutoplay(true);
  const v = s._ships[0]; run(s, 20);
  return { s, v };
}
const run = (s, secs) => { for (let i = 0; i < Math.round(secs * 30); i++) s.step(1 / 30); };
const heel = (v) => Math.atan2(v._ch.R[7], v._ch.R[8]);

test('A hole under her waterline fills its compartment at the orifice\'s rate, and she settles by the water over her waterplane', () => {
  HM.dc = false;
  try {
    const { s, v } = sea('battleship');
    const z0 = v._ch.pz;
    s.chargeOnHull(v, 300, 0, 1, 4);
    const F = v.flood, h = F.holes[0];
    run(s, 1 / 30);
    const w1 = F.water * 30, want = HM.CD * h.A * Math.sqrt(2 * 9.81 * 4);
    assert.ok(Math.abs(w1 - want) < 0.25 * want, 'first inflow ' + w1.toFixed(0) + ' m3/s, Cd A sqrt(2gh) ' + want.toFixed(0));
    run(s, 120);
    const sink = z0 - v._ch.pz, Awp = 0.71 * 250 * 34, by = F.water / Awp;
    assert.ok(F.water > 1000 && Math.abs(sink - by) < 0.15 * by, 'settled ' + sink.toFixed(2) + ' m with ' + F.water.toFixed(0) + ' m3 in her, V/Awp ' + by.toFixed(2));
  } finally { HM.dc = true; }
});

test('Water free to run in a hold costs her the textbook\'s rho mu i / displacement; the same water fixed does not', () => {
  const heelUnder = (mode) => {
    const { s, v } = sea('freighter', 7000, 5), F = HM.floodOf(s, v), c = F.comps[5], b = v._ch, M = 2e7, W = [0, 0, 0];
    c.V = 0.4 * c.perm * c.Vfull; HM.level(b, F.H, c); F.water = c.V;
    const solid = mode === 'solid' ? { m: 1025 * c.V, x: c.cx, y: c.cy, z: c.cz } : null;
    if (solid) { c.V = 0; F.water = 0; }
    CH.force('test.heel', (sim, bb, vv) => {
      if (vv !== v) return;
      for (const sd of [-1, 1]) { G.hullToWorld(bb, 0, sd * 10, 8, W); CH.api.addAt(bb, W[0], W[1], W[2], 0, 0, sd * M / 20); }
      if (solid) { G.hullToWorld(bb, solid.x, solid.y, solid.z, W); CH.api.addAt(bb, W[0], W[1], W[2], 0, 0, -solid.m * 9.81); }
    });
    let sum = 0, k = 0;
    for (let i = 0; i < 30 * 200; i++) { s.step(1 / 30); if (i > 30 * 100) { sum += heel(v); k++; } }
    CH.force('test.heel', () => {});
    const mass = v.hull.m + 1025 * 0.4 * c.perm * c.Vfull;
    return { GM: M / (mass * 9.81 * Math.tan(Math.abs(sum / k))), c, F, b, mass };
  };
  const free = heelUnder('free'), fixed = heelUnder('solid'), c = free.c, H = free.F.H;
  HM.level(free.b, H, c);
  let i = 0;
  for (let k = 0; k < c.sts.length; k += 2) {
    const st = H.st[c.sts[k]], w = c.sts[k + 1], z = c.L - (free.b.pz - free.b.cgz);
    const hb = z <= H.T ? st.yw * (1 - Math.pow(Math.max(0, Math.min(1, (H.T - z) / Math.max(0.01, H.T - st.zk))), st.q)) : st.yw;
    i += Math.pow(2 * hb, 3) / 12 * w;
  }
  const want = 1025 * c.perm * i / free.mass, got = fixed.GM - free.GM;
  assert.ok(got > 0 && Math.abs(got - want) < 0.2 * want, 'free surface ' + got.toFixed(3) + ' m, rho mu i / mass ' + want.toFixed(3));
});

test('Her damage control counter-floods a wing hit\'s list away', () => {
  const listAfter = (dc) => {
    HM.dc = dc;
    try { const { s, v } = sea('battleship', 0, 7); s.chargeOnHull(v, 300, 0, 1, 4); run(s, 180); return Math.abs(heel(v)) * 57.3; } finally { HM.dc = true; }
  };
  const without = listAfter(false), withDC = listAfter(true);
  assert.ok(without > 1.5 && withDC < 0.5 * without, 'list ' + without.toFixed(2) + ' deg left alone, ' + withDC.toFixed(2) + ' with her damage control');
});

test('Four charges along one side, nobody fighting them: past 25 degrees, abandoned, capsized', () => {
  HM.dc = false;
  try {
    const { s, v } = sea('battleship', 0, 9);
    for (const a of [0, 0.12, -0.12, 0.24]) s.chargeOnHull(v, 300, a, 1, 4);
    let most = 0;
    for (let t = 0; t < 600 && most < 100; t += 10) { run(s, 10); most = Math.max(most, Math.abs(heel(v)) * 57.3); }
    assert.ok(v.flood.abandonAt != null, 'her captain ordered her abandoned');
    assert.ok(most > 90, 'she went over: ' + most.toFixed(0) + ' deg');
  } finally { HM.dc = true; }
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['holed.js', 'gunnery.js', 'hull.js', 'atsea-ui.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');

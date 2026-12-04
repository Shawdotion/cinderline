/* Open water 7.39: the sea's waves (waves.ts) and hulls on them (hull.ts).

   Shape and direction, not golden numbers: that a wave's length and speed follow from its period (deep water's
   omega^2 = g k, and slower over a bottom), that a wind sea grows with its fetch and the time the wind has blown and no
   higher than that wind can raise, that the battle's sum of waves has the height it was asked for about the water's own
   level, and is the same sea for the same seed; that a beach landing's chosen sea is a real swell the battle has; that each
   class's lines fill its block and float at the draught the world's ship model gives, upright with a positive righting arm;
   that a ship in still water stays put at her draught on her course, rolls more beam on to a force 6 sea than head on and
   loses more speed head on, and turns hard over in a few of her lengths; and that the page's new and changed scripts
   compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const W = CinderWaves, S = CinderSim.Simulation, HU = S.hullModel, SH = CinderShips, TAU = 2 * Math.PI;

test('A wave\'s length and speed follow from its period, and a bottom slows it', () => {
  const k = W.k(TAU / 10), L = TAU / k;
  assert.ok(Math.abs(L - 156.1) < 1, 'a 10 s wave in deep water is 156 m long: ' + L.toFixed(1));
  assert.ok(Math.abs(W.cg(TAU / 10) - 7.8) < 0.1, 'its energy goes at half its crests\' 15.6 m/s');
  assert.ok(TAU / W.k(TAU / 10, 20) < L * 0.85, 'over 20 m of water it is shorter (slower)');
});

test('A wind sea grows with fetch and time, and no higher than the wind can raise', () => {
  const a = W.windSea(10, 30, 48), b = W.windSea(10, 300, 48), c = W.windSea(10, 300, 3), full = W.windSea(10, 5000, 500);
  assert.ok(a.Hs < b.Hs && c.Hs < b.Hs, 'more fetch, more time: a higher sea ' + [a.Hs, b.Hs, c.Hs].map((x) => x.toFixed(2)).join(' '));
  assert.ok(Math.abs(full.Hs - 0.243 * 100 / 9.81) < 0.01 && full.by === 'full', 'fully grown at 10 m/s: 2.48 m');
  assert.ok(c.by === 'duration' && a.by === 'fetch', 'held by the time, and by the fetch');
});

test('The battle\'s sum of waves has the height asked for, about the water\'s level, the same for the same seed', () => {
  const s = W.windSea(13, 600, 48), parts = [{ kind: 'wind', Hs: s.Hs, Tp: s.Tp, gamma: s.gamma, U: 13, dir: 0.3 }];
  const sea = W.make(parts, { seed: 7, U: 13 }), o = {};
  let m = 0, m2 = 0, N = 3000;
  for (let i = 0; i < N; i++) { W.surface(sea, (i * 37.13) % 900, (i * 91.7) % 900, (i % 50) * 3.1, o); m += o.z; m2 += o.z * o.z; }
  m /= N; const sd = Math.sqrt(m2 / N - m * m);
  assert.ok(Math.abs(4 * sd - s.Hs) < 0.06 * s.Hs, 'Hs ' + (4 * sd).toFixed(2) + ' against ' + s.Hs.toFixed(2));
  assert.ok(Math.abs(m) < 0.03 * s.Hs, 'about the water\'s level: mean ' + m.toFixed(3));
  const again = W.make(parts, { seed: 7, U: 13 }), other = W.make(parts, { seed: 8, U: 13 });
  assert.equal(W.surface(again, 10, 20, 5, {}).z, W.surface(sea, 10, 20, 5, {}).z, 'the same seed, the same sea');
  assert.notEqual(W.surface(other, 10, 20, 5, {}).z, W.surface(sea, 10, 20, 5, {}).z, 'another seed, another sea');
});

test('A beach landing\'s chosen sea is a real swell the battle has', () => {
  const C = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'barren',
    mode: 'skirmish', scenario: 'landing', compactLayout: 'beach', mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'mortars', squads: 8, landingScale: 'battalion',
    landingPrep: { recon: true }, coast: 'wall', landingDoctrine: 'neptune', landingDefence: 'period', landingWeight: 'followon' };
  S.settings = C;
  const s = new S(3); s.setAutoplay(true);
  for (let i = 0; i < 10; i++) s.step(1 / 30);
  const b = s.waterBodies.find((q) => q.kind === 'sea'), want = S.landingSeas[s.landing.sea].swell.Hs;
  assert.ok(b && b.waves && b.waves.n > 0, 'the sea has its waves');
  assert.ok(b.waves.Hs >= want - 0.01, 'the ' + s.landing.sea + ' sea\'s swell is there: Hs ' + b.waves.Hs.toFixed(2));
  const o = {}, z0 = s.seaSurfaceAt(-150, 60, o).z;
  for (let i = 0; i < 60; i++) s.step(1 / 30);
  assert.notEqual(s.seaSurfaceAt(-150, 60, o).z, z0, 'the surface moves');
});

test('Each class\'s lines fill its block and float at the world\'s draught, upright, with a positive righting arm', () => {
  for (const key of Object.keys(HU.FORM)) {
    const H = HU.linesOf(key), C = SH.CLASSES[key], F = HU.FORM[key];
    const cb = HU.hydro(H, C.T).V / (C.L * C.B * C.T);
    assert.ok(Math.abs(cb - C.cb) < 0.03 * C.cb + 0.01, key + ': Cb ' + cb.toFixed(3) + ' against ' + C.cb);
    /* at her design loading (a merchant ship full: her deadweight less her stores), where the world's draught is exact; in
       ballast the lines float her deeper than the world's constant fullness says (finer sections up high): see UPDATE */
    /* (Boats away: a landing craft at hers, laden with what she was built to carry: her men or her vehicles) */
    const h = SH.hull(key, C.dwt ? 0.94 * C.dwt : (C.cap && C.cap.t) || 0), m = h.mass * 1000, T = HU.draught(H, m);
    assert.ok(Math.abs(T - h.T) < 0.04 * h.T, key + ': floats at ' + T.toFixed(2) + ' m, the world\'s ' + h.T.toFixed(2));
    const hy = HU.hydro(H, T), KG = F.KG * H.D, GM = hy.KB + hy.BMt - KG;
    assert.ok(GM > 0.3, key + ': GM ' + GM.toFixed(2));
    for (const a of [10, 20, 30, 40]) assert.ok(HU.gz(H, m, KG, a * Math.PI / 180) > 0, key + ': righting arm at ' + a + ' degrees');
  }
});

/* a ship alone at sea: AT SEA's window with one ship */
function atSea(cls, force, heading, secs, rudder) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force, hours: 24, swell: 'none', from: 247.5, size: 3000, ships: [{ cls, heading, cargoT: cls === 'freighter' ? 7000 : 0, x: 1500, y: 1500 }] } };
  const s = new S(7); s.setAutoplay(true);
  const v = s.vehicles.find((q) => q.ship);
  const roll = [], z = [];
  for (let i = 0; i < secs * 30; i++) {
    if (rudder && i === 300) v.helm.hand = rudder * Math.PI / 180;
    s.step(1 / 30);
    if (i > 300 && i % 10 === 0) { roll.push(v.roll); z.push(v.z); }
  }
  const b = v._ch, u = b.R[0] * b.vx + b.R[3] * b.vy;
  const rms = roll.length ? Math.sqrt(roll.reduce((p, q) => p + q * q, 0) / roll.length) : 0;
  return { s, v, u, rms, zmin: Math.min(...z), zmax: Math.max(...z) };
}

test('In still water a ship stays put at her draught, on her course, at her speed', () => {
  const r = atSea('freighter', 0, 90, 40);
  assert.ok(Math.abs(r.zmin + r.v.hull.T) < 0.05 && Math.abs(r.zmax + r.v.hull.T) < 0.05, 'her keel at her draught: ' + r.zmin.toFixed(3) + ' to ' + r.zmax.toFixed(3));
  assert.ok(Math.abs(r.v.roll) < 0.01 && Math.abs(r.v.pitch) < 0.01, 'upright and level');
  assert.ok(Math.abs(r.u / (1852 / 3600) - 13.5) < 0.6, 'her service speed: ' + (r.u / (1852 / 3600)).toFixed(2) + ' kn');
});

test('In a force 6 sea she rolls more beam on than head on, and loses more speed head on', () => {
  const head = atSea('freighter', 6, 247.5, 90), beam = atSea('freighter', 6, 157.5, 90);
  assert.ok(beam.rms > 2 * head.rms, 'roll rms beam ' + (beam.rms * 57.3).toFixed(1) + ' deg, head ' + (head.rms * 57.3).toFixed(1));
  assert.ok(head.u < beam.u, 'speed head on ' + (head.u / (1852 / 3600)).toFixed(1) + ' kn, beam on ' + (beam.u / (1852 / 3600)).toFixed(1));
});

test('Hard over she turns in a few of her lengths', () => {
  const r = atSea('freighter', 0, 90, 300, 35), b = r.v._ch;
  const u = Math.hypot(b.vx, b.vy), D = 2 * u / Math.abs(b.wz) / r.v.hull.H.L;
  assert.ok(D > 2.5 && D < 6.5, 'her turning circle\'s diameter, in her lengths: ' + D.toFixed(2));
});

test('The page\'s new and changed scripts compile', () => {
  for (const f of ['water.js', 'atsea-ui.js', 'play-hub.js', 'gl-world.js', 'waves.js', 'hull.js', 'atsea.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');

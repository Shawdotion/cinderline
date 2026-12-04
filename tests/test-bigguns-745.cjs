/* Big guns 7.45: a warship's guns laid by her men on a deck that moves, the plot and the spotter, shells through the
   battle's air, armour by De Marre's law.

   Shape and direction: that her guns leave close to their order in a rough beam sea and a broadside heels her by its
   kick; that her shells' range rises with elevation and their fall steepens with range, and a laid salvo falls about its
   aim; that the plot, the spotter and the bracket bring her salvos about an enemy steaming across her, and her captain
   turns when the salvos fall close; that the plate a shell gets through follows De Marre from the battle's own 7.62 mm
   figure, a belt holds at an angle and range where it fails square on at the muzzle, and a shell at her side meets her
   side; and that the page's changed scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, G = S.gunneryModel, SH = CinderShells;
function sea(force, ships, seed) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force, hours: 24, swell: 'none', from: 0, size: 4000, ships } };
  const s = new S(seed || 11); s.setAutoplay(true);
  return s;
}
const run = (s, secs) => { for (let i = 0; i < Math.round(secs * 30); i++) s.step(1 / 30); };

test('Her guns leave close to their order on a rolling deck, and a broadside heels her', () => {
  const s = sea(7, [{ cls: 'battleship', heading: 90, x: 2000, y: 2000, speed: 15 }]);
  const v = s._ships[0]; run(s, 40);
  const seen = new Set(); G.onLanded = null;
  const el = 10 * Math.PI / 180; s.layBattery(v, v.angle + Math.PI / 2, el);
  for (let k = 0; k < 10; k++) { s.callSalvo(v); for (let i = 0; i < 180; i++) { s.step(1 / 30); for (const o of s._seaShells || []) seen.add(o); } }
  const shots = [...seen];
  assert.ok(shots.length >= 12, 'salvos fired: ' + shots.length);
  const sd = Math.sqrt(shots.reduce((a, o) => a + ((o.el - el) / 0.001) ** 2, 0) / shots.length);
  let roll = 0; for (let i = 0; i < 30 * 15; i++) { s.step(1 / 30); roll = Math.max(roll, Math.abs(Math.asin(v._ch.R[7]))); }
  assert.ok(roll > 1 * Math.PI / 180, 'she rolls in a beam sea: ' + (roll * 57.3).toFixed(1) + ' deg');
  assert.ok(sd < 2.5, 'off the order by ' + sd.toFixed(2) + ' mil (rms)');
  /* the broadside, in calm water */
  const c = sea(1, [{ cls: 'battleship', heading: 90, x: 2000, y: 2000, speed: 1 }], 12), w = c._ships[0];
  run(c, 30); const B = G.batteryOf(c, w); c.layBattery(w, w.angle + Math.PI / 2, 5 * Math.PI / 180); run(c, 50);
  const h0 = Math.asin(w._ch.R[7]);
  for (const m of B.mounts) for (const g of m.guns) G.fireGun(c, w, w._ch, B, m, g, 0);
  let most = 0; for (let i = 0; i < 30 * 12; i++) { c.step(1 / 30); most = Math.max(most, Math.abs(Math.asin(w._ch.R[7]) - h0)); }
  assert.ok(most > 0.2 * Math.PI / 180 && most < 3 * Math.PI / 180, 'a broadside of nine heels her ' + (most * 57.3).toFixed(2) + ' deg');
});

test('Her shells go further for more elevation and fall steeper the further they go; a laid salvo falls about its aim', () => {
  const s = sea(3, [{ cls: 'battleship', heading: 90, x: 2000, y: 2000, speed: 0.1 }], 5);
  const T = G.tableOf(s, 'heavy');
  for (let i = 1; i < T.length; i++) assert.ok(T[i].r > T[i - 1].r, 'range rises with elevation at ' + (T[i].e * 57.3).toFixed(1));
  const a = G.fromTable(T, 10000), b = G.fromTable(T, 20000);
  assert.ok(T.find((r) => r.r > 20000).fall > T.find((r) => r.r > 10000).fall, 'steeper at 20 km than at 10');
  assert.ok(b.t > a.t, 'longer in flight');
  const v = s._ships[0]; run(s, 30);
  const B = G.batteryOf(s, v), b0 = v._ch, W = [0, 0, 0], mid = B.mounts.reduce((q, m) => q + m.x, 0) / B.mounts.length;
  G.hullToWorld(b0, mid, 0, B.mounts[0].z, W);
  const aim = { x: 2000 + 14000 * Math.cos(-0.6), y: 2000 + 14000 * Math.sin(-0.6), z: 0 }, met = SH.metOf(s, { kind: 'gun' }, { x: v.x, y: v.y });
  const sol = G.solve(s, v, 'heavy', W, [b0.vx, b0.vy, 0], aim, met);
  B.order = { az: sol.az, el: sol.e, range: sol.D, tof: sol.t, x: aim.x, y: aim.y, fx: W[0], fy: W[1], by: 'test' };
  const keep = G.direct; G.direct = null;
  const L = []; G.onLanded = (sim, o) => L.push(o);
  try { for (let k = 0; k < 6; k++) { s.callSalvo(v); run(s, 12); } run(s, 30); } finally { G.direct = keep; G.onLanded = null; }
  const ux = Math.cos(sol.az), uy = Math.sin(sol.az), mean = L.reduce((q, o) => q + (o.x - aim.x) * ux + (o.y - aim.y) * uy, 0) / L.length;
  assert.ok(L.length >= 10, 'shells fell: ' + L.length);
  assert.ok(Math.abs(mean) < 0.01 * 14000, 'their mean falls ' + mean.toFixed(0) + ' m along from the aim at 14 km');
});

test('Her plot and her spotter bring her salvos about an enemy crossing her, and the enemy turns for the fall of shot', () => {
  const a = 45 * Math.PI / 180, km = 16, bx = 2000, by = 2000;
  const s = sea(3, [{ cls: 'battleship', heading: 90, x: bx, y: by, speed: 18, team: 0 },
    { cls: 'battleship', heading: 180, x: bx + km * 1000 * Math.sin(a), y: by - km * 1000 * Math.cos(a), speed: 18, team: 1 }], 7);
  const [us, them] = s._ships;
  run(s, 240);
  const B = us.battery, P = B.plot, truth = Math.hypot(them._ch.vx, them._ch.vy);
  assert.ok(B.target === them.id, 'her director has the enemy');
  assert.ok(P.pts.length >= 6 && Math.abs(P.speed - truth) < 0.5 * truth, 'plotted ' + P.speed.toFixed(1) + ' m/s, truth ' + truth.toFixed(1));
  const calls = B.log.map((l) => l.call);
  assert.ok(calls.includes('OVER') || calls.includes('SHORT'), 'salvos spotted: ' + calls.join(' '));
  assert.ok(calls.includes('STRADDLE') || (them.holes || []).length > 0, 'the bracket closed on her: ' + calls.join(' '));
  assert.ok(them.helm.dodge && them.helm.dodge.at > 0, 'her captain turned for the fall of shot');
});

test('Armour by De Marre from the battle\'s own 7.62 mm; a belt holds at an angle that fails square on; a shell meets her side', () => {
  const N = SH.NATURE, ball = { mass: 0.012, cal: 0.00762 };
  assert.ok(Math.abs(G.penOf(ball, 800) - 0.010) < 1e-6, 'the anchor: 10 mm at 800 m/s');
  const muzzle = G.penOf(N.heavy, 790), far = G.penOf(N.heavy, 520);
  assert.ok(muzzle > 0.45 && muzzle < 0.55 && far < muzzle, 'the big shell: ' + (muzzle * 1000).toFixed(0) + ' mm at the muzzle, ' + (far * 1000).toFixed(0) + ' at 520 m/s');
  const belt = 0.33;
  assert.ok(G.penOf(N.heavy, 790) > belt && G.penOf(N.heavy, 620) < belt / Math.cos(46 * Math.PI / 180), 'through square on at the muzzle, held at 46 deg and 620 m/s');
  /* a shell flown at her side, level, at her waterline's height plus a metre */
  const s = sea(1, [{ cls: 'battleship', heading: 90, x: 2000, y: 2000, speed: 0.1 }], 3), v = s._ships[0];
  run(s, 20);
  assert.ok(Math.abs(CinderAir.groundAt(s, 2000, 2000)) < 1e-6, 'at sea the air stands on the water, not the seabed 60 m down');
  const b = v._ch, P0 = [0, 0, 0], P1 = [0, 0, 0];
  G.hullToWorld(b, 10, 60, 11.6, P0); G.hullToWorld(b, 10, 0, 11.6, P1);
  const o = { x: P1[0], y: P1[1], z: P1[2], vx: (P1[0] - P0[0]) * 10, vy: (P1[1] - P0[1]) * 10, vz: 0, nat: 'heavy', from: 'none', team: 1, t: 5, salvo: 0, done: false, hit: false, glanced: 0 };
  const met = G.meets(s, o, P0[0], P0[1], P0[2]);
  const h = v.holes[v.holes.length - 1];
  assert.ok(met && h && h.face === 'belt', 'met her belt: ' + JSON.stringify(h && { face: h.face, outcome: h.outcome }));
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['gl-world.js', 'atsea-ui.js', 'gunnery.js', 'hull.js', 'air.js', 'shells.js', 'atsea.js', 'smoke.js', 'smoke-look.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');

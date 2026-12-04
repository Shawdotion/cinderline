/* Broadside 7.50: a ship's guns shown as they fire: each barrel recoils and runs out by the battle's one recoil model
   (gunlay.ts kickOf, the tank gun's), the kick on her lasts as long as the recoil's stroke, each salvo's power is kept,
   the blast reaches the water under her muzzles, her shells are drawn in flight.

   Shape and direction: that a heavy gun's recoiling parts go back at J / m_r, stop in their stroke within a third of a
   second and are home again within two and a half; that the kick on her carries the whole of J over that stroke; that a
   salvo's power is kept, each shell's energy m v^2 / 2; that the blast reaches the water under a battleship's muzzles
   inside its reach and not under a gun laid high above the sea's reach of it; and that the page's changed scripts
   compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, G = S.gunneryModel, GL = S.gunLayModel;
const run = (s, secs) => { for (let i = 0; i < Math.round(secs * 30); i++) s.step(1 / 30); };
function battleship(seed) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force: 2, hours: 24, swell: 'none', from: 0, size: 4000, ships: [{ cls: 'battleship', heading: 90, x: 2000, y: 2000, speed: 1 }] } };
  const s = new S(seed || 12); s.setAutoplay(true); run(s, 30);
  const w = s._ships[0], B = G.batteryOf(s, w);
  s.layBattery(w, w.angle + Math.PI / 2, 5 * Math.PI / 180); run(s, 50);
  return { s, w, B };
}

test('A heavy gun\'s barrel goes back at J / m_r, stops in its stroke within a third of a second, and is home within two and a half', () => {
  const { s, w, B } = battleship(12), m = B.mounts[0], g = m.guns[0], M = G.MOUNT[m.nat], N = G.NAT[m.nat];
  const o = G.fireGun(s, w, w._ch, B, m, g, 0), K = g.K, J = (N.mass + 1.5 * N.charge) * o.v0;
  assert.ok(K && Math.abs(K.vr - J / M.mr) < 1e-6, 'sent back at J / m_r: ' + (K && K.vr.toFixed(2)) + ' m/s');
  assert.ok(K.T > 0.1 && K.T < 0.34 && Math.abs(GL.strokeAt(K, K.T) - M.recoil) < 0.01, 'stopped in its ' + M.recoil + ' m in ' + K.T.toFixed(3) + ' s');
  const back = [0.5, 1, 1.5, 2.5].map((t) => GL.strokeAt(K, K.T + t));
  for (let i = 1; i < back.length; i++) assert.ok(back[i] < back[i - 1], 'running out: ' + back.map((x) => x.toFixed(2)).join(', ') + ' m');
  assert.ok(back[3] < 0.05, 'home within two and a half seconds of the stop: ' + back[3].toFixed(3) + ' m out');
});

test('The kick on her carries the whole of J, over the recoil\'s own stroke', () => {
  const { s, w, B } = battleship(13), m = B.mounts[1], g = m.guns[1], N = G.NAT[m.nat];
  const k0 = B.kicks.length, o = G.fireGun(s, w, w._ch, B, m, g, 0), k = B.kicks[k0], J = (N.mass + 1.5 * N.charge) * o.v0;
  assert.ok(k && Math.abs(k.left - g.K.T) < 1e-9, 'it lasts the stroke: ' + k.left.toFixed(3) + ' s');
  assert.ok(Math.abs(Math.hypot(k.fx, k.fy, k.fz) * k.left - J) < 1e-3 * J, 'force times time is J: ' + (Math.hypot(k.fx, k.fy, k.fz) * k.left / 1e6).toFixed(3) + ' MN s');
});

test('A salvo\'s power is kept: each shell\'s energy m v^2 / 2, the salvo\'s, each gun\'s kick', () => {
  const { s, w, B } = battleship(14);
  let n = 0, E = 0;
  for (const m of B.mounts) for (const g of m.guns) { const o = G.fireGun(s, w, w._ch, B, m, g, 0); E += 0.5 * G.NAT[m.nat].mass * o.v0 * o.v0; n++; }
  const P = B.power;
  assert.equal(P.n, n, n + ' guns in the salvo');
  assert.ok(Math.abs(P.E - E) < 1e-6 * E, 'the salvo\'s energy ' + (P.E / 1e9).toFixed(2) + ' GJ');
  assert.ok(P.e1 > 3e8 && P.j1 > 1e6, 'a heavy shell ' + (P.e1 / 1e6).toFixed(0) + ' MJ, a kick ' + (P.j1 / 1e6).toFixed(2) + ' MN s');
});

test('The blast reaches the water under her muzzles inside its reach, and not under a gun laid higher than it reaches', () => {
  const { s, w, B } = battleship(15), m = B.mounts[0], N = G.NAT[m.nat], BL = GL.blast, rL = BL.reach * Math.cbrt(N.charge / BL.ref);
  const before = (s._seaBlasts || []).length;
  G.fireGun(s, w, w._ch, B, m, m.guns[0], 0);
  const b = s._seaBlasts[s._seaBlasts.length - 1];
  assert.ok(s._seaBlasts.length === before + 1 && b.R > 0.5 * rL && b.R < rL, 'thrown up out to ' + b.R.toFixed(1) + ' m of its ' + rL.toFixed(1) + ' m reach');
  /* the same gun with its mount raised 45 m: its muzzle higher over the sea than its blast reaches, and the water is left
     as it was */
  const z0 = m.z, n1 = s._seaBlasts.length;
  m.z += 45;
  try { G.fireGun(s, w, w._ch, B, m, m.guns[1], 0); } finally { m.z = z0; }
  assert.equal(s._seaBlasts.length, n1, 'no blast on the water under a muzzle ' + (45 + 9).toFixed(0) + ' m up');
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['gunnery.js', 'gunlay.js', 'gl-world.js', 'atsea-ui.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');

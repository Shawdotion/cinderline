/* Afloat 7.42: a ship in your hands, the wind on her side, the waves off her bow, men swimming on the waves.

   Shape and direction: that her roll as the body moves her is the roll her lines give (the heel a known moment holds is
   M / (m g GM), her free roll's period 2 pi sqrt(I / (m g GM))); that the engine room answers the telegraph, down through
   stop before astern, and full astern stops her inside IMO's fifteen lengths; that a beam wind drifts her to leeward and
   heels her away from it; that the short waves off her bow push her with the sea; that a ship's orders are her helm's,
   not the vehicles' AI's; and that the page's changed scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, CH = S.chassisModel, HU = S.hullModel, KN = 1852 / 3600, G = 9.81;
function sea(force, hours, heading, speed) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force, hours, swell: 'none', from: 247.5, size: 4000, ships: [{ cls: 'freighter', heading, speed, cargoT: 7000, x: 2000, y: 2000 }] } };
  const s = new S(7); s.setAutoplay(true);
  return { s, v: s.vehicles.find((q) => q.ship) };
}

test('Her roll as the body moves her is the roll her lines give', () => {
  const { s, v } = sea(0, 24, 90, 0); v.helm.power = 0;
  let M = 1.14e6;
  CH.force('test.heel', (sim, b, vv) => { if (vv === v && M) HU.torqueBody(b, M, 0, 0); });
  const r = [];
  for (let i = 0; i < 30 * 120; i++) { s.step(1 / 30); if (i > 30 * 90) r.push(v.roll); }
  const heel = r.reduce((p, q) => p + q, 0) / r.length, H = v.hull, want = M / (H.m * G * H.GM);
  assert.ok(Math.abs(heel - want) < 0.05 * want, 'heel ' + (heel * 57.3).toFixed(3) + ' deg against ' + (want * 57.3).toFixed(3));
  M = 0;
  const tr = [];
  for (let i = 0; i < 30 * 80; i++) { s.step(1 / 30); tr.push([s.time, v.roll]); }
  CH.force('test.heel', () => {});
  const m = tr.reduce((p, q) => p + q[1], 0) / tr.length, up = [];
  for (let i = 1; i < tr.length; i++) if (tr[i - 1][1] < m && tr[i][1] >= m) up.push(tr[i][0]);
  const per = (up[up.length - 1] - up[0]) / (up.length - 1), T4 = 2 * Math.PI * Math.sqrt((H.Ixx + H.A44) / (H.m * G * H.GM));
  assert.ok(Math.abs(per - T4) < 0.05 * T4, 'roll period ' + per.toFixed(2) + ' s against ' + T4.toFixed(2));
});

test('The engine room answers the telegraph, through stop before astern, and full astern stops her inside fifteen lengths', () => {
  const { s, v } = sea(0, 24, 90);
  for (let i = 0; i < 300; i++) s.step(1 / 30);
  v.helm.telegraph = -3;
  const x0 = v.x; let wentAstern = false, wasAheadAfter = false, stopped = null;
  for (let i = 0; i < 30 * 600 && !stopped; i++) {
    s.step(1 / 30);
    if (!v.helm.astern && v.helm.power > 0 && !wentAstern && i > 30) wasAheadAfter = true;
    if (v.helm.astern) wentAstern = true;
    const b = v._ch, u = b.R[0] * b.vx + b.R[3] * b.vy;
    if (u < 0.05) stopped = v.x - x0;
  }
  assert.ok(wasAheadAfter && wentAstern, 'her power ran down ahead before it went astern');
  assert.ok(stopped != null && stopped / v.hull.H.L < 15, 'stopped in ' + (stopped / v.hull.H.L).toFixed(1) + ' lengths');
});

test('A beam wind drifts her to leeward and heels her away from it', () => {
  const { s, v } = sea(8, 0.5, 157.5, 0); v.helm.power = 0; v.helm.telegraph = 0;
  const p0 = { x: v.x, y: v.y }, r = [];
  for (let i = 0; i < 30 * 200; i++) { s.step(1 / 30); if (i > 30 * 100) r.push(v.roll); }
  const w = s.wind, wl = Math.hypot(w.x, w.y), moved = ((v.x - p0.x) * w.x + (v.y - p0.y) * w.y) / wl;
  assert.ok(moved > 20, 'drifted ' + moved.toFixed(1) + ' m downwind');
  /* away from the wind: her body's y axis on the windward side rises, so the heel's sign is the wind's across her */
  const b = v._ch, across = b.R[1] * w.x + b.R[4] * w.y, heel = r.reduce((p, q) => p + q, 0) / r.length;
  /* the wind pushing her toward her +y side tips her masthead that way: a rotation about her x axis the other way round */
  assert.ok(Math.sign(heel) === -Math.sign(across), 'heeled away from the wind: ' + (heel * 57.3).toFixed(2) + ' deg, the wind across her ' + across.toFixed(1) + ' m/s');
  assert.ok(Math.abs(heel) > 0.001, 'she heels: ' + (heel * 57.3).toFixed(2) + ' deg');
});

test('The short waves off her bow push her with the sea', () => {
  const { s, v } = sea(6, 24, 247.5, 0); v.helm.power = 0; v.helm.telegraph = 0;
  for (let i = 0; i < 60; i++) s.step(1 / 30);
  const sea0 = s.waterBodies[0].waves, d = Math.cos(sea0.dir) * v.hull.drX + Math.sin(sea0.dir) * v.hull.drY;
  assert.ok(d > 0, 'the wave drift is along the sea\'s way: ' + (d / 1000).toFixed(1) + ' kN');
});

test('A ship\'s orders are her helm\'s, not the vehicles\' AI\'s', () => {
  const { s, v } = sea(0, 24, 90);
  for (let i = 0; i < 300; i++) s.step(1 / 30);
  assert.equal(s.vehicleUnderAI(v), false);
  assert.ok(!/Immobilised/.test(v.intent || ''), 'her intent: ' + v.intent);
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['gl-world.js', 'atsea-ui.js', 'water.js', 'hull.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');

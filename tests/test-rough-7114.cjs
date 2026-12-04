/* Rough air aloft 7.114: the sky's turbulence above the boundary layer from its causes. Shape and direction:
   - the unresolved shear's stand-in is a noise of unit spread scaled by its one number, and the turbulence is the sky's one
     rule of the local Richardson number it makes: the same layers are rougher in less stable air (the troposphere) than in
     the stratosphere
   - a free mountain wave past the linear limit is held at its breaking steepness aloft, and breaks there: rougher air over
     the ridge than without it
   - a cumulonimbus is rough inside and the air falls smoother away from it; without the cells the same point is not
   - in a battle placed at the Vir, the radar aircraft meets gusts at its station on a rough hour and its crew's seats feel
     them; switched off the air there is still, as it was
   - switched off, the sky at 7.6 km over the Vir's winter is at its floor, as it was
   node tests/test-rough-7114.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'portraits.js'));
const S = CinderSim.Simulation, K = CinderSky, T = CinderAtlasTime, AIR = CinderAir, RA = S.roughAirModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const VIR = { lat: 52.26, lon: 26.94 }, WINTER = T.t(1, 11, 1, 0), DAY = 86400;
const sd = (L) => { const m = L.reduce((a, b) => a + b, 0) / L.length; return Math.sqrt(L.reduce((a, b) => a + (b - m) * (b - m), 0) / L.length); };

test('the stand-in has unit spread, and the turbulence is the one rule of its local Ri, smoother in stabler air', () => {
  const SH = K.SH, o = [0, 0], xs = [];
  for (let i = 0; i < 20000; i++) { K.shearUn({ lat: 30 + 30 * ((i * 0.618034) % 1), lon: 60 * ((i * 0.754878) % 1), t: 1e8 + 4e6 * ((i * 0.569840) % 1) }, 2000 + 9000 * ((i * 0.414214) % 1), 10, 0, o); xs.push(o[0], o[1]); }
  assert(Math.abs(sd(xs) / SH.sig - 1) < 0.04, 'the shear\'s spread is its number: ' + (sd(xs) / SH.sig).toFixed(3));
  let rule = 0, n = 0, trop = 0, strat = 0;
  for (let d = 0; d < 60; d++) for (let hh = 0; hh < 24; hh += 6) {
    const c = K.build(VIR.lat, VIR.lon, WINTER + d * DAY + hh * 3600, true);
    const a = K.read(c, 7600), b = K.read(c, 15000);
    const ed = 0.45 / (1 + (a.ri / 1.5) * (a.ri / 1.5)), e3 = (isFinite(a.ri) && a.ri > 0 ? ed * ed * ed : 0) + 1e-6;
    if (Math.abs(a.edr * a.edr * a.edr - e3) < 1e-9 + 1e-6 * e3) rule++;
    n++; if (a.edr >= 0.05) trop++; if (b.edr >= 0.05) strat++;
  }
  assert.equal(rule, n, 'EDR is the rule of the local Ri at 7.6 km in ' + rule + ' of ' + n);
  assert(trop > 5 && strat < trop, 'the troposphere\'s air rougher than the stratosphere\'s: ' + trop + ' against ' + strat + ' of ' + n);
});

test('a free wave past the linear limit is held at its breaking steepness, and breaks over the ridge', () => {
  const tt = T.t(1, 1, 1, 3), c = K.build(46.3, 27.7, tt, true), wv = c.wave;
  assert(wv && !wv.trapped && wv.a0 > 1, 'a free wave past the linear limit over the ridge');
  let rough = 0, smooth = 0, ratio = 0;
  try {
    for (let h = 4000; h <= 12000; h += 250) {
      RA.parts = {}; const a = K.read(c, h); RA.parts = { wave: false }; const b = K.read(c, h);
      if (a.edr > rough) rough = a.edr; if (b.edr > smooth) smooth = b.edr;
      if (Math.abs(b.w) > 0.05) ratio = Math.max(ratio, Math.abs(a.w / b.w));
    }
  } finally { RA.parts = {}; }
  assert(Math.abs(ratio - 1 / wv.a0) < 0.02, 'aloft its w is held to 1 / a0 of the linear wave\'s: ' + ratio.toFixed(3) + ' against ' + (1 / wv.a0).toFixed(3));
  assert(rough >= 0.22 && rough > smooth + 0.1, 'the breaking wave\'s air rougher than without it: ' + rough.toFixed(3) + ' against ' + smooth.toFixed(3));
});

test('a cumulonimbus is rough inside and smoother away from it; without the cells the same point is not', () => {
  const tt = T.t(1, 7, 1, 15), lat = 40, lon = 15, F = K.field(lat, lon, tt);
  const q = F.cells(30, tt).filter((x) => x.kind === 'cb').sort((a, b) => (b.top - b.base) - (a.top - a.base))[0];
  assert(q, 'a cumulonimbus near the place');
  const KX = 111320 * Math.cos(lat * Math.PI / 180), h = (q.base + q.top) / 2, at = (dx) => K.at(lat + q.y / 111200, lon + (q.x + dx) / KX, h, tt).edr;
  const inside = at(0), edge = at(q.r + 1000), off = at(q.r + 5000);
  assert(inside >= 0.34, 'inside it severe: ' + inside.toFixed(3));
  assert(inside > edge && edge > off, 'smoother away from it: ' + [inside, edge, off].map((x) => x.toFixed(3)).join(' > '));
  try { RA.parts = { cells: false }; const bare = at(0); assert(bare < inside - 0.2, 'without the cells ' + bare.toFixed(3)); } finally { RA.parts = {}; }
});

/* the radar aircraft on station over a battle at the Vir at a world time, its crew riding; [gust sd, the commander's felt sd] */
function ride(tt, secs) {
  const C = globalThis.CinderCampaign; if (C && C.exerciseModel) C.exerciseModel.simulate = false; if (C && C.wingModel) C.wingModel.simulate = false;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 400, squads: 2, fireSupport: 'none',
    atlas: { where: { lat: VIR.lat, lon: VIR.lon }, when: { t: tt } } };
  const s = new S(2); s.setAutoplay(true); for (let i = 0; i < 3; i++) s.step(1 / 30);
  const w = s.aewStation({ x: -150000, y: 200, axis: 0, legs: 60000, team: 0, id: 'aew-blue', at: .12 }), W = { x: 0, y: 0, z: 0 }, wz = [], fu = [];
  let ct = s.time;
  for (let i = 0; i < secs * 30; i++) {
    const dt = 1 / 30; s.time += dt; CinderAEW.fly(s, dt); CinderAEWCrew.rideStep(s, dt);
    if (s.time - ct >= 0.1) { ct = s.time; CinderAEWCrew.step(s); }
    AIR.wind(s, w.p.x, w.p.y, w.p.z, s.time, W); wz.push(W.z);
    const mc = (w.crew || []).find((c) => c.key === 'mc'); if (mc && mc.ride) fu.push(mc.ride.fu);
  }
  return [sd(wz), fu.length ? sd(fu) : 0];
}
test('in a battle at the Vir the radar aircraft meets gusts on a rough hour and its crew feel them; switched off, still air', () => {
  const tt = -31495737600;   /* 10 December, 00:00 UTC: a shear layer at the station's height (EDR about 0.2) */
  const [g1, f1] = ride(tt, 20);
  RA.on = false; let g0, f0; try { [g0, f0] = ride(tt, 20); } finally { RA.on = true; }
  assert(g1 > 0.5 && g0 === 0, 'gusts at the station: ' + g1.toFixed(3) + ' m/s on, ' + g0 + ' off');
  assert(f1 > 2 * f0, 'the commander\'s seat feels them: ' + f1.toFixed(3) + ' against ' + f0.toFixed(3) + ' m/s^2');
});

test('switched off, the sky at 7.6 km over the Vir\'s winter is at its floor, as it was', () => {
  RA.on = false;
  try {
    let n = 0, floor = 0;
    for (let d = 0; d < 30; d++) for (let hh = 0; hh < 24; hh += 6) { n++; if (K.at(VIR.lat, VIR.lon, 7600, WINTER + d * DAY + hh * 3600).edr <= 0.0101) floor++; }
    assert.equal(floor, n, 'at the floor in ' + floor + ' of ' + n);
  } finally { RA.on = true; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

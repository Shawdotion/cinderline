/* The fleet 7.43: a fleet carrier and an attack transport from their lines; each ship's watch the battle's soldiers at their
   stations; the wheel a man's.

   Shape and direction: that the two new classes fill their blocks, float at the world's draught and stand up (a positive
   metacentric height, a righting arm to 30 degrees); that a ship's every station has its soldier (crewmen.ts), standing in
   her frame where her class puts him (the bridge's watch over her deck, a carrier's on her island over her flight deck);
   that with her helmsman killed the wheel is left where it was until the next man reaches it, and then he steers; and
   that the page's changed scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, HU = S.hullModel, SH = CinderShips;
const station = (c) => c.station || c.role || c.name;
function sea(cls) {
  S.settings = { mode: 'sandbox', environment: 'barren', weather: 'CLEAR', timeOfDay: 'day', squads: 2, mapSize: 240, drones: 0, atlas: false, season: 'summer',
    aiProfile: 'tactical', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'],
    atSea: { force: 3, hours: 24, swell: 'none', from: 247.5, size: 3000, ships: [{ cls, heading: 90, cargoT: 0, x: 1500, y: 1500 }] } };
  const s = new S(7); s.setAutoplay(true);
  return { s, v: s.vehicles.find((q) => q.ship) };
}

test('The carrier and the transport fill their blocks, float at the world\'s draught and stand up', () => {
  for (const key of ['carrier', 'transport']) {
    const H = HU.linesOf(key), C = SH.CLASSES[key], F = HU.FORM[key];
    const cb = HU.hydro(H, C.T).V / (C.L * C.B * C.T);
    assert.ok(Math.abs(cb - C.cb) < 0.02, key + ': Cb ' + cb.toFixed(3));
    const h = SH.hull(key, 0), m = h.mass * 1000, T = HU.draught(H, m), hy = HU.hydro(H, T), KG = F.KG * H.D;
    assert.ok(Math.abs(T - h.T) < 0.04 * h.T, key + ': floats at ' + T.toFixed(2) + ' m, the world\'s ' + h.T.toFixed(2));
    assert.ok(hy.KB + hy.BMt - KG > 0.5, key + ': GM ' + (hy.KB + hy.BMt - KG).toFixed(2));
    for (const a of [10, 20, 30]) assert.ok(HU.gz(H, m, KG, a * Math.PI / 180) > 0, key + ': righting arm at ' + a + ' degrees');
  }
});

test('A ship\'s watch are the battle\'s soldiers, standing at their stations in her frame', () => {
  for (const key of ['freighter', 'carrier']) {
    const { s, v } = sea(key);
    for (let i = 0; i < 30; i++) s.step(1 / 30);
    const F = HU.FORM[key];
    assert.equal(v.crew.length, F.crew.length, key + ': a record a station');
    for (const c of v.crew) { const u = s.unitById(c.unitId); assert.ok(u && u.mounted === v.id, key + ': ' + station(c) + ' is a soldier aboard'); }
    const L = s.crewOutside(v, []), R = HU.drawRings(key);
    assert.equal(L.length, v.crew.length, key + ': every man stands somewhere');
    for (const m of L) assert.ok(Math.abs(m.x) <= R.L / 2 + 10 && Math.abs(m.y) <= R.B, key + ': ' + station(m.c) + ' within her');
    const helm = L.find((m) => station(m.c) === 'Helmsman');
    assert.ok(helm.f > R.deckAt(helm.x) + 3, key + ': the helmsman up on her bridge, ' + (helm.f - R.deckAt(helm.x)).toFixed(1) + ' m over her deck');
  }
});

test('The wheel is a man\'s: her helmsman killed, it is left until the next man reaches it, and then he steers', () => {
  const { s, v } = sea('freighter');
  for (let i = 0; i < 30; i++) s.step(1 / 30);
  const H = v.crew.find((c) => station(c) === 'Helmsman');
  assert.equal(v.helm.wheelman, H.id, 'the helmsman has the wheel');
  H.condition = 'Dead';
  v.helm.course = (v.angle || 0) + 0.6;
  const r0 = v.helm.rudder;
  for (let i = 0; i < 30 * 5; i++) s.step(1 / 30);
  assert.ok(Math.abs(v.helm.rudder - r0) < 1e-9, 'nobody at the wheel: the rudder stays where it was');
  for (let i = 0; i < 30 * 20; i++) s.step(1 / 30);
  const by = v.crew.find((c) => c.id === v.helm.wheelman);
  assert.ok(by && station(by) === 'Officer of the watch', 'the officer of the watch took it');
  assert.ok(Math.abs(v.helm.rudder) > 0.1, 'and steers for the new course: rudder ' + (v.helm.rudder * 57.3).toFixed(1) + ' deg');
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['gl-world.js', 'atsea-ui.js', 'hull.js', 'crewmen.js']) new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');

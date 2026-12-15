/* Wide ground 7.359: shapes and directions. Snow cleared off wide hard standing is no longer banked as a road's is (a
   wall 14.8 m high round the apron): the windrow stands no higher than a blade stacks it and the rest is cast beyond it
   (snow.ts); in a place people live in, the outside doors are dug out to the road; the bearers wait on the made ground by
   the casualty pad, found from the roads (airbase.ts bearerWait), and the way on foot to the flight line is on the gate
   road. At the base in winter (seed 11 / 4949, hour 12.4).  node tests/test-wideground-7359.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, C = globalThis.CinderCampaign, SN = S.snowModel, SK = S.snowKitModel, AB = S.airbaseModel;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };

const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour: 12.4 });
const s = new S(4949); s.setAutoplay(true);
const PL = s.place, D = (x, y) => S.snowFieldAt(s.snow, x, y), Dm = SN.stats.mean;

ok('no bank is higher than a blade stacks it, over the snow the wind laid; the rest is cast beyond, and a road\'s bank is as it was', () => {
  assert.ok(Dm > .1, 'snow lies at the base: ' + Dm);
  /* round the apron's south edge, between its stands: the deepest within 2.5 m, and the cast 10 to 25 m out */
  const A = PL.field.apron; let bank = 0, cast = 0, nc = 0;
  for (let x = A.x0 + 20; x < A.x1 - 20; x += 1) {
    for (let e = .25; e <= 2.5; e += .25) if (!s.onRoad(x, A.y1 + e)) bank = Math.max(bank, D(x, A.y1 + e));
    for (let e = 10; e <= 25; e += 5) if (!s.onRoad(x, A.y1 + e)) { cast += D(x, A.y1 + e); nc++; }
  }
  console.log('  by the apron: the deepest within 2.5 m ' + bank.toFixed(2) + ' m, 10 to 25 m out ' + (cast / nc).toFixed(2) + ' m (the fall ' + Dm.toFixed(2) + ' m), deepest on the map ' + SN.stats.most.toFixed(2) + ' m');
  assert.ok(bank < SN.windrow + SN.most * Dm, 'the apron\'s bank is a windrow, not a wall: ' + bank.toFixed(2));
  assert.ok(SN.stats.most < SN.windrow + 2 * SN.most * Dm, 'nothing on the map is piled past a windrow over the deepest drift: ' + SN.stats.most.toFixed(2));
  assert.ok(SN.stats.cast > 0 && cast / nc > Dm * 1.3, 'what the windrow could not hold lies beyond it');
  /* a 6 m road's snow fits its windrow: its bank is the road's law, 1.5 Dm hw / bank */
  assert.ok(Dm * 3 < 2 / 3 * SN.bank * SN.windrow, 'a 6 m road\'s snow fits a windrow');
});

ok('every outside door of the compound opens on bare ground: dug out to the road through the plough\'s bank', () => {
  const K = PL.compound; let doors = 0, wet = 0;
  for (const b of s.buildings) for (const d of b.doors || []) {
    if (!d.exterior || b.x < K.x0 || b.x > K.x1 || b.y < K.y0 || b.y > K.y1) continue;
    const ox = d.axis === 'v' ? Math.sign(d.x - b.x) || 1 : 0, oy = d.axis === 'h' ? Math.sign(d.y - b.y) || 1 : 0;
    doors++; if (D(d.x + ox * .6, d.y + oy * .6) > SK.bare) wet++;
  }
  console.log('  ' + doors + ' outside doors in the compound, ' + wet + ' on snow; ' + SN.stats.dug + ' nodes dug');
  assert.ok(doors > 10 && wet === 0, wet + ' of ' + doors + ' doors open on snow');
});

ok('the stretcher party waits side by side on made ground, bare of snow, clear of the pad\'s edge', () => {
  const M = PL.field.medPad, st = PL.stations.filter((q) => q.kind === 'bearer');
  assert.equal(st.length, 2, 'two stations');
  for (const q of st) {
    const off = Math.max(Math.abs(q.x - M.x), Math.abs(q.y - M.y)) - AB.padSize / 2;
    console.log('  a bearer waits at (' + q.x.toFixed(1) + ', ' + q.y.toFixed(1) + '): ' + D(q.x, q.y).toFixed(2) + ' m of snow, ' + off.toFixed(1) + ' m off the pad');
    assert.ok(s.onRoad(q.x, q.y) && D(q.x, q.y) <= SK.bare, 'on made ground, no snow under him');
    assert.ok(off >= AB.bearerClear - .01 && off < AB.bearerClear + 6, 'clear of the pad, and near it');
  }
});

ok('the way on foot from the compound to the flight line is on the gate road, bare all the way', () => {
  const L = PL.links.find((l) => l.a === 'compound' && l.b === 'flightline');
  let len = 0, snow = 0, off = 0;
  for (let k = 1; k < L.points.length; k++) {
    const p = L.points[k - 1], q = L.points[k], d = Math.hypot(q.x - p.x, q.y - p.y), m = Math.ceil(d / .5);
    for (let i = 0; i < m; i++) { const x = p.x + (q.x - p.x) * (i + .5) / m, y = p.y + (q.y - p.y) * (i + .5) / m; len += d / m; if (D(x, y) > SK.bare) snow += d / m; if (!s.onRoad(x, y)) off += d / m; }
  }
  console.log('  ' + len.toFixed(0) + ' m, ' + snow.toFixed(1) + ' m of it in snow, ' + off.toFixed(1) + ' m off the road');
  assert.ok(len > 200 && snow === 0 && off === 0, 'on the road and bare');
});

console.log(n + ' passed');

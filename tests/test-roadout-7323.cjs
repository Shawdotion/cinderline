/* The road out 7.323: shapes and directions. THE CITY'S EDGE is fought on a window of the world: a city's last streets
   at one side, its road out down the middle, the motorway's junction behind the line. The window holds the city's
   fringe and the junction with room behind it; the horde comes from the city's side and is as broad as the city; the
   line stands forward of the junction across the road, the road itself left to the tanks; on a map this big the dead
   read their way at two scales, and the fields they keep stay inside the budget; off, the set piece is on its old
   district.  node tests/test-roadout-7323.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(GAME + '/' + f); }
const S = CinderSim.Simulation, W = CinderWar, HD = S.hordeModel, CS = S.countryScaleModel;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };
const SPEC = { who: 'army', variant: 'edge', n: 48, horde: 2000, mix: 'slow', prep: 2, country: 'quiet' };
const battle = (seed) => { S.settings = JSON.parse(JSON.stringify(S.hordeSettings(SPEC, seed))); const s = new S(seed); s.setAutoplay(true); return s; };

ok('a city\'s edge is a window with the city at one side and its junction inside, room behind it', () => {
  for (const seed of [31, 7, 12]) {
    const map = W.mapOf(W.skirmishWorld(seed)), E = W.cityEdgeOf(map, HD.edge.size), half = HD.edge.size / 2;
    assert.ok(E, 'seed ' + seed + ' has one');
    const ns = E.side === 'north' || E.side === 'south', sgn = E.side === 'north' || E.side === 'west' ? -1 : 1;
    /* how far in from the city's side of the window the junction and the city's edge lie */
    const edge = (ns ? E.y : E.x) + sgn * half, inOf = (v) => (edge - v) * sgn;
    const j = inOf(ns ? E.junction.y : E.junction.x), c = inOf((ns ? E.place.y : E.place.x) - sgn * E.place.r);
    console.log('     seed ' + seed + ': ' + E.city + ' (' + E.kind + ') to the ' + E.side + '; its edge ' + Math.round(c) + ' m in, the junction ' + Math.round(j) + ' m in, ' + Math.round(HD.edge.size - j) + ' m behind it');
    assert.equal(E.kind, 'city', 'a city, where the world has one with a junction');
    assert.ok(E.fits, 'and it fits');
    assert.ok(Math.abs(c - CS.cityEdge.fringe) < 1, 'the city\'s last ' + CS.cityEdge.fringe + ' m are in the window');
    assert.ok(j > c + 100 && HD.edge.size - j >= CS.cityEdge.behind - 1, 'the junction beyond the city, with room behind');
  }
});

const s = battle(31), X = s.outbreak.hd, G = X.ground, C = s.county;
ok('the battle is on that ground: a motorway, the city\'s streets, the horde from the city\'s side and as broad as it', () => {
  assert.equal(s.map.w, HD.edge.size); assert.ok(s.motorway && s.motorway.stretches.length, 'a motorway');
  assert.ok(G && G.city, 'the ground is known to the set piece'); assert.equal(X.side, G.side);
  assert.ok(s.buildings.length > 20, 'the city\'s last streets (' + s.buildings.length + ' buildings)');
  const h = X.herd; assert.ok(Math.abs(h.width - 2 * G.place.r) < 1 && Math.abs(h.axis - G.place.x) < 1, 'the herd as broad as the city, about its middle');
  let out = 0; for (let i = h.i0; i < h.i1; i++) if (C.y[i] - C.oy < 0) out++;
  assert.equal(out, h.i1 - h.i0, 'every one of it beyond the city\'s side when the battle opens');
});

ok('the line stands forward of the junction across the road, and the road is the tanks\'', () => {
  const sp = X.line.spots, y = sp.reduce((a, p) => a + p.y, 0) / sp.length, xs = sp.map((p) => p.x);
  const tanks = s.vehicles.filter((v) => v.vehicleClass === 'tank'), walls = s.objects.filter((o) => o.hdPos);
  console.log('     the junction at ' + Math.round(G.junction.y) + ' m, the line at ' + Math.round(y) + ' m, ' + Math.round(Math.max(...xs) - Math.min(...xs)) + ' m long; ' + walls.length + ' positions, ' + tanks.length + ' tanks');
  assert.ok(Math.abs((G.junction.y - y) - HD.edge.forward) < 15, 'about ' + HD.edge.forward + ' m towards the city from the junction');
  assert.ok(tanks.length === 2 && walls.length >= 20);
  for (const t of tanks) for (const o of walls) assert.ok(Math.hypot(t.x - o.x, t.y - o.y) > 6, 'no wall of bags under a tank');
  /* how far the middle of the two tanks is from the nearest road's line (a straight road has few points: by its segments) */
  const m = { x: (tanks[0].x + tanks[1].x) / 2, y: (tanks[0].y + tanks[1].y) / 2 }; let off = Infinity;
  for (const r of s.roads) if (r.width < 20) for (let i = 1; i < r.points.length; i++) {
    const a = r.points[i - 1], b = r.points[i], vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((m.x - a[0]) * vx + (m.y - a[1]) * vy) / (vx * vx + vy * vy || 1)));
    off = Math.min(off, Math.hypot(a[0] + vx * t - m.x, a[1] + vy * t - m.y));
  }
  assert.ok(off < 4, 'the tanks are either side of the road out\'s middle (' + off.toFixed(1) + ' m off it)');
});

ok('on a map this big the dead read their way at two scales, and the fields kept stay inside the budget', () => {
  const R = S.infectedMindModel.route, DF = S.distanceFieldModel, far0 = R.stats.far, fine0 = R.stats.fine;
  /* forty rows of a herd making for forty squares of the far edge, from the city's streets */
  for (let k = 0; k < 40; k++) {
    const u = { x: 300 + k * 30, y: 60 }, t = { x: 300 + k * 33, y: s.map.h - 3 };
    const st = s.zFieldStep(u, {}, t); assert.ok(st && st.x === +st.x, 'a step');
  }
  const near = s.zFieldStep({ x: 1000, y: 1500 }, {}, { x: 1010, y: 1560 });
  assert.ok(near && R.stats.far - far0 === 40 && R.stats.fine - fine0 === 1, 'far by the 8 m field, near by the 2 m');
  const st = s.distanceFieldStats();
  console.log('     ' + st.kept + ' fields kept in ' + (st.bytes / 1e6).toFixed(1) + ' MB of ' + DF.budget / 1e6 + '; a whole one at 2 m would be ' + (1000 * 1000 * 14 / 1e6) + ' MB');
  assert.ok(st.bytes < DF.budget && st.kept >= 10, 'all of them kept at once');
});

ok('off, the set piece is on its old district', () => {
  HD.edge.on = false;
  try { const set = S.hordeSettings(SPEC, 31); assert.equal(set.mapSize, S.hordeMaps.medium.size); assert.equal(set.compactLayout, ''); assert.equal(set.districtStyle, 'CITY EDGE'); }
  finally { HD.edge.on = true; }
  const set = S.hordeSettings(SPEC, 31); assert.equal(set.mapSize, HD.edge.size); assert.equal(set.groundPlace, 'cityedge');
});

console.log(n + ' of ' + n + ' passed');

/* Clear of it 7.170: men in and out of vehicles kept out of their parts by how a man moves, not by shrinking anything.
   - pulling a door open toward him he steps back with it (his stance turned about its hinge as far as its leaf, 'open'
     withDoor), then goes round its free edge ('round') to the doorway
   - off a bench he slides along it to its end at the door first; onto one he sits down there (a van's cab bench)
   - a van's load benches give 0.3 m of legroom, and his feet in the way in are that far before his seat
   - inside a roofed bay he goes lower in the knees, his back bowed no more than 0.55 rad, and stops short of its front
     bulkhead (an Otter's)
   - a sliding door stands off its track as it opens (the van's), in the battle's leaf, so the hand on it is on it
   Shape and direction, not golden numbers. node tests/test-clear-7170.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, VD = S.vehicleDoorModel, dt = 1 / 30;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', timeOfDay: 'day', weather: 'CLEAR' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = []; s.biome = S.biomes.summer;
  s.roads = [{ points: [[-100, 300], [1000, 300]], width: 1200, surface: 'asphalt' }]; s._roadIx = null;
  if (S.chassisGround) S.chassisGround.forget(s);
  return s;
}
function hull(s, key, x, y) {
  const v = s.makeVehicle(0, key, { x, y, angle: 0 }, key + s.vehicles.length); v.path = []; s.ensureVehicle(v); s.ensureOccupants(v);
  if (s.ensureMounts) s.ensureMounts(v);
  v.occupants = []; v.seatsEmptied = true; v._occupantOwner = v.id; v.crew = (v.crew || []).filter((c) => !c.passenger);
  v.handDriven = true; v.hand = { throttle: 0, steer: 0, brake: 0, handbrake: 1 };
  return v;
}
const man = (s, x, y) => s.newInfantry(0, 'RIFLE', 'BLUE 1', { x, y });
const run = (s, t, stop) => { for (let i = 0, k = Math.round(t / dt); i < k; i++) { s.step(dt); if (stop && stop()) return true; } return false; };
/* his way's beats once he has one (in or out) */
const wayOf = (s, u, t) => { run(s, t || 6, () => !!u.board); return u.board; };

test('pulling a door open he steps back with it, turned about its hinge, then round its free edge', () => {
  const s = field(), v = hull(s, 'utility', 60, 300), u = man(s, 58.8, 302.4);
  s.mountUp([u.id], v.id, {});
  const W = wayOf(s, u), B = W.beats, k = B.map((b) => b.k);
  const i = k.indexOf('open'), d = s.doorsOf(v)[W.di], h = d.s.p;
  assert(i > 0 && k[i + 1] === 'round' && k[i + 2] === 'before', 'open, round, before: ' + k.join(' '));
  const A = B[i - 1].pose, O = B[i].pose, R = B[i + 1].pose;
  assert(B[i].withDoor > 0.5, 'the open beat goes with the door to its stop (' + B[i].withDoor + ')');
  const rA = Math.hypot(A.x - h[0], A.y - h[1]), rO = Math.hypot(O.x - h[0], O.y - h[1]);
  assert(Math.abs(rA - rO) < 0.01, 'his stance kept its distance from the hinge: ' + rA.toFixed(3) + ' ' + rO.toFixed(3));
  const turned = Math.abs(Math.atan2(Math.sin(Math.atan2(O.y - h[1], O.x - h[0]) - Math.atan2(A.y - h[1], A.x - h[0])), Math.cos(Math.atan2(O.y - h[1], O.x - h[0]) - Math.atan2(A.y - h[1], A.x - h[0]))));
  assert(Math.abs(turned - B[i].withDoor) < 0.02, 'turned about it as far as the leaf: ' + turned.toFixed(3));
  assert(Math.hypot(R.x - h[0], R.y - h[1]) > d.s.w + 0.4, 'round beyond its free edge');
});

test('onto a van\'s cab bench he sits down at its end by the door; off it he slides there first', () => {
  /* (Real sides 7.239) the bench's door is on the side away from the driver (boarding.js driveSide): he starts by it */
  const sd = -S.boardingModel.driveSide(S.vehicleClasses.van);
  const s = field(), v = hull(s, 'van', 60, 300), u = man(s, 61.2, 300 + sd * 2.4);
  s.mountUp([u.id], v.id, {});
  const W = wayOf(s, u), cls = s.vehicleClass(v), Bn = cls.benches[0], end = (sd > 0 ? Bn.y[1] : Bn.y[0]) - sd * 0.17;
  assert(W.seat === 0 || W.seat === 1, 'a cab seat: ' + W.seat);
  const sit = W.beats.find((b) => b.k === 'sit').pose;
  assert(Math.abs(sit.y - end) < 0.02, 'sat down at the bench\'s door end: ' + sit.y.toFixed(3) + ' (' + end + ')');
  run(s, 30, () => s.embarked(u) && !u.board);
  s.debus(v.id, 'Debussing');
  const O = wayOf(s, u, 3), legs = O.beats.find((b) => b.k === 'legs').pose;
  assert(O.dir === 'out' && Math.abs(legs.y - end) < 0.02, 'slid to its end before he turns out: ' + legs.y.toFixed(3));
});

test('a van\'s load benches give 0.3 m of legroom, and his feet are that far before his seat', () => {
  const s = field(), v = hull(s, 'van', 60, 300);
  const o = s.aboardSite(v, { passenger: true, seat: 2, side: -1, row: 1 }, null, {});
  assert.equal(o.legroom, 0.3, 'its legroom');
  const cab = s.aboardSite(v, { passenger: true, seat: 0, side: -1, row: 0 }, null, {});
  assert(cab.legroom == null, 'a cab seat gives none of its own');
  /* (Real sides 7.239) he starts by the sliding door, on the side away from the driver */
  const u = man(s, 59.2, 300 - S.boardingModel.driveSide(S.vehicleClasses.van) * 2.6);
  s.mountUp([u.id], v.id, {});
  const W = wayOf(s, u);
  if (W.seat >= 2) {
    const st = W.beats.find((b) => b.pose && b.pose.post === 'sit' && b.pose.rf).pose, f = st.rf;
    const site = s.aboardSite(v, { passenger: true, seat: W.seat, side: W.seat % 2 ? 1 : -1, row: Math.floor(W.seat / 2) }, null, {});
    const fwd = (f[0] - site.x) * Math.cos(site.face) + (f[1] - site.y) * Math.sin(site.face);
    assert(fwd < 0.36, 'his feet within the legroom: ' + fwd.toFixed(3));
  }
});

test('inside an Otter\'s bay he goes lower in the knees, bowed no more than 0.55 rad, and stops short of its front', () => {
  const s = field(), v = hull(s, 'otter', 60, 300), cls = s.vehicleClass(v), C = cls.cab;
  const us = [man(s, 52.8, 299.2), man(s, 52.8, 300.8), man(s, 52, 299.2), man(s, 52, 300.8)];
  s.mountUp(us.map((u) => u.id), v.id, {});
  run(s, 8, () => us.some((u) => u.board));
  let seen = 0;
  for (const u of us) {
    if (!u.board) continue;
    const along = u.board.beats.find((b) => b.k === 'along').pose, k = (s.bodyOf ? s.bodyOf(u).stature : 1.78) / 1.78;
    assert(along.hh < 0.74 * k + 1e-9 && along.lean <= 0.55 + 1e-9, 'lower and bowed less: hh ' + along.hh.toFixed(3) + ' lean ' + along.lean.toFixed(3));
    const reach = k * (0.47 * Math.sin(along.lean) + 0.22 * Math.sin(0.8 * along.lean)) + 0.09;
    assert(along.x + reach <= C.x[1] - 0.079, 'his bowed face off the front bulkhead');
    seen++;
  }
  assert(seen > 0, 'a man on his way in');
});

test('a van\'s sliding door stands off its track as it opens, its handle with it', () => {
  const s = field(), v = hull(s, 'van', 60, 300), d = s.doorsOf(v).find((x) => x.s.kind === 'slide');
  const shut = VD.leafAt(d, d.s.out, 0, [0, 0, 0]), open = VD.leafAt(d, d.s.out, 0.5, [0, 0, 0]);
  const out = (open[1] - shut[1]) * d.s.n0[1];
  assert(Math.abs(out - d.s.stand) < 1e-9 && d.s.stand > 0.04, 'out by its stand-off: ' + out.toFixed(3));
});

console.log(n + ' of 5 passed');

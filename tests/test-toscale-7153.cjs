/* To scale 7.153: every cab men sit in measured once, in the battle (vehicles.ts MULE_CAB and each class's cab), and what
   uses it reading it; a man too tall for his roof bows by his own body (aboard.ts crownOf, bowUnder).
   - the Mule's cab is inside its own box; a man of 1.78 m sits up under its roof in every seat under it, and its doors are
     its cab's doorways, high enough to go through with less bend than the old 0.88 m ones
   - a man too tall for a saloon's roof bows just enough to keep his room under it; a man who fits does not
   - a carrier's men sit over their bay's floor, and its ramp lets down from that same floor
   - in an H-60's low cabin its riders ride stooped, in a Mi-8's tall one they do not
   Shape and direction, not golden numbers. node tests/test-toscale-7153.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, AB = S.aboardModel, WAY = S.doorWayModel, DT = 1 / 30;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', timeOfDay: 'day', weather: 'CLEAR' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = [];
  return s;
}
const put = (s, key) => { const v = s.makeVehicle(0, key, { x: 100, y: 100 + s.vehicles.length * 12, angle: 0 }, key + s.vehicles.length); s.ensureVehicle(v); return v; };
/* a man of stature H: his hips' height standing is the body's 0.53 of it */
const body = (H) => ({ stature: H, hip: 0.53 * H });
function seated(s, v, cls) {
  const out = [];
  for (const st of cls.stations || []) out.push({ station: st, passenger: false });
  for (let i = 0; i < (cls.seats || 0); i++) out.push({ passenger: true, seat: i, side: i % 2 ? 1 : -1, row: Math.floor(i / 2), station: '' });
  return out.map((c) => ({ c, o: s.aboardSite(v, c, null, {}) })).filter((q) => q.o.how === 'sit' && !q.o.turret);
}

test('the Mule: its cab inside its box, a man of 1.78 m sat up under its roof, its doorways its cab\'s and higher than 0.88 m', () => {
  const s = field(), v = put(s, 'utility'), cls = s.vehicleClass(v), C = cls.cab;
  assert(C && C.roof + C.skin <= cls.h + 1e-9, 'the roof inside the class\'s box');
  assert(Math.abs(cls.turretZ - (C.roof + C.skin)) < 1e-9, 'the ring on the roof');
  let under = 0;
  for (const { c } of seated(s, v, cls)) {
    c._rideB = body(1.78);
    const o = s.aboardSite(v, c, null, {});
    if (o.x < C.x[0] || o.x > C.x[1]) continue;
    under++;
    assert.equal(o.stoop, 0, 'he sits up: ' + (c.station || 'seat ' + c.seat));
    assert(o.z + AB.crownOf(c._rideB) <= C.roof - AB.cab.clear + 1e-9, 'his helmet under the roof');
  }
  assert(under >= 4, 'the two in front and the back seat are under the roof (' + under + ')');
  const L = s.doorsOf(v);
  assert(L.length === 4, 'four doors');
  for (const d of L) {
    assert.equal(d.s.way.top, C.top); assert.equal(d.s.way.sill, C.sill); assert.equal(d.s.way.floor, C.floor);
    assert(d.s.way.top - d.s.way.sill > 0.88 + 0.2, 'a doorway a man goes through');
  }
  /* the bend the way plans at the door (doorway.ts planHinge's rule) is less than the old doorway asked */
  const bend = (h) => 1 - (h - WAY.duck) / (1.78 - 0.53 * 1.78 * 0.15);
  assert(bend(C.top - C.sill) < bend(0.88) - 0.1, 'he bends less to go in');
});

test('a man too tall for a saloon\'s roof bows just enough to keep his room; a man who fits does not', () => {
  const s = field(), v = put(s, 'saloon'), cls = s.vehicleClass(v), C = cls.cab;
  const q = seated(s, v, cls)[0];
  q.c._rideB = body(1.78);
  assert.equal(s.aboardSite(v, q.c, null, {}).stoop, 0, 'a man of 1.78 m fits');
  q.c._rideB = body(1.95);
  const o = s.aboardSite(v, q.c, null, {}), cr = AB.crownOf(q.c._rideB);
  assert(o.stoop > 0.1 && o.stoop < AB.cab.most, 'a man of 1.95 m bows (' + (o.stoop * 180 / Math.PI).toFixed(1) + ' deg)');
  assert(Math.abs(o.z + cr * Math.cos(o.stoop) - (C.roof - AB.cab.clear)) < 1e-6, 'bowed, his helmet is at his room under the roof, no lower');
  q.c._rideB = body(2.02);
  assert(s.aboardSite(v, q.c, null, {}).stoop > o.stoop, 'a taller man bows further');
});

test('a carrier\'s men sit over their bay\'s floor, and its ramp lets down from that floor', () => {
  const s = field();
  for (const key of ['caiman', 'otter', 'terrapin']) {
    const v = put(s, key), cls = s.vehicleClass(v), C = cls.cab;
    const men = seated(s, v, cls).filter((q) => q.c.passenger);
    assert(men.length === cls.seats, key + ': all its men seated');
    for (const q of men) assert(q.o.z > C.floor + 0.2, key + ': hips over the floor');
    const ramp = s.doorsOf(v).find((d) => d.s.kind === 'drop');
    /* (Room aboard 7.165: its hinge its own thickness under the floor, so that let down its face lies flush with it) */
    assert(ramp && Math.abs(ramp.s.way.floor - C.floor) < 1e-9 && Math.abs(ramp.s.p[2] + ramp.s.t - C.floor) < 1e-9, key + ': the ramp\'s floor is the bay\'s');
  }
});

test('an H-60\'s riders ride stooped under its low cabin, a Mi-8\'s sit up', () => {
  const lean = {};
  for (const kind of ['h60', 'mi8']) {
    S.settings = { mode: 'battle', mapSize: 600, biome: 'summer', seed: 4 };
    const s = new S(4); s.setAutoplay(true);
    for (const u of s.units) { u.team = 0; u.x = 10; u.y = 10 + (u.id % 60) * 3.5; u.path = []; u.goal = null; }
    s.step(DT);
    const at = s.rotorSpot({ x: 150, y: 300 }, CinderRotors.TYPES[kind], 150);
    const h = s.rotorMake(kind, 0, { x: at.x, y: at.y, h: 0, speed: 0, angle: 0, state: 'LANDED', callsign: 'RIDE 1' });
    for (const u of s.units.filter((u) => u.alive && !u.vehicleCrew && !u.mounted).slice(0, 8)) s.rotorBoard(h, u);
    for (let i = 0; i < 60; i++) s.step(DT);
    const R = h.ride.filter(Boolean).map((c) => c.ride).filter(Boolean);
    assert(R.length >= 6, kind + ': its men ride');
    lean[kind] = R.reduce((a, r) => a + r.th, 0) / R.length;
  }
  assert(lean.h60 > lean.mi8 + 4 * Math.PI / 180, 'stooped under the H-60\'s ceiling (' + (lean.h60 * 180 / Math.PI).toFixed(1) + ' against ' + (lean.mi8 * 180 / Math.PI).toFixed(1) + ' deg)');
});

console.log(n + ' of 4 passed');

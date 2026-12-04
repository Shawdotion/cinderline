/* No clipping 7.157: men into and out of cars without going through them (doorway.ts, aboard.ts, gl-world.ts), measured in
   the page by the gallery's clip measure (tools/gallery/page/marks/clip7155.js). Here, the battle's side of it:
   - a patrol car's passengers are its cage's three, three places, the middle man forward between the two beside him
   - a man in his pack sits forward of his seat's back by the pack; a crewman has none
   - crouched in a saloon's low doorway his helmet is under its head at his bow (his hips lowered for it); in a Mule's
     high one his crouch is as it was
   - two men by one door: the man for the middle seat goes in first, the man by the door comes out first (Room aboard: three
     across a back seat are civilians; three soldiers in plates no longer fit one, aboard.ts seatFits)
   - a van's back doors are a way into its load space (Room aboard: they had been left to the older boarding)
   Shape and direction, not golden numbers. node tests/test-noclip-7157.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, AB = S.aboardModel, WAY = S.doorWayModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', timeOfDay: 'day', weather: 'CLEAR' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = [];
  return s;
}
const put = (s, key) => { const v = s.makeVehicle(0, key, { x: 100, y: 100 + s.vehicles.length * 12, angle: 0 }, key + s.vehicles.length); v.path = []; s.ensureVehicle(v); v.occupants = []; v.seatsEmptied = true; v.crew = (v.crew || []).filter((c) => !c.passenger); return v; };
const man = (s, x, y) => { const u = s.newInfantry(0, 'RIFLE', 'BLUE 1', { x, y }); if (s.ensurePerson) s.ensurePerson(u); return u; };
const pass = (i) => ({ passenger: true, seat: i, side: i % 2 ? 1 : -1, row: Math.floor(i / 2), station: '' });

test('a patrol car seats three in its cage: three places, the middle man forward', () => {
  const s = field(), v = put(s, 'patrolcar'), cls = s.vehicleClass(v);
  assert.equal(cls.seats, 3, 'its passengers are the cage\'s three (its two in front are its stations)');
  const o = [0, 1, 2].map((i) => s.aboardSite(v, pass(i), null, {}));
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert(Math.hypot(o[i].x - o[j].x, o[i].y - o[j].y) > 0.45, 'seats ' + i + ' and ' + j + ' apart');
  assert(o[1].x > o[0].x + 0.1 && o[1].x > o[2].x + 0.1, 'the middle man sits forward of the two beside him');
});

test('a man in his pack sits forward of his seat\'s back by it; a crewman has none', () => {
  const s = field(), v = put(s, 'saloon'), u = man(s, 90, 90), pk = S.packOf(u);
  assert(pk && pk.out > 0.05, 'a rifleman carries a pack');
  const bare = s.aboardSite(v, pass(1), null, {}), packed = s.aboardSite(v, { ...pass(1), unitId: u.id }, null, {});
  assert(packed.x > bare.x + 0.05, 'his seat is forward of the bare one by his pack (' + (packed.x - bare.x).toFixed(2) + ' m)');
  assert.equal(S.packOf({ ...u, kitRole: 'crew' }), null, 'a crewman rides without one');
});

test('crouched in a saloon\'s low doorway his helmet is under its head; in a Mule\'s high one his crouch is as it was', () => {
  const s = field(), sal = put(s, 'saloon'), mule = put(s, 'utility');
  const crouchIn = (v, seat) => {
    const u = man(s, v.x - 0.4, v.y + 2.4), L = s.doorsOf(v), di = WAY.doorOf(s, v, seat, null);
    const W = s.wayStart(u, v, 'in', di, seat, null);
    assert(W && W.kind === 'hinge', 'a way in by its door (' + v.vehicleClass + ' di ' + di + ' ' + (W && W.kind) + ')');
    const step = W.beats.find((b) => b.k === 'step').pose, before = W.beats.find((b) => b.k === 'before').pose;
    const leg = before.z - 0.02, bd = s.bodyOf ? s.bodyOf(u) : null, H = bd && bd.stature || 1.78;
    const crown = H - leg + AB.cab.helmet, d = L[di].s.way;
    u.board = null; if (s._wayMen) s._wayMen.delete(u);
    return { step, leg, crown, d };
  };
  const a = crouchIn(sal, 3);
  assert(a.step.z + a.crown * Math.cos(a.step.lean) <= a.d.top - WAY.duck + 1e-6, 'his helmet under the saloon\'s doorway head');
  assert(a.step.z < a.d.sill + 0.85 * 0.78 * a.leg - 0.1, 'his hips lowered for it (' + a.step.z.toFixed(2) + ' m)');
  assert(a.step.lean <= WAY.bow + 1e-6 || a.step.z <= a.d.sill + 0.5, 'bowed no more than his bow, or as low as he goes');
  const b = crouchIn(mule, 1);
  assert(Math.abs(b.step.z - (b.d.sill + 0.85 * 0.78 * b.leg)) < 0.02, 'the Mule\'s crouch as it was');
});

test('two men by one door: the middle seat\'s man goes in first, the door\'s man comes out first', () => {
  const s = field(), v = put(s, 'saloon'), L = s.doorsOf(v), di = WAY.doorOf(s, v, 1, null);
  assert(di >= 0 && di === WAY.doorOf(s, v, 2, null), 'seats 1 and 2 share a door');
  /* three men on its left: the front seat, and the back seat's outer and middle places by its rear left door */
  const men = [man(s, v.x + 0.6, v.y - 2.4), man(s, v.x - 0.6, v.y - 2.4), man(s, v.x - 1.1, v.y - 2.6)];
  /* (Room aboard: civilians, who squeeze three across it) */
  for (const u of men) { u.civilian = true; u.armour = null; }
  s.mountUp(men.map((u) => u.id), v.id, {});
  const start = new Map(), seatOf = new Map(), inAll = () => men.every((u) => s.embarked(u) && !u.board);
  for (let i = 0; i < 40 * 30 && !inAll(); i++) {
    for (const u of men) if (u.board && !start.has(u)) { start.set(u, s.time); seatOf.set(u, u.board.seat); }
    s.step(1 / 30);
  }
  assert(inAll(), 'all three in');
  const two = men.filter((u) => seatOf.has(u) && WAY.doorOf(s, v, seatOf.get(u), null) === di);
  assert.equal(two.length, 2, 'two of them by the rear left door (seats ' + men.map((u) => seatOf.get(u)).join(', ') + ')');
  const y = L[di].s.p[1], off = (u) => Math.abs(s.aboardSite(v, pass(seatOf.get(u)), null, {}).y - y);
  const [far, near] = off(two[0]) > off(two[1]) ? two : [two[1], two[0]];
  assert(start.get(far) < start.get(near), 'the man for the seat farther from the door went in first');
  const out = new Map();
  s.debus(v.id, 'Debussing');
  for (let i = 0; i < 40 * 30 && out.size < 2; i++) { for (const u of two) if (u.board && u.board.dir === 'out' && !out.has(u)) out.set(u, s.time); s.step(1 / 30); }
  assert.equal(out.size, 2, 'both out by their way');
  assert(out.get(near) < out.get(far), 'the man by the door came out first');
});

test('a van\'s back doors are a way into its load space', () => {
  const s = field(), v = put(s, 'van'), L = s.doorsOf(v), u = man(s, v.x - 4, v.y);
  const back = L.findIndex((d) => d.s.kind === 'hinge' && !d.s.way.along);
  assert(back >= 0, 'it has back doors');
  const W = s.wayStart(u, v, 'in', back, 4, null);
  assert(W && W.kind === 'bay', 'in by them along its floor (Room aboard: they had been left to the older boarding)');
});

console.log(n + ' passed');

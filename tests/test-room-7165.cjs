/* Room aboard 7.165: men ride vehicles with room for them and their kit where men keep it, and the van and the carriers are
   built round their men (aboard.ts, doorway.ts, embark.ts, kit.ts, stow.ts, things.ts, traffic.ts, amphibians.ts, doors.ts;
   drawn in gl-world.ts and gl-vehicles.ts, measured in the page by the gallery's clip and float measures). Here, the
   battle's side of it:
   - a bench takes a man only where his breadth leaves room: three soldiers in plates do not fit a saloon's back seat, three
     civilians do
   - a man sat in a seat with a back has his pack off (on his lap; on a carrier's floor before his boots), sits back against
     the seat at its recline, and has it on again once he is out
   - the van's seats are in its cab and its load space, its cab doors behind its front wheel, and its sliding and back doors
     ways into its load space
   - the Mule's spare belts rest on its deck, and a loose thing meets its deck, not its roof line
   - a carrier's men sit on benches along its walls, and its ramp reaches the ground before they walk it
   Shape and direction, not golden numbers. node tests/test-room-7165.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, WAY = S.doorWayModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', timeOfDay: 'day', weather: 'CLEAR' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = [];
  return s;
}
const put = (s, key) => { const v = s.makeVehicle(0, key, { x: 100, y: 100 + s.vehicles.length * 14, angle: 0 }, key + s.vehicles.length); v.path = []; s.ensureVehicle(v); v.occupants = []; v.seatsEmptied = true; v.crew = (v.crew || []).filter((c) => !c.passenger); return v; };
const man = (s, x, y) => { const u = s.newInfantry(0, 'RIFLE', 'BLUE 1', { x, y }); if (s.ensurePerson) s.ensurePerson(u); return u; };
const plated = (u) => { u.armour = { plate: { limit: 0.8, front: 1, belly: 0.5, side: 0.3 } }; return u; };
const pass = (i) => ({ passenger: true, seat: i, side: i % 2 ? 1 : -1, row: Math.floor(i / 2), station: '' });

test('three soldiers in plates do not fit a saloon\'s back seat; three civilians of middling build do', () => {
  const s = field(), v = put(s, 'saloon');
  const sol = [0, 1, 2, 3].map((i) => plated(man(s, 90 - i, 90)));
  assert.equal(s.seatsFor(v, sol), 3, 'the front seat and two in the back');
  assert(s.takeSeat(v, sol[1], 1) && s.takeSeat(v, sol[2], 3), 'two soldiers at the back seat\'s ends');
  assert(!s.seatFits(v, 2, sol[3]), 'no third soldier between them');
  /* civilians: the three narrowest of eight (builds differ, and three broad men do not fit one either) */
  const civ = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const u = man(s, 90 - i, 80); u.civilian = true; u.armour = null; return u; })
    .sort((p, q) => s.seatRoomOf(p).w - s.seatRoomOf(q).w).slice(0, 3);
  const w = put(s, 'saloon');
  assert(s.takeSeat(w, civ[0], 1) && s.takeSeat(w, civ[1], 3), 'two civilians at its ends');
  assert(s.seatFits(w, 2, civ[2]), 'a third between them, squeezed');
  const a = s.seatRoomOf(sol[0]), c = s.seatRoomOf(civ[0]);
  assert(a.w > c.w + 0.03 && a.hard && !c.hard, 'a soldier in plates takes more of a bench than a civilian, and gives none (' + a.w.toFixed(2) + ' vs ' + c.w.toFixed(2) + ' m)');
});

test('sat in a seat with a back his pack is off and he sits back against it; out, it is on again', () => {
  const s = field(), v = put(s, 'saloon'), u = man(s, 90, 90), pk = S.packOf(u);
  assert(pk, 'a rifleman carries a pack');
  const on = s.aboardSite(v, { ...pass(1), unitId: u.id, packOnSite: true }, null, {});
  assert(s.takeSeat(v, u, 1), 'he takes his seat');
  assert(u.packOff && u.packOff.where === 'lap' && S.packOn(u) === null, 'his pack is off, on his lap');
  const off = s.aboardSite(v, { ...pass(1), unitId: u.id }, null, {});
  assert(on.x > off.x + 0.1, 'he sits back by its depth (' + (on.x - off.x).toFixed(2) + ' m)');
  assert(off.recline > 0.2 && on.recline === 0, 'sat back at the seat\'s recline, not with his pack on (' + off.recline.toFixed(2) + ')');
  assert.equal(off.gun, 'down', 'his rifle muzzle down between his knees under the roof');
  u.mounted = null; u.embarkedUnit = false;
  assert(S.packOn(u), 'out of the car, it is on his back');
});

test('the van: its seats in its cab and load space, its cab doors behind its front wheel, its back doors a way in', () => {
  const s = field(), v = put(s, 'van'), cls = s.vehicleClass(v), B = cls.cab.box, L = s.doorsOf(v);
  for (let i = 0; i < cls.seats; i++) {
    const o = s.aboardSite(v, pass(i), null, {});
    const inBox = o.x > B.x[0] + 0.25 && o.x < B.x[1] - 0.25, inCab = o.x > B.x[1] + 0.2 && o.x < 1.5;
    assert(inBox || inCab, 'seat ' + i + ' in its cab or its load space (x ' + o.x.toFixed(2) + ')');
    assert(Math.abs(o.y) + 0.28 <= B.wall + 1e-6, 'seat ' + i + ' clear of the wall');
  }
  const cab = L.find((d) => d.s.kind === 'hinge' && d.s.way.along), ax = cls.running.axles[0];
  assert(cab.s.way.along[1] <= ax.x - cls.running.r + 0.06, 'its cab door behind its front wheel (' + cab.s.way.along[1].toFixed(2) + ' vs axle ' + ax.x + ')');
  const back = L.findIndex((d) => d.s.kind === 'hinge' && !d.s.way.along), slide = L.findIndex((d) => d.s.kind === 'slide');
  assert.equal(WAY.doorKind(L[back]), 'bay', 'its back doors a way into its load space');
  assert.equal(WAY.doorKind(L[slide]), 'bay', 'and its sliding door');
  const W = s.wayStart(man(s, v.x - 4, v.y), v, 'in', back, 4, null);
  assert(W && W.beats.some((b) => b.k === 'walk') && W.beats.some((b) => b.k === 'pack'), 'in along its floor to his place, his pack off once sat');
});

test('the Mule\'s spare belts rest on its deck, and a loose thing meets its deck', () => {
  const s = field(), v = put(s, 'utility'), cls = s.vehicleClass(v);
  for (let i = 0; i < 60; i++) s.step(1 / 30);
  assert(v.rack && v.rack.length, 'its gun\'s spare belts are in a rack');
  for (const t of v.rack) {
    /* in the hull's own frame (it rides the hull, which sits on its springs: things.ts keepAboard) */
    assert(t.hl, 'riding the hull');
    const low = t.hl[2] - t.h / 2;
    assert(Math.abs(low - cls.deck.z) < 0.01, 'a box\'s bottom on the deck (' + low.toFixed(3) + ' vs ' + cls.deck.z + ')');
    assert(t.lashed, 'lashed');
  }
  const deck = cls.thingBody.find((p) => p[7] === 'deck');
  assert(deck && Math.abs(deck[5] - cls.deck.z) < 1e-9, 'its shape for loose things has the deck at the deck\'s top');
});

test('a carrier\'s men sit along its walls, their packs before their boots; its ramp reaches the ground first', () => {
  const s = field();
  for (const key of ['caiman', 'otter', 'terrapin']) {
    const v = put(s, key), cls = s.vehicleClass(v), BY = cls.cab.bay;
    for (let i = 0; i < cls.seats; i++) {
      const o = s.aboardSite(v, pass(i), null, {});
      /* (by its wall; the Otter's bench stands off its V-hull's sloped side) */
      assert(Math.abs(o.y) > BY.wall - 0.4 && Math.abs(o.y) < BY.wall - 0.2, key + ' seat ' + i + ' on a bench by the wall');
      assert(o.x > BY.x[0] + 0.25 && o.x < BY.x[1] - 0.3, key + ' seat ' + i + ' inside its bay');
      assert.equal(o.stow, 'feet', key + ': his pack before his boots');
    }
    const d = s.doorsOf(v).find((x) => x.s.ram);
    s.doorRam(v, d, true);
    for (let i = 0; i < 15 * 30 && !d.rest; i++) s.step(1 / 30);
    assert(d.rest, key + ': its ramp let down onto the ground');
  }
  const v = put(s, 'caiman'), u = man(s, v.x - 7, v.y - 0.3), W = s.wayStart(u, v, 'in', s.doorsOf(v).findIndex((x) => x.s.ram), 0, null);
  assert(W && W.kind === 'ramp' && W.beats[0].act === 'ramp', 'a man\'s way in waits for the ramp first');
});

console.log(n + ' passed');

/* Real sides 7.239: every driver sits on his real vehicle's side. The battle's traffic keeps to the right, and a vehicle of
   such a country is driven from the left: the Mule (an HMMWV), the saloon, the van, the patrol car, the field transport
   (an M35), the low-loader, the tractor unit, the bowser, the crash tender and the tug. A British type is driven from the
   right: the Jackal (a Supacat's) and the 3-tonner (a Bedford's or a MAN's). Tracked and amphibious hulls put their driver
   at the left of the front, as an M113's, a Warrior's, a Bradley's, a CVR(T)'s, a Sherman's and an AAV7's are, their engines
   beside him on the right; the Basilisk's sits on its middle line, as an M1's. The world is x east, y south: a vehicle's
   +y is its right. Shape and direction:
   - each class's driver's side (boarding.js driveSide), and his seat on it (crewAt, seatAt, a lorry's sheet)
   - the door that lets him in is on his side (doors.ts), the 3-tonner's driver's door where he works (places.ts)
   - a van's sliding door on the kerb's side, away from its driver, its cab's bench beside him and two of its load seats
     behind the door; men board it by its doors there (traffic.ts)
   - a tracked or amphibious hull's driver's hatch on its left (the Basilisk's on its middle line), his way out down that
     side, and a carrier's and a reconnaissance vehicle's engine on the right beside him (hull-plan.ts)
   node tests/test-realsides-7239.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, B = S.boardingModel, C = S.vehicleClasses;
let n = 0;
function test(name, f) { try { f(); console.log('PASS ' + name); n++; } catch (e) { console.log('FAIL ' + name + ': ' + String(e.message).split('\n')[0]); process.exitCode = 1; } }
/* -1 his left, +1 his right: what each real vehicle has */
const REAL = { utility: -1, guntruck: 1, saloon: -1, van: -1, patrolcar: -1, lorry: 1, truck: -1, lowloader: -1, tractor: -1, bowser: -1, tender: -1, tug: -1 };
function sandbox() { S.settings = { mode: 'sandbox', mapSize: 240, environment: 'barren', fires: 'off', drones: 0 }; return new S(3); }

test('Each class drives from its real side, and its driver sits on it', () => {
  const s = sandbox(), out = [];
  for (const [key, side] of Object.entries(REAL)) {
    const cls = C[key];
    if (!cls) { out.push(key + ' (none)'); continue; }
    assert.equal(B.driveSide ? B.driveSide(cls) : 1, side, key + ' is driven from its ' + (side > 0 ? 'right' : 'left'));
    let y = null;
    if (cls.crewAt && cls.crewAt.Driver) y = cls.crewAt.Driver[1];
    else if (S.lorryModel && cls.lorry && !cls.civilCar && !cls.police) {
      const sh = S.lorryModel.sheetOf(s, { vehicleClass: key, w: cls.w, d: cls.d });
      const seat = sh && sh.parts && sh.parts.find(p => p.k === 'seat.driver');
      if (seat) y = seat.y;
    }
    if (y == null) y = B.seatAt(cls, 'Driver', cls.w || 5, cls.d || 2.2)[1];
    assert(Math.sign(y) === side, key + ': his seat at y ' + y.toFixed(2) + ' (+ is its right)');
    out.push(key + ' ' + (side > 0 ? 'R' : 'L'));
  }
  console.log('  ' + out.join(', '));
});

test('The door that lets the driver in is on his side; the 3-tonner\'s driver\'s place where he works', () => {
  const s = sandbox(), VD = S.vehicleDoorModel;
  for (const key of ['utility', 'saloon', 'patrolcar', 'van', 'truck', 'lorry']) {
    const cls = C[key]; if (!cls) continue;
    const L = VD.specsOf(s, { vehicleClass: key, w: cls.w, d: cls.d });
    const dd = L.find(q => q.serves && q.serves.st && q.serves.st.includes('Driver'));
    if (!dd) continue;   // a class with no door of its own for him (the sheet's doors only where it has a cab's)
    assert.equal(dd.side, B.driveSide(cls), key + ': his door on his side');
  }
  for (const [key, side] of [['lorry', 1], ['truck', -1]]) {
    const v = { vehicleClass: key, x: 100, y: 100, angle: 0.7, w: C[key].w, d: C[key].d }, p = s.placeDoor(v, 'cab');
    const lat = (p.x - v.x) * -Math.sin(v.angle) + (p.y - v.y) * Math.cos(v.angle);
    assert(Math.sign(lat) === side, key + ': where he gets in, ' + lat.toFixed(2) + ' m to its right');
  }
});

test('A van: its sliding door on the kerb\'s side, away from its driver; its bench beside him; boarded there', () => {
  const s = sandbox(), cls = C.van, D = B.driveSide(cls), VD = S.vehicleDoorModel;
  const slide = VD.specsOf(s, { vehicleClass: 'van' }).find(q => q.kind === 'slide');
  assert.equal(slide.side, -D, 'the sliding door on the side away from the driver');
  assert(cls.seatAt[0][1] * D < 0 && cls.seatAt[1][1] * D < 0, 'the cab\'s bench beside him, on the other side');
  const back = cls.seatAt.slice(2), near = back.filter(q => Math.sign(q[1]) === slide.side);
  assert.equal(near.length, 2, 'two of the load seats on the door\'s side, behind it'); assert(near.every(q => q[0] < -0.95), 'behind the door\'s opening');
  for (const d of B.kinds.van.doors.slice(0, 2)) assert.equal(Math.sign(d.y), slide.side, 'boarded by the door where it hangs');
});

test('Tracked and amphibious: the driver\'s hatch on the left, the Basilisk\'s on its middle line, the engines beside them', () => {
  const s = sandbox();
  for (const key of ['carrier', 'recce', 'tank', 'saker', 'caiman', 'otter']) {
    if (!C[key]) continue;
    const v = s.makeVehicle(1, key, { x: 60 + Object.keys(C).indexOf(key) * 12, y: 120, angle: 0.9 }, 'v' + key), o = {};
    s.hatchPoint(v, 'Driver', o);
    if (key === 'tank') assert(Math.abs(o.y) < .05, 'the Basilisk\'s driver on its middle line: ' + o.y.toFixed(2));
    else assert(o.y < -.2, key + ': his hatch on its left, ' + o.y.toFixed(2) + ' m');
    if (key !== 'tank') assert(B.hatches.Driver.y < 0, 'his way out down his own side');
    if (key === 'carrier' || key === 'recce') {
      for (let i = 0; i < 3; i++) s.step(1 / 30);
      const pl = S.hullPlan(s, v), bays = pl && (pl.bays || pl.solids), eng = bays && bays.find(b => b.name === 'engine' || b.part === 'engine' || b.k === 'engine');
      assert(eng, key + ': no engine in its plan');
      const r0 = eng.r0 != null ? eng.r0 : eng.y0, r1 = eng.r1 != null ? eng.r1 : eng.y1;
      assert(r0 > 0 && r1 > 0, key + ': its engine on the right, beside him (' + r0.toFixed(2) + ' to ' + r1.toFixed(2) + ')');
    }
  }
});
console.log(n + ' passed');

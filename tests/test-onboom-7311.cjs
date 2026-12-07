/* On the boom 7.311: shape and direction.
   - swung all the way round a saloon in the open, the camera keeps the car dead on its line of sight, at the boom's
     length for its size, over it
   - swung towards a house beside it, the boom stops short of the wall (the battle's own ray) and the camera is in no
     building; swung away, it is its whole length again
   - the boom trails a turn of the hull and catches it up; a bike's boom is shorter than a saloon's, a tank's longer
   node tests/test-onboom-7311.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, CB = S.chaseBoomModel;
let n = 0; const test = (name, f) => { f(); console.log('ok   ' + name); n++; };

S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'],
  environment: 'urban', mode: 'skirmish', mapSize: 240, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none' };
const s = new S(4); for (let i = 0; i < 3; i++) s.step(1 / 30);
const B = s.buildings, inB = (x, y, z) => B.some((b) => Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.d / 2 && z < s.heightAt(b.x, b.y) + (b.top || 6));
const ground = (x, y) => s.heightAt(x, y);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const car = s.makeVehicle(0, 'saloon', { x: 10, y: 10, angle: 0 }, 'boom'); car.path = []; car.manual = true;
const Z = CB.size(car.w, car.d, car.h);
const at = (x, y, head, yaw, st, dt) => CB.place(s, st || {}, { x, y, z: s.heightAt(x, y) + Z.up, head, yaw, pitch: CB.droop, reach: Z.reach, zoom: 1, dt: dt || 0, ignore: car, ground, snap: !st }, {});

test('Swung all the way round a saloon in the open, the car stays dead on the line of sight at its boom\'s length, over it', () => {
  /* the open: the middle of the widest road's crossing with nothing within the boom */
  let p = null;
  for (let x = 20; x < s.map.w - 20 && !p; x += 2) for (let y = 20; y < s.map.h - 20 && !p; y += 2)
    if (!B.some((b) => Math.abs(x - b.x) < b.w / 2 + 14 && Math.abs(y - b.y) < b.d / 2 + 14)) p = { x, y };
  assert(p, 'no open ground 14 m from every building');
  car.x = p.x; car.y = p.y;
  for (let k = 0; k < 16; k++) {
    const yaw = -Math.PI + 2 * Math.PI * k / 16, o = at(p.x, p.y, 0.3, yaw);
    const off = Math.abs(wrap(Math.atan2(p.y - o.y, p.x - o.x) - o.yaw));
    assert(off < 1e-9, 'swung ' + (yaw * 180 / Math.PI).toFixed(0) + ' deg the car is ' + off + ' rad off the line of sight');
    assert(!o.stopped && Math.abs(o.d - Z.reach) < 1e-9, 'in the open the boom is its whole ' + Z.reach.toFixed(2) + ' m (' + o.d.toFixed(2) + ')');
    assert(o.z > o.pz + 1, 'the camera over the pivot looking down (' + (o.z - o.pz).toFixed(2) + ' m)');
  }
  assert(Math.abs(Z.reach - 9.18) < 0.05, 'a saloon\'s boom ' + Z.reach.toFixed(2) + ' m');
});

test('Swung towards a house beside it, the boom stops short of the wall and the camera is in no building; swung away, its whole length', () => {
  const h = B.filter((b) => b.w > 8 && b.d > 8).sort((a, b) => b.w * b.d - a.w * a.d)[0];
  /* 3.5 m off its east face, heading north along it: a swing of +90 deg looks east, the camera to the west, at the house */
  const x = h.x + h.w / 2 + 3.5, y = h.y, head = -Math.PI / 2;
  car.x = x; car.y = y;
  const towards = at(x, y, head, Math.PI / 2), away = at(x, y, head, -Math.PI / 2);
  assert(towards.stopped && towards.d < 3.5, 'towards the house the boom ' + towards.d.toFixed(2) + ' m of ' + towards.want.toFixed(2));
  assert(towards.x > h.x + h.w / 2 && !inB(towards.x, towards.y, towards.z), 'the camera outside the house at x ' + towards.x.toFixed(2) + ' (its face ' + (h.x + h.w / 2).toFixed(2) + ')');
  assert(!away.stopped && Math.abs(away.d - Z.reach) < 1e-9, 'away from it the whole boom (' + away.d.toFixed(2) + ')');
  /* switched off, the line of sight is not asked and the boom goes into the house: what the ray is there for */
  CB.ray = false; const blind = at(x, y, head, Math.PI / 2); CB.ray = true;
  assert(inB(blind.x, blind.y, blind.z), 'without the ray the camera would be in the house');
});

test('The boom trails a turn of the hull and catches it up; a bike\'s is shorter than a saloon\'s, a tank\'s longer', () => {
  car.x = 10; car.y = 10;
  const st = {}; CB.place(s, st, { x: 10, y: 10, z: Z.up, head: 0, yaw: 0, pitch: CB.droop, reach: Z.reach, zoom: 1, dt: 0, ignore: car, ground, snap: true }, {});
  const q = { x: 10, y: 10, z: Z.up, head: Math.PI / 2, yaw: 0, pitch: CB.droop, reach: Z.reach, zoom: 1, dt: 1 / 60, ignore: car, ground };
  CB.place(s, st, q, {});
  const want1 = (Math.PI / 2) * (1 - Math.exp(-(1 / 60) / CB.tauYaw));
  assert(Math.abs(st.psi - want1) < 1e-9, 'one frame after a quarter turn the boom has come ' + st.psi.toFixed(4) + ' rad (' + want1.toFixed(4) + ')');
  for (let i = 0; i < 120; i++) CB.place(s, st, q, {});
  assert(Math.abs(wrap(st.psi - Math.PI / 2)) < Math.PI / 180, 'two seconds on it is behind the hull (' + ((Math.PI / 2 - st.psi) * 180 / Math.PI).toFixed(2) + ' deg off)');
  const bike = CB.size(2.07, 0.75, 1.15).reach, tank = CB.size(7.6, 3.6, 2.45).reach;
  assert(bike < Z.reach && Z.reach < tank, 'booms: bike ' + bike.toFixed(1) + ', saloon ' + Z.reach.toFixed(1) + ', tank ' + tank.toFixed(1));
});

console.log(n + ' checks passed');

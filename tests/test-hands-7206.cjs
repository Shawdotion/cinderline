/* In both hands 7.206: things held where hands hold them, and the gun in his hands thrown. Shape and direction:
   - a rifle is held by its pistol grip and its handguard, a hand's breadth or three apart; a sack by its two ears at its
     ends; a crate by its end handles; a can or an ammunition box by its handle, one hand
   - Shift+G: the rifle in his hands leaves them as a thing, goes across both hands, is thrown at a mark 4 m off, and lies on
     the ground near it for whoever takes it up; his hands are free after
   node tests/test-hands-7206.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function man() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const w of s.units) if (w !== u && Math.hypot(w.x - u.x, w.y - u.y) < 40) w.x += 80;
  s.possess(u); s.playerStance(u, 'stand'); u.ctrl.yaw = 0;
  for (let i = 0; i < 20; i++) s.step(dt);
  return { s, u };
}
const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

test('each thing is held where hands hold it', () => {
  const { s, u } = man();
  const out = {};
  for (const k of ['sandbag', 'crate', 'ammo', 'jerrycan', 'carton']) {
    const t = s.thingAdd(k, { x: u.x + 1, y: u.y, yaw: Math.PI / 2 });
    const R = S.thingGripAt(t, 'R', u.x, u.y, 0), L = S.thingGripAt(t, 'L', u.x, u.y, 0);
    out[k] = { R, L, t };
  }
  const bag = out.sandbag, crate = out.crate;
  assert.ok(Math.abs(d3(bag.R, bag.L) - 0.92 * bag.t.l) < 0.02, 'a sack by its two ears: ' + d3(bag.R, bag.L).toFixed(2));
  assert.ok(d3(crate.R, crate.L) > crate.t.l, 'a crate by its end handles, outside its ends: ' + d3(crate.R, crate.L).toFixed(2));
  /* the right hand to the end on his right: he faces +x, and the battle's right of that is +y */
  assert.ok(bag.R.y > bag.L.y, 'the right hand to the end on his right');
  assert.ok(out.ammo.L && out.ammo.R.z > out.ammo.t.pz + out.ammo.t.h / 2, 'an ammunition box by the handle on its top');
  console.log('  sack ears ' + d3(bag.R, bag.L).toFixed(2) + ' m apart, crate handles ' + d3(crate.R, crate.L).toFixed(2) + ', carton ' + d3(out.carton.R, out.carton.L).toFixed(2));
});

test('Shift+G: the rifle in his hands thrown across both hands, near the mark, on the ground for the taking', () => {
  const { s, u } = man();
  const at = { x: u.x + 4, y: u.y }; at.z = s.heightAt(at.x, at.y);
  const r = s.playerThrowWeapon(u, at);
  assert.ok(r.ok, r.words);
  console.log('  ' + r.words);
  const t = r.thing;
  assert.equal(t.kind, 'gun');
  const g = S.thingGripAt(t, 'R', u.x, u.y, u.angle), gl = S.thingGripAt(t, 'L', u.x, u.y, u.angle), sep = d3(g, gl);
  assert.ok(sep > 0.25 && sep < 0.5, 'its pistol grip and handguard: ' + sep.toFixed(2));
  for (let i = 0; i < 300; i++) { s.step(dt); if (!t.held && t.asleep && i > 30) break; }
  const off = Math.hypot(t.px - at.x, t.py - at.y);
  console.log('  it rests ' + off.toFixed(2) + ' m from the mark');
  assert.ok(off < 1.5, 'near the mark');
  assert.ok((s.groundItems || []).includes(t.item), 'on the ground for whoever takes it up');
  assert.ok(!u.carry && !u.hands, 'his hands free');
});
console.log(n + ' passed');

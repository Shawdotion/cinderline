/* Take hold 7.43.2: the player's own hands on things. The man under the player's hand takes what his eye's ray meets
   within his reach, puts it down where he looks (on the ground or on top of another thing), throws it to land where he
   looks (as hard as his arms allow, no harder), and given back to his section with it in his hands puts it down himself.
   node tests/test-takehold-7432.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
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
const run = (s, sec) => { for (let i = 0; i < sec * 30; i++) s.step(dt); };
/* his eye's ray to a point: from 1.62 m over his feet */
function eyeTo(s, u, p) {
  const e = { x: u.x, y: u.y, z: s.heightAt(u.x, u.y) + 1.62 }, dx = p.x - e.x, dy = p.y - e.y, dz = p.z - e.z, l = Math.hypot(dx, dy, dz);
  return s.lookHit(e, { x: dx / l, y: dy / l, z: dz / l }, 2.6);
}
function takeIt(s, u, t) {
  const L = eyeTo(s, u, { x: t.px, y: t.py, z: t.pz });
  assert.ok(L && L.thing === t, 'his eye\'s ray meets it');
  const r = s.playerTake(u, L.thing);
  assert.ok(r.ok, r.words);
  const t0 = s.time; while (u.hands && s.time - t0 < 6) s.step(dt);
  assert.ok(u.carry && u.carry.t === t, 'in his hands');
}

test('He takes what his eye meets within his reach; its weight is his load and it comes up into his arms', () => {
  const { s, u } = man();
  const c = s.thingAdd('crate', { x: u.x + 0.9, y: u.y + 0.1 });
  run(s, 2);
  const load0 = u.carryKg || 0;
  takeIt(s, u, c);
  assert.equal(u.carryKg - load0, c.m);
  assert.ok(c.pz - s.heightAt(c.px, c.py) > 0.8, 'up in his arms');
  /* out of reach, too heavy, lying down: not taken, and he is told why */
  const far = s.thingAdd('crate', { x: u.x - 2.5, y: u.y });
  const drum = s.thingAdd('drum', { x: u.x - 0.3, y: u.y + 1.0 });
  run(s, 1.5);
  const s2 = man(), v = s2.u, near = s2.s.thingAdd('crate', { x: v.x + 0.9, y: v.y });
  run(s2.s, 1.5);
  /* (From life 7.336) with nothing pressing him he takes a man's own time getting down, 3.3 s, not the quickest 1.5 s */
  s2.s.playerStance(v, 'prone');
  for (let i = 0; i < 5 * 30 && v.posture !== 'prone'; i++) s2.s.step(dt);
  assert.equal(v.posture, 'prone', 'down within five seconds');
  assert.match(s2.s.playerCanTake(v, near).words, /get up/);
  s2.s.playerStance(v, 'stand');
  assert.match(s.playerCanTake(u, far).words, /full/);              // his hands are full of the first crate
  s.playerLetFall(u); run(s, 1);
  assert.match(s.playerCanTake(u, far).words, /out of his reach/);
  assert.match(s.playerCanTake(u, drum).words, /onto its rim/);                 // (Heavy things) a full drum is walked on its rim
});

test('E with it in his hands puts it where he looks: on top of another crate, its middle half its height over that crate\'s top', () => {
  const { s, u } = man();
  const a = s.thingAdd('crate', { x: u.x + 0.9, y: u.y });
  const b = s.thingAdd('crate', { x: u.x + 0.5, y: u.y - 0.95, yaw: Math.PI / 2 });
  run(s, 2);
  takeIt(s, u, a);
  run(s, 0.5);
  const topB = b.pz + b.h / 2;
  const L = eyeTo(s, u, { x: b.px, y: b.py, z: topB });
  assert.ok(L && L.thing === b && L.axis === 'z', 'his look meets the other crate\'s top');
  const r = s.playerPut(u, L);
  assert.ok(r.ok && /on the ammunition crate/i.test(r.words), r.words);
  const t0 = s.time; while ((u.hands || u.carry) && s.time - t0 < 8) s.step(dt);
  run(s, 3);
  assert.ok(Math.hypot(a.px - r.at.x, a.py - r.at.y) < 0.15, 'where he looked: ' + Math.hypot(a.px - r.at.x, a.py - r.at.y).toFixed(2));
  assert.ok(Math.abs(a.pz - (topB + a.h / 2)) < 0.06, 'on top: ' + (a.pz - topB).toFixed(3));
});

test('G throws it to land where he looks while his arms can carry it there, and short at his most beyond (the stray switched off)', () => {
  /* (The throw 7.205) the stray is the man's own now, not S.throwSigma's: his muscles, his timing, his aim and his belief
     of his own throw (throwing.ts vary). With it, 41 men's sandbags fell 1.7 cm long on average, 14 cm either way. */
  const TB = S.throwModel, vary = TB.vary;
  TB.vary = Object.fromEntries(Object.keys(vary).map(k => [k, [0, 0]]));
  try {
    for (const [D, near] of [[2, true], [7, false]]) {
      const { s, u } = man();
      const g = s.thingAdd('sandbag', { x: u.x + 0.75, y: u.y });
      run(s, 1.5);
      takeIt(s, u, g);
      run(s, 0.5);
      const tgt = { x: u.x + Math.cos(u.angle) * D, y: u.y + Math.sin(u.angle) * D }; tgt.z = s.heightAt(tgt.x, tgt.y);
      const r = s.playerThrowThing(u, tgt), hurt0 = (u.wounds || []).length;
      assert.ok(r.ok, r.words);
      let touch = null; const t0 = s.time;
      while (s.time - t0 < 6) { s.step(dt); if (!g.held && !touch && g.pz - s.heightAt(g.px, g.py) < g.h / 2 + 0.03) touch = { x: g.px, y: g.py }; if (touch && g.asleep) break; }
      assert.ok(touch, 'it came down');
      const off = Math.hypot(touch.x - tgt.x, touch.y - tgt.y), out = Math.hypot(touch.x - u.x, touch.y - u.y);
      if (near) assert.ok(off < 0.15, 'landed where he looked: ' + off.toFixed(2));
      /* (The throw 7.205) beyond his most he throws with all his strength and it falls short; his most in the words is what he
         believes of his own throw (throwing.ts), out by his own settled error, so it lands near it, not on it */
      else { assert.match(r.words, /fall short/); assert.ok(r.plan.eps > 0.99 && out < D - 2 && Math.abs(out - r.most) < 0.3 * r.most, 'short, at his most: ' + out.toFixed(2) + ' of ' + r.most.toFixed(2)); }
      assert.equal((u.wounds || []).length, hurt0, 'what leaves his hands does not strike him');
    }
  } finally { TB.vary = vary; }
});

test('Given back to his section with it in his hands, he puts it down himself; a click lets it fall', () => {
  const { s, u } = man();
  const g = s.thingAdd('jerrycan', { x: u.x + 0.7, y: u.y });
  run(s, 1.5);
  takeIt(s, u, g);
  s.release(u);
  const t0 = s.time; while ((u.hands || u.carry) && s.time - t0 < 8) s.step(dt);
  assert.ok(!u.carry && !g.held, 'put down');
  run(s, 2);
  assert.ok(g.pz - s.heightAt(g.px, g.py) < 0.4, 'on the ground');
  const v = man(), c = v.s.thingAdd('crate', { x: v.u.x + 0.9, y: v.u.y });
  run(v.s, 1.5);
  takeIt(v.s, v.u, c);
  assert.ok(v.s.playerLetFall(v.u).ok && !v.u.carry && !c.held, 'let fall');
});

test('Through his eyes his rifle is down on its sling while he lifts and carries, and up again once he has put it down', () => {
  const { s, u } = man();
  const c = s.thingAdd('crate', { x: u.x + 0.9, y: u.y });
  run(s, 1.5);
  const L = eyeTo(s, u, { x: c.px, y: c.py, z: c.pz });
  assert.ok(s.playerTake(u, L.thing).ok);
  let most = 0, last = 0;
  while (u.hands) { s.step(dt); const H = S.handsPoseAt(s, u, s.time); if (H) { most = Math.max(most, H.down); last = H.down; } }
  assert.ok(most > 0.99 && last > 0.99, 'down by the lift\'s end, and stays down: ' + last.toFixed(2));
  assert.equal(S.handsPoseAt(s, u, s.time).down, 1, 'carrying: down');
  s.playerPut(u, null);
  let end = 1; while (u.hands) { s.step(dt); const H = S.handsPoseAt(s, u, s.time); if (H) end = H.down; }
  assert.ok(end < 0.05, 'up again as he mounts it: ' + end.toFixed(2));
});
console.log(n + ' passed');

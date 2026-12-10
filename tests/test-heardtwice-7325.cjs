/* Heard twice 7.325: shape and direction.
   - a guess heard past the edge of the ground is brought back along the line it was heard on, not slid along the edge
   - a section's enemy is what its men saw or two of them heard: one man's nearer hearing loses to two men's further one,
     and alone it is the enemy only as a guess (once); a crack's guess is never more than that, nor one man heard twice
   - a man lays no area fire on that guess, and does on any other point; a base of fire, an attack and a pinned man's
     covering fire are put only on what was seen or heard twice
   - in a skirmish no area round is laid behind every enemy or on the ground's edge, where the old battle laid most of its
     area fire; switched off, the nearest report again
   node tests/test-heardtwice-7325.cjs   (TREE=<game folder> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TW = S.heardTwiceModel;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };
function battle(seed, size) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'],
    environment: 'woodland', mode: 'skirmish', mapSize: size, squads: 3, armour: 'none', transport: 'none', fireSupport: 'none' };
  const sim = new S(seed); sim.setAutoplay(true); return sim;
}
const deg = (a) => a * 180 / Math.PI;

ok('a guess past the edge keeps its bearing: brought back along it, not slid along the edge', () => {
  assert.ok(TW && TW.on === true && typeof S.earOnGround === 'function');
  const sim = battle(1, 180), v = { x: 11, y: 73 };
  for (const th of [Math.PI, Math.PI * .9, -Math.PI * .8, -Math.PI / 2]) {
    const p = S.earOnGround(sim, v, th, 161), b = Math.atan2(p.y - v.y, p.x - v.x);
    assert.ok(Math.abs(deg(b - th)) < .01 || Math.abs(Math.abs(deg(b - th)) - 360) < .01, 'bearing kept at ' + deg(th).toFixed(0));
    assert.ok(p.x >= 1 && p.y >= 1 && p.x <= sim.map.w - 1 && p.y <= sim.map.h - 1, 'on the ground');
  }
  const p = S.earOnGround(sim, v, Math.PI, 161);
  console.log('     161 m heard due west of a man 11 m from the west edge: put at ' + p.x.toFixed(1) + ', ' + p.y.toFixed(1));
});

const sim = battle(1, 180), now = sim.time;
const R = (x, y, by, o = {}) => ({ x, y, time: now, source: 'sound', how: 'report', by, confidence: .35, ...o });
ok('the enemy is what was seen or heard twice; one man\'s hearing alone is a guess, a crack never more', () => {
  const from = { x: 50, y: 50 }, lone = R(62, 50, 101), a = R(150, 50, 102), b = R(156, 53, 103);
  assert.equal(sim.primaryContact([lone, a, b], from).by !== 101, true, 'two men\'s place, 100 m off, over one man\'s at 12 m');
  const g = sim.primaryContact([lone], from);
  assert.ok(g && g.once === true && g.x === 62, 'alone, his place, as a guess');
  assert.ok(sim.primaryContact([R(60, 50, 101, { how: 'crack' }), R(62, 51, 102, { how: 'crack' })], from).once, 'two cracks\' guesses: still a guess');
  assert.ok(sim.primaryContact([lone, R(64, 51, 101)], from).once, 'one man heard twice is one man');
  const seen = { x: 200, y: 50, time: now, source: 'sight', by: 104, confidence: .9 };
  assert.equal(sim.primaryContact([lone, seen], from), seen, 'a man seen 150 m off over one man\'s hearing 12 m off');
  TW.on = false;
  try { assert.equal(sim.primaryContact([lone, a, b], from), lone, 'off: the nearest, as before'); } finally { TW.on = true; }
});

ok('no area fire on a guess; a base of fire, an attack and a pinned man\'s cover only on what was seen or heard twice', () => {
  const u = sim.units.find((m) => m.alive && m.squad); sim.plans = sim.plans || {};
  sim.plans[u.squad] = { ...(sim.plans[u.squad] || {}), contact: { x: 62, y: 50, once: true } };
  assert.equal(sim.firmFire(u, { x: 62.5, y: 50.5 }), false, 'held on the guess');
  assert.equal(sim.firmFire(u, { x: 150, y: 50 }), true, 'free elsewhere');
  const pic = [R(62, 50, 101), R(150, 50, 102), R(156, 53, 103)];
  assert.equal(sim.firmReport(pic, pic[0]), false, 'one man\'s hearing');
  assert.equal(sim.firmReport(pic, pic[1]), true, 'two men\'s');
  assert.equal(sim.firmReport(pic, { ...pic[2], how: 'crack' }), false, 'a crack\'s guess');
  assert.equal(sim.firmReport(pic, { x: 62, y: 50, time: now, source: 'sight', by: 101 }), true, 'a sighting');
  sim.plans[u.squad].contact = null;
});

/* the area rounds a skirmish lays in its first 75 s, and how many lie behind every enemy or on the edge of the ground */
function areaFire(on) {
  TW.on = on;
  const s = battle(3, 180), W = s.map.w, H = s.map.h, able = (v) => v && v.alive && !v.incapacitated;
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  let area = 0, wild = 0;
  const base = S.prototype.shoot;
  S.prototype.shoot = function (u, target, ...rest) {
    const isArea = u.fireAt && typeof u.fireAt.id === 'string' && u.fireAt.id.startsWith('area:') && target === u.fireAt, n0 = this.projectiles.length;
    const r = base.call(this, u, target, ...rest);
    if (isArea && this.projectiles.length > n0) {
      area++;
      const la = Math.atan2(target.y - u.y, target.x - u.x);
      const behind = !this.units.some((v) => able(v) && v.team !== u.team && Math.abs(wrap(Math.atan2(v.y - u.y, v.x - u.x) - la)) <= Math.PI / 2);
      if (behind || target.x <= 1.5 || target.y <= 1.5 || target.x >= W - 1.5 || target.y >= H - 1.5) wild++;
    }
    return r;
  };
  try { while (s.time < 75 && !s.result) s.step(1 / 30); } finally { S.prototype.shoot = base; TW.on = true; }
  return { area, wild };
}
ok('a skirmish lays no area fire behind every enemy or on the edge of the ground; the old battle did', () => {
  const on = areaFire(true), off = areaFire(false);
  console.log('     180 m, seed 3, 75 s: area rounds wild ' + off.wild + ' of ' + off.area + ' off, ' + on.wild + ' of ' + on.area + ' on');
  assert.ok(off.wild > 100 && off.wild > off.area / 2, 'off: most of its area fire');
  assert.equal(on.wild, 0, 'on: none');
});
console.log(n + ' passed');

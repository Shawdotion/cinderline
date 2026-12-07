/* Fill and lay: the player's own sandbag work. With the build menu open (Edge to edge 7.299; nothing is offered unasked),
   E on the ground ahead marks the engineers' wall there from the section's stores; E fills a bag from the soil at the
   engineer's rate; a sandbag in his hands is laid in the
   free place nearest his look that the bags under it can take; laying beside laid bags does not knock them out.
   node tests/test-fillandlay-7436.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, SB = S.sandbagModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function man() {
  /* A test bed, kept open with no aftermath as test-digin-756's and test-tailgate-758's are: his bags take some twelve
     minutes of battle, and a battle decided before they are done steps no more (on Lie of the land's ground this one
     was decided at 368 s, and the test waited on his fill for ever) */
  S.settings = { squads: 2, mapSize: 600, mode: 'economy', aftermath: false };
  const s = new S(741), step = s.step;
  s.step = function (h) { step.call(this, h); if (this.result) { this.result = null; this.endReason = null; } };
  const u = s.units.find(v => v.team === 0 && v.weapon === 'RIFLE');
  for (let i = 0; i < 10; i++) s.step(dt);
  for (const w of s.units) if (w !== u && Math.hypot(w.x - u.x, w.y - u.y) < 60) w.x += 120;
  s.possess(u); s.playerStance(u, 'stand'); u.ctrl.yaw = 0;
  for (let i = 0; i < 20; i++) s.step(dt);
  return { s, u };
}
const run = (s, sec) => { for (let i = 0; i < sec * 30; i++) s.step(dt); };
function look(s, u, p) {
  const e = { x: u.x, y: u.y, z: s.heightAt(u.x, u.y) + (u.posture === 'crouch' ? 1.1 : 1.62) }, dx = p.x - e.x, dy = p.y - e.y, dz = p.z - e.z, l = Math.hypot(dx, dy, dz);
  u.ctrl.yaw = Math.atan2(dy, dx); run(s, 0.5);
  return s.lookHit(e, { x: dx / l, y: dy / l, z: dz / l }, 2.6);
}
const gp = (s, x, y) => ({ x, y, z: s.heightAt(x, y) });
/* a wall marked 1.6 m ahead, and him stood 0.55 m off its near face */
function wall(s, u) {
  const r = s.playerMarkWall(u, look(s, u, gp(s, u.x + 1.6, u.y)));
  assert.ok(r.ok, r.words);
  u.x = r.W.x - r.W.w / 2 - 0.55; run(s, 0.5);
  return r.W;
}
/* one bag: filled beside him, taken up, laid where he looks along the wall's near face */
function bag(s, u, W, dy) {
  look(s, u, gp(s, u.x - 0.3, u.y + 0.9));
  assert.ok(s.playerFill(u).ok);
  const t0 = s.time; while (u.bagFill) s.step(dt);
  const fill = s.time - t0;
  const b = s.things.filter(t => t.kind === 'sandbag' && !t.slot && !t.held).sort((p, q) => Math.hypot(p.px - u.x, p.py - u.y) - Math.hypot(q.px - u.x, q.py - u.y))[0];
  s.playerStance(u, 'stand'); run(s, 0.7);
  const L = look(s, u, { x: b.px, y: b.py, z: b.pz });
  assert.ok(s.playerTake(u, L.thing).ok);
  while (u.hands) s.step(dt);
  const r = s.playerLayBag(u, look(s, u, { x: W.x - W.w / 2 + 0.1, y: u.y + (dy || 0), z: s.heightAt(W.x, W.y) + 0.08 }));
  assert.ok(r.ok, 'a place for it in reach');
  while (u.hands || u.carry) s.step(dt);
  return { b, q: r.q, fill };
}

test('E on the ground ahead marks the wall chosen to build there, across his look, from the section\'s stores; nothing unasked', () => {
  const { s, u } = man();
  const have = s.supplies[0], L = look(s, u, gp(s, u.x + 1.6, u.y));
  assert.equal(s.playerGroundAct(u, L), null, 'the ground offers nothing until he chooses to build');
  const g = s.playerGroundAct(u, L, 'sandbags');
  assert.equal(g.act, 'wall');
  assert.ok(g.ok, g.words);
  const r = s.playerMarkWall(u, L);
  assert.ok(r.ok, r.words);
  assert.equal(s.supplies[0], have - S.fixtures.sandbags.cost);
  assert.ok(r.W.d > r.W.w, 'he looked along x: the wall runs along y');
  assert.ok(r.W.slots.length > 60, r.W.slots.length + ' bags');
  /* now the menu opens on filling for it, not another wall */
  assert.equal(s.playerBuildFirst(u, 'sandbags'), 'fill');
  assert.equal(s.playerGroundAct(u, look(s, u, gp(s, u.x - 1.2, u.y)), 'fill').act, 'fill');
});

test('He fills a bag where he kneels at the engineer\'s rate for the soil, and laid it goes exactly into its place, the cover with it', () => {
  const { s, u } = man();
  const W = wall(s, u);
  const k = s.groundKindAt(u.x, u.y), f = SB.soil[k] != null ? SB.soil[k] : 1;
  const runs0 = [...W.runs.values()].flat().filter(o => o && o.hp > 0).length;
  const one = bag(s, u, W, 0);
  assert.ok(Math.abs(one.fill - (SB.fill * f + SB.tie)) < 0.2, 'fill ' + one.fill.toFixed(1) + ' s in ' + k);
  assert.ok(one.q.laid && one.b.slot === one.q, 'laid in its place');
  assert.ok(Math.hypot(one.b.px - one.q.x, one.b.py - one.q.y) < 1e-6);
  assert.ok([...W.runs.values()].flat().filter(o => o && o.hp > 0).length > runs0, 'the cover grew');
  /* moving stops a fill */
  look(s, u, gp(s, u.x - 0.3, u.y - 0.9));
  assert.ok(s.playerFill(u).ok);
  run(s, 2); u.x -= 0.6; run(s, 1);
  assert.ok(!u.bagFill, 'a step away stops it');
});

test('A place in the second course is not offered until every bag under it is laid; laying beside laid bags leaves them laid', () => {
  const { s, u } = man();
  const W = wall(s, u);
  const c2 = W.slots.filter(q => q.c === 1);
  assert.ok(c2.every(q => !SB.canLay(W, q)), 'nothing in course 2 on an empty course 1');
  const laid = [];
  for (const dy of [0, 0.5, -0.5]) laid.push(bag(s, u, W, dy).q);
  run(s, 2);
  assert.ok(laid.every(q => q.laid), 'all three still in their places');
  assert.equal(SB.stats.unlaid, 0, 'none knocked out');
});

test('With the models off, his E on the ground does nothing new', () => {
  const on = SB.on;
  SB.on = false;
  try {
    const { s, u } = man();
    assert.equal(s.playerGroundAct(u, look(s, u, gp(s, u.x + 1.6, u.y)), 'sandbags'), null);
    assert.ok(!s.playerFill(u).ok);
  } finally { SB.on = on; }
});
console.log(n + ' passed');

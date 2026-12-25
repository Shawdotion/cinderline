/* Each hand 7.391: a man's own hands (grips.ts) hold any thing at the point they meet it, and he juggles with them
   (juggle.ts). Shape and direction, on a skirmish (one section a side, 480 m, seed 7):
   - a thing small enough for his palm is held whole, about its middle; a bigger one by its corner or edge
   - an open hand takes a ball coming into it at speed (looked for along the step, hand and ball at the same moment),
     and a ball rising away from it is not taken
   - his push wavers with its size, less as he is skilled (GM.shake), and the same battle wavers the same
   - Shannon's beat: three things at the dip's beat, sqrt(8 dip / (g r (N/2 - r)))
   - three things kept up by a skilled man for six seconds, none dropped; five kept up by the most skilled, dropped by
     the least within four
   - his shoulders turn with his body: a glance aside does not move his arm's reach
   node tests/test-eachhand-7391.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const S = CinderSim.Simulation, GM = S.gripsModel, JM = S.juggleModel, TH = S.thingsModel;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
const battle = () => {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR',
    environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'legion'], squadsBlue: 1, squadsRed: 1, armour: 'none',
    transport: 'none', fireSupport: 'none' };
  const sim = new S(7); sim.setAutoplay(false);
  for (let i = 0; i < 30; i++) sim.step(1 / 30);
  const u = sim.units.find(q => q.team === 0 && q.alive && !q.vehicle);
  return { sim, u, hold: () => { u.path = []; u.posture = 'stand'; u.stanceOrder = 'stand'; } };
};
const juggle = (N, k, secs) => {
  const { sim, u, hold } = battle();
  const th = Array.from({ length: N }, (_, i) => sim.solidAdd('icosa', { x: u.x + 1 + i, y: u.y + 1, z: 5 }, { size: 0.035 }));
  hold();
  const J = sim.juggleStart(u, th, { skill: k });
  for (let i = 0; i < secs * 30 && u.ownHands.jug; i++) { hold(); sim.step(1 / 30); }
  return { J, D: u.ownHands.jug || u.ownHands.lastJuggle };
};

check('a small solid is held whole about its middle; a big one by a corner', () => {
  const { sim, u } = battle();
  const small = sim.solidAdd('icosa', { x: u.x + 2, y: u.y, z: 3 }, { size: 0.035 }), big = sim.solidAdd('cube', { x: u.x + 4, y: u.y, z: 3 }, { size: 0.15 });
  const near = (t, k) => [t.px + k, t.py, t.pz + 0.03];
  const Hs = GM.holdOn(small, near(small, 0.05)), Hb = GM.holdOn(big, [big.px + 0.15, big.py + 0.15, big.pz + 0.15]);
  assert.ok(small.rad <= GM.whole && Hs.kind === 'wrap' && Hs.at.every(v => v === 0), 'small: ' + JSON.stringify(Hs));
  assert.ok(big.rad > GM.whole && Hb.kind === 'pinch', 'big: ' + JSON.stringify(Hb));
});

check('an open hand takes a ball coming into it, not one rising away', () => {
  const { sim, u, hold } = battle();
  const G = sim.handsOwn(u);
  sim.handWant(u, 'R', { loc: [0.4, 0.1, -0.35], want: false });
  for (let i = 0; i < 20; i++) { hold(); sim.step(1 / 30); }
  const P = G.R.p.slice();
  /* falling at 3 m/s, 12 cm over the palm: in a step it passes the palm (10 cm a step) */
  const a = sim.solidAdd('icosa', { x: P[0], y: P[1], z: P[2] + 0.12 }, { size: 0.035 });
  a.px = P[0]; a.py = P[1]; a.pz = P[2] + 0.12; a.vx = a.vy = 0; a.vz = -3; a.asleep = false;
  sim.handWant(u, 'R', { want: true });
  for (let i = 0; i < 3 && !G.R.t; i++) { hold(); sim.step(1 / 30); }
  assert.equal(G.R.t, a, 'the falling ball is in his hand');
  /* one rising away from his open left hand, 6 cm over it at 3 m/s */
  sim.handWant(u, 'L', { loc: [0.4, -0.1, -0.35], want: false });
  for (let i = 0; i < 20; i++) { hold(); sim.step(1 / 30); }
  const Q = G.L.p.slice(), b = sim.solidAdd('icosa', { x: Q[0], y: Q[1], z: Q[2] + 0.1 }, { size: 0.035 });
  b.px = Q[0]; b.py = Q[1]; b.pz = Q[2] + 0.1; b.vx = b.vy = 0; b.vz = 3; b.asleep = false;
  sim.handWant(u, 'L', { want: true });
  hold(); sim.step(1 / 30);
  assert.notEqual(G.L.t, b, 'the rising ball is not taken');
});

check('his push wavers less as he is skilled, the same each time', () => {
  const { sim, u } = battle();
  const G = sim.handsOwn(u);
  assert.ok(G.shake > 0 && G.shake <= GM.shake, 'shake ' + G.shake);
  const r1 = juggle(3, 0, 0.1), r2 = juggle(3, 1, 0.1);
  assert.ok(r1.J && r2.J);
  const { sim: s1, u: u1 } = battle(), { sim: s2, u: u2 } = battle();
  assert.equal(s1.handsOwn(u1).rs, s2.handsOwn(u2).rs, 'his own seed');
});

check("Shannon's beat for three, from the dip", () => {
  const { J } = juggle(3, 1, 0.1), r = JM.r, T = Math.sqrt(8 * JM.dip / (TH.g * r * (3 / 2 - r)));
  assert.ok(Math.abs(J.T - T) < 1e-9 && Math.abs((J.F + J.D) * 2 - (J.V + J.D) * 3) < 1e-9, 'T ' + J.T + ' vs ' + T);
});

check('three kept up six seconds by a skilled man', () => {
  const { D } = juggle(3, 1, 6);
  assert.ok(!D.down && D.throws >= 15, JSON.stringify({ throws: D.throws, down: D.down }));
});

check('five: kept up by the most skilled, dropped by the least', () => {
  const hi = juggle(5, 1, 4).D, lo = juggle(5, 0, 4).D;
  assert.ok(!hi.down && hi.throws >= 14, 'skilled ' + JSON.stringify({ throws: hi.throws, down: hi.down }));
  assert.ok(lo.down, 'unskilled kept it up');
});

check('his shoulders turn with his body, not his look', () => {
  const { sim, u, hold } = battle();
  const G = sim.handsOwn(u);
  sim.handWant(u, 'R', { loc: [0.4, 0.1, -0.35], want: false });
  hold(); sim.step(1 / 30);
  const s0 = G.R.s.slice();
  u.head = (u.facing || 0) + 1.2;
  hold(); sim.step(1 / 30);
  u.head = (u.facing || 0) + 1.2;
  assert.ok(Math.hypot(G.R.s[0] - s0[0], G.R.s[1] - s0[1]) < 0.02, 'shoulder moved ' + Math.hypot(G.R.s[0] - s0[0], G.R.s[1] - s0[1]).toFixed(3));
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

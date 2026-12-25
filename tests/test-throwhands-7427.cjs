/* Small things in the hand 7.427, the throw: from his right hand, his left or both, at a thing that moves. Shape and direction:
   - his left hand's throw is his right's the other way round, at some three quarters of its speed, and a fifth longer on the way
   - a pistol in both hands goes faster and sooner from behind his head than a sack's heave throws it
   - from either hand or both, with no error of his own, it meets a thing closing at 25 m/s; it keeps to its way in his hand, his
     hand is on it until it goes, and it leaves at the speed it had
   - a snap leaves his hand sooner, and slower; with no time for a full throw it is what he does
   - in both hands it goes up over his forehead, and neither it nor his arms go through his head
   - his aim moved while he winds up bends the throw, no quicker than he can turn
   - not from lying down, not with nothing in his hand, not twice at once; and his hands are his own again after
   - a man with an empty gun and an FPV coming at him throws the gun at it; with a loaded one he does not
   node tests/test-throwhands-7427.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TB = S.throwModel, TF = S.throwHandsModel, GM = S.gripsModel, ST = TB.styles;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
const len = (a) => Math.hypot(...a), sub = (a, b) => a.map((x, i) => x - b[i]);
const PISTOL = { m: 0.95, l: 0.2, w: 0.035, h: 0.14 }, ACROSS = { m: 0.95, l: 0.035, w: 0.14, h: 0.2 };

test('his left hand throws as his right does, slower and longer about it', () => {
  const B = TB.chainBody(null, null), L = Object.assign({}, B, { key: 'left', part: TB.NAMES.map(() => TF.share) });
  const r = TB.run(B, ST.over, PISTOL, { eps: 1, el: 0.1 }), l = TB.run(L, ST.over, PISTOL, { eps: 1, el: 0.1 }), v = len(l.vRel) / len(r.vRel), t = l.tRel / r.tRel;
  console.log('  right ' + len(r.vRel).toFixed(1) + ' m/s, left ' + len(l.vRel).toFixed(1) + ': ' + v.toFixed(2) + ' of it, over ' + t.toFixed(2) + ' of the time (van den Tillaar and Ettema: 0.75, 1.23)');
  assert.ok(v > 0.68 && v < 0.84 && t > 1.1 && t < 1.36);
  const two = TB.run(B, ST.over2, ACROSS, { eps: 1, el: 0.1 }), old = TB.run(B, ST.overhead2, ACROSS, { eps: 1, el: 0.35 }), wind = (s) => s.wind + s.windKg * 0.95;
  console.log('  both hands: from behind his head ' + len(two.vRel).toFixed(1) + ' m/s at ' + (wind(ST.over2) + two.tRel).toFixed(2) + ' s, as a sack is heaved ' + len(old.vRel).toFixed(1) + ' at ' + (wind(ST.overhead2) + old.tRel).toFixed(2));
  assert.ok(len(two.vRel) > len(old.vRel) * 1.15 && wind(ST.over2) + two.tRel < wind(ST.overhead2) + old.tRel);
});

/* a battle, and a man in it whose hands are his own */
S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR', environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'legion'], squadsBlue: 1, squadsRed: 1, armour: 'none', transport: 'none', fireSupport: 'none' };
const sim = new S(7); sim.setAutoplay(false);
for (let i = 0; i < 20; i++) sim.step(1 / 30);
const u = sim.units.find((q) => q.team === 0 && q.alive && !q.vehicle);
sim.possess(u);
const G = sim.handsOwn(u), x0 = u.x, y0 = u.y;
const step = () => { u.path = []; sim.playerMove(u, 0, 0, 'walk'); u.posture = 'stand'; u.stanceOrder = 'stand'; sim.step(1 / 60); };
const rest = () => { for (const X of [G.L, G.R]) X.loc = [0.34, 0.2 * X.side, -0.5]; };
function give(side) {
  for (const t of [...(sim.things || [])]) if (t.kind === 'pistol') sim.thingRemove(t);
  u.x = x0; u.y = y0; u._vx = u._vy = 0; rest(); for (let i = 0; i < 45; i++) step();
  const X = side === 'L' ? G.L : G.R, t = sim.thingAdd('pistol', { x: X.p[0], y: X.p[1], z: X.p[2], yaw: u.facing || 0 }, { awake: true }), g = TB.gripWorld(t, TB.grips.pistol(t)[0]);
  t.px += X.p[0] - g[0]; t.py += X.p[1] - g[1]; t.pz += X.p[2] - g[2];
  X.want = true; GM.take(sim, u, X, t, GM.holdOn(t, X.p)); for (let i = 0; i < 10; i++) step();
  return t;
}
/* thrown at a thing 25 m off that closes at 25 m/s on a line at his chest: how near the pistol's middle comes to it, and what is seen on the way */
function thrown(hands, o) {
  const t = give(hands), a = (u.facing || 0) + 0.3, V = 25, D = {}, at = (s) => { const r = 25 - V * s; return [u0[0] + Math.cos(a) * r, u0[1] + Math.sin(a) * r, u0[2] + 0.12 * r]; };
  const u0 = [u.x, u.y, sim.heightAt(u.x, u.y) + 1.3], put = (s) => { const p = at(s); D.x = p[0]; D.y = p[1]; D.z = p[2]; };
  D.vx = -V * Math.cos(a); D.vy = -V * Math.sin(a); D.vz = -0.12 * V; put(0);
  const T = sim.throwFrom(u, hands, Object.assign({ at: D, exact: true }, o)); assert.ok(!T.why, T.why);
  let best = 1e9, was = null, on = 0;
  for (let i = 1; i < 90; i++) {
    put(sim.time + 1 / 60 - T.t0); step();
    const s = sim.time - T.t0, p = [t.px, t.py, t.pz], m = at(s);
    if (!T.released) { const H = TB.handsAt(u, sim.time)[hands === 'L' ? 'L' : 'R']; if (H.has) { on = Math.max(on, len(sub(H.p, p))); assert.ok(H.t === t && H.H, 'and how it has it is known, for the drawing'); } }
    else if (was) { const d0 = sub(was.p, was.m), d1 = sub(p, m), e = sub(d1, d0), k = Math.max(0, Math.min(1, -(d0[0] * e[0] + d0[1] * e[1] + d0[2] * e[2]) / (e[0] * e[0] + e[1] * e[1] + e[2] * e[2]))); best = Math.min(best, len(d0.map((x, j) => x + k * e[j]))); }
    was = { p, m }; if (s > 1.1) break;
  }
  return { T, best, on, v: len(T.own.rel.v), t: T.W.tRel, quick: T.own.quick };
}
const R = {};
test('from his right hand, his left or both it meets a thing closing at 25 m/s, and nothing jumps on the way', () => {
  for (const h of ['R', 'L', 'both']) {
    const r = R[h] = thrown(h, { quick: false });
    console.log('  ' + h.padEnd(4) + ' ' + r.v.toFixed(1) + ' m/s, gone at ' + r.t.toFixed(2) + ' s, passes ' + (100 * r.best).toFixed(1) + ' cm from it; off its way in his hand by ' + (1000 * (r.T.err || 0)).toFixed(2) + ' mm');
    assert.ok(r.best < 0.1, h + ' passes ' + r.best.toFixed(3) + ' m off'); assert.ok((r.T.err || 0) < 0.002); assert.ok(r.on < 0.13, 'his hand is on it: ' + r.on.toFixed(3));
  }
  assert.ok(R.R.v > R.L.v && R.R.t < R.L.t, 'the right hand is the quicker');
  const q = TF.meet([1, -0.2, -0.6], [-35, 0, 2], [0, 0, 0], 11, 0.0066); assert.ok(q.short && q.V[0] > 0, 'one that will be by him first is thrown at in the face, not after it');
});
test('a snap goes sooner and slower, and is what he does with no time for more', () => {
  const s = thrown('R', { quick: true }), a = thrown('R', {});
  console.log('  snapped ' + s.v.toFixed(1) + ' m/s at ' + s.t.toFixed(2) + ' s, a full throw ' + R.R.v.toFixed(1) + ' at ' + R.R.t.toFixed(2));
  assert.ok(s.t < R.R.t - 0.1 && s.v < R.R.v && s.best < 0.1); assert.equal(a.quick, false, 'a second is enough for a full one');
  give('R'); const c = Math.cos(u.facing || 0), q = Math.sin(u.facing || 0), T = sim.throwFrom(u, 'R', { at: { x: u.x + 15 * c, y: u.y + 15 * q, z: sim.heightAt(u.x, u.y) + 2, vx: -25 * c, vy: -25 * q, vz: 0 }, exact: true });
  assert.ok(T.own.quick, 'and 0.6 s is not');
  for (let i = 0; i < 90; i++) step();
});
test('his hands go their way without a hop, before it has gone and after', () => {
  /* (the hand hopped 27 cm just after it had let go: it leant with him above his hips and not below) */
  for (let i = 0; i < 60; i++) step();
  give('R'); const c = Math.cos(u.facing || 0), q = Math.sin(u.facing || 0), P = { L: [], R: [] }; let hop = 0;
  sim.throwFrom(u, 'R', { at: { x: u.x + 6 * c, y: u.y + 6 * q, z: sim.heightAt(u.x, u.y) + 0.2 }, exact: true });
  for (let i = 0; i < 90 && u.throwing; i++) { step(); for (let j = -7; j <= 0; j++) { const H = TF.handsAt(u, sim.time + j / 480); for (const k of ['L', 'R']) if (H && H[k]) P[k].push(H[k].p); } }
  for (const k of ['L', 'R']) for (let i = 1; i + 1 < P[k].length; i++) hop = Math.max(hop, Math.hypot(...[0, 1, 2].map((n) => P[k][i - 1][n] + P[k][i + 1][n] - 2 * P[k][i][n])));
  console.log('  off its way by ' + (100 * hop).toFixed(2) + ' cm at the most in 1/480 s'); assert.ok(P.R.length > 200 && hop < 0.02);
});
test('in both hands it goes up over his forehead, and nothing goes through his head', () => {
  /* (bent as they are at both ends of it, his arms took the shortest way back, and his forearms went 3 cm from the middle of his head) */
  const off = (p, a, b) => { const d = sub(b, a), k = Math.max(0, Math.min(1, sub(p, a).reduce((s, x, i) => s + x * d[i], 0) / (len(d) ** 2 || 1))); return len(p.map((x, i) => x - a[i] - k * d[i])); }, out = [];
  for (const quick of [false, true]) {
    for (let i = 0; i < 60; i++) step();
    const t = give('both'), c = Math.cos(u.facing || 0), q = Math.sin(u.facing || 0), T = sim.throwFrom(u, 'both', { quick, at: { x: u.x + 15 * c, y: u.y + 15 * q, z: sim.heightAt(u.x, u.y) + 1.5 }, exact: true }); let arm = 9, it = 9, up = -9;
    for (let i = 0; i < 100 && u.throwing; i++) { step(); for (let j = -3; j <= 0; j++) { const now = sim.time + j / 240, H = TF.handsAt(u, now), E = TF.eyeAt(u, now), had = t.held === u; if (!H || !E) continue; up = Math.max(up, H.R.p[2] - E.p[2]); if (had && j === 0) it = Math.min(it, len(sub([t.px, t.py, t.pz], E.p)));
      for (const k of [1, -1]) { const h = H[k > 0 ? 'R' : 'L'], A = TF.armAt(u, now, k), w = h.p.map((x, m) => x - h.f[m] * 0.04 - h.n[m] * 0.02), v = sub(w, A.s), D = Math.min(len(v), 0.58), n = v.map((x) => x / len(v)), a = (0.326 ** 2 - 0.256 ** 2 + D * D) / (2 * D), z = A.e.reduce((s, x, m) => s + x * n[m], 0), p = A.e.map((x, m) => x - z * n[m]), r = Math.sqrt(Math.max(0, 0.326 ** 2 - a * a)) / (len(p) || 1);
        arm = Math.min(arm, off(E.p, w, A.s.map((x, m) => x + n[m] * a + p[m] * r)) - 0.04); } } }
    out.push((quick ? 'snapped' : 'a full throw') + ': his forearms ' + (100 * arm).toFixed(0) + ' cm from the middle of his head, what he throws ' + (100 * it).toFixed(0) + ', his hands ' + (100 * up).toFixed(0) + ' above it'); assert.ok(arm > 0.09 && it > 0.13 && up > 0.15, out.join('; '));
  }
  console.log('  ' + out.join('\n  '));
});
test('his aim moved as he winds up bends the throw, no quicker than he can turn', () => {
  give('R'); const f = u.facing || 0, g = sim.heightAt(u.x, u.y) + 1.4, to = (a) => ({ x: u.x + 8 * Math.cos(f + a), y: u.y + 8 * Math.sin(f + a), z: g }), T = sim.throwFrom(u, 'R', { at: to(0), exact: true });
  let last = T.yaw, most = 0;
  for (let i = 0; i < 60; i++) { if (i === 24) assert.ok(sim.throwAim(u, to(0.4)), 'in time'); step(); if (!T.released) { most = Math.max(most, Math.abs(T.yaw - last) * 60); last = T.yaw; } }
  const v = T.own.rel.v, off = Math.atan2(v[1], v[0]) - f, want = Math.atan2(to(0.4).y - T.own.rel.p[1], to(0.4).x - T.own.rel.p[0]) - f, d = Math.atan2(Math.sin(off - want), Math.cos(off - want));
  console.log('  aim moved 23 degrees at 0.4 s: thrown ' + (d * 57.3).toFixed(1) + ' degrees off the new place, turning at most ' + most.toFixed(1) + ' rad/s');
  assert.ok(Math.abs(d) < 0.1); assert.ok(most < TF.turn * 1.3); assert.equal(sim.throwAim(u, to(0)), false, 'too late once it has gone');
});
test('what he cannot do he is told, and his hands are his own again after', () => {
  for (let i = 0; i < 60; i++) step();
  assert.equal(G.lent || null, null); assert.ok(!u.hands && !u.throwing); assert.ok(len(sub(G.R.p, [u.x, u.y, sim.heightAt(u.x, u.y) + 1.2])) < 0.8, 'his hand is before him');
  const at = { x: u.x + 8, y: u.y, z: 1.5 }, t = give('R');
  assert.match(sim.throwFrom(u, 'L', { at }).why, /Nothing in that hand/); assert.match(sim.throwFrom(u, 'R', {}).why, /Nothing to throw at/);
  u.posture = 'prone'; assert.match(sim.throwFrom(u, 'R', { at }).why, /lying down/); u.posture = 'stand';
  assert.ok(!sim.throwFrom(u, 'R', { at }).why); assert.match(sim.throwFrom(u, 'R', { at }).why, /busy/);
  for (let i = 0; i < 90; i++) step(); assert.ok(t.held !== u);
});
test('a man with an empty gun and an FPV coming at him throws the gun at it', () => {
  const w = sim.units.find((q) => q.alive && !q.vehicle && !q.possessed && !q.hands && !q.incapacitated && q.team === 0), was = TF.stats.men, a = w.facing || w.angle || 0;
  const d = { id: 'dr test', kind: 'fpv', state: 'TERMINAL', team: 1, target: { id: w.id }, x: w.x + 34 * Math.cos(a), y: w.y + 34 * Math.sin(a), z: sim.heightAt(w.x, w.y) + 5, vx: -26 * Math.cos(a), vy: -26 * Math.sin(a), vz: -3 }, D = sim.drones, list = D.list;
  D.list = [d]; w.posture = 'stand'; w.dodgeFrom = d.id; w.suppression = 0; w.stoppage = null; w.reloadUntil = 0;
  if (!(w.rounds > 0)) w.rounds = 20;
  const to = (r) => { d.x = w.x + r * Math.cos(a); d.y = w.y + r * Math.sin(a); TF.step(sim); };
  to(34); to(20); to(8); assert.equal(TF.stats.men, was, 'loaded, he shoots');
  w.rounds = 0; to(8); assert.equal(TF.stats.men, was, 'too near for a throw'); to(34); const T = w.throwing;
  D.list = list; assert.equal(TF.stats.men, was + 1); assert.ok(T && T.own && T.own.at.id === d.id);
  console.log('  his ' + T.thing.kind + ', ' + TB.words[T.W.st.name] + ', gone in ' + T.W.tRel.toFixed(2) + ' s');
});
console.log(n + ' passed');

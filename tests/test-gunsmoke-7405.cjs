/* Gunsmoke 7.405: what comes out of a gun belongs to the air, by way of what is on its muzzle, and its barrel has a
   temperature. Shapes and directions, on the gas model and the barrel's own functions, seconds:
   - a round's smoke goes with the wind and not with the gun, and what a swung gun trails stays where it was let go
   - each muzzle device throws its gas its own way: none down from a bird cage, back and to both sides from a brake, up and
     to the right from a Kalashnikov's slant, hardly any fire from a suppressor
   - none of a round's smoke is lost while its threads join and thin into haze
   - a man moves it as he is drawn and no wider: it comes up to his skin, slips past and follows him; a burst throws it out
   - only he who has smoke near him is followed: where it is, is known by place
   - its grain goes with it a little way and is never wound up: no farther than a wisp's own width, and begun again unseen
   - a magazine warms a carbine's barrel, five minutes cool it, however often it is asked; a machine gun wants its change
     after a manual's burst, and the barrel taken off comes back as warm as it is by then; a gun laid down keeps its heat
   The drawing itself runs in the page (gunsmoke-fx.ts, air-pass.ts).   node tests/test-gunsmoke-7405.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const CinderBodyAir = require(path.join(GAME, 'body-air.js')), G = require(path.join(GAME, 'gun-gas.js')), S = CinderSim.Simulation, B = S.barrelModel;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }

/* one round of a carbine fired ahead (x) in a 2 m/s wind to the right (y), the gun then swung `far` metres to the left over half a
   second or held still (null: no gun, the round's smoke alone); the same dice each time */
const WIND = 2, air = { x: 0, y: 0, z: 1.5, at: () => ({ wx: 0, wy: WIND, wz: 0, eps: .02, floor: 0, roof: 1e9, box: null }) };
function fired(far, secs) {
  const dice = Math.random; let q = 7; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647;
  try {
    const W = G.world(), gun = (y) => ({ x: 0, y, z: 1.5, ax: 1, ay: 0, az: 0, ux: 0, uy: 0, uz: 1, strands: 8, src: [[.012, 0, 0, 4, .004, 2e-3, 10, .25, 0, 1]] });
    if (far != null) W.gun(1, gun(0));
    W.shot({ id: 1, x: 0, y: 0, z: 1.5, ax: 1, ay: 0, az: 0, ux: 0, uy: 0, uz: 1, q: 1.65, smoke: 17.2, dev: 'cage', strands: 16, age: .008 });
    const start = W.list().filter((g) => g.round > 0).reduce((a, g) => a + g.E, 0);
    for (let t = 0; t < secs - 1e-9; t += 1 / 60) { W.step(1 / 60, air); if (far != null) W.gun(1, gun(-far * Math.min(1, t / .5))); }
    const L = W.list(), R = L.filter((g) => g.round > 0), E = R.reduce((a, g) => a + g.E, 0);
    return { start, all: E + W.hazes.reduce((a, h) => a + h.E, 0), y: R.reduce((a, g) => a + g.y * g.E, 0) / E, x: R.reduce((a, g) => a + g.x * g.E, 0) / E, trail: L.filter((g) => !g.round).map((g) => g.y) };
  } finally { Math.random = dice; }
}
test('a round’s smoke goes with the wind and not with the gun', () => {
  const still = fired(0, .5), swung = fired(1, .5);
  assert.ok(Math.abs(swung.y - still.y) < .03, 'the gun went a metre left; its smoke moved ' + (swung.y - still.y).toFixed(3) + ' m for it');
  assert.ok(still.y > .5 * WIND * .5 && still.y < 1.3 * WIND * .5, 'half a second of a 2 m/s wind carried it ' + still.y.toFixed(2) + ' m');
  assert.ok(still.x > .5 && still.x < 4, 'its jet threw it ' + still.x.toFixed(2) + ' m ahead');
  assert.ok(Math.max(...swung.trail) - Math.min(...swung.trail) > .8, 'and what the hot muzzle trailed lies along the way it went');
});
test('none of it is lost as its threads join and thin into haze', () => {
  const a = fired(null, 1.5); assert.ok(Math.abs(a.all / a.start - 1) < .002, 'kept ' + (100 * a.all / a.start).toFixed(2) + ' %');
});
test('each muzzle device throws its gas its own way', () => {
  const J = (d) => G.jetsOf(d), side = (d) => J(d).filter((j) => Math.abs(j.dir[1]) > .7);
  assert.ok(J('cage').every((j) => j.dir[2] > -.3), 'a bird cage has no slot under it');
  for (const d of ['brake', 'ak74']) assert.ok(side(d).some((j) => j.dir[1] > 0) && side(d).some((j) => j.dir[1] < 0) && side(d).every((j) => j.dir[0] < 0), d + ': to both sides, and back');
  assert.ok(J('slant').every((j) => j.dir[1] > 0 && j.dir[2] > 0), 'the slant: up and to the right');
  assert.ok(J('can').reduce((a, j) => a + j.mom, 0) < .3 && G.DEV.can.ball < .1 && G.DEV.cage.ball < .6 * G.DEV.none.ball, 'a suppressor slows it and hides its fire, a flash hider halves it');
  for (const id in S.weaponProfiles) assert.ok(G.DEV[G.deviceOf(id)], id + ' has something on its muzzle that is known');
});

/* a man's trunk, as broad and as deep as it is drawn (46 cm by 31), walking ahead (x) through still air hung with specks */
test('smoke comes right up to a man as he is drawn, slips past him and follows him', () => {
  const A = CinderBodyAir.world(), U = 1.4, dt = 1 / 60, P = [], still = () => ({ wx: 0, wy: 0, wz: 0, eps: 1e-5 }); let x = -2.8;
  for (let a = -.6; a < 1.2; a += .02) for (let b = -.6; b <= .6; b += .02) P.push({ x: a, y: b, x0: a });
  for (let t = 0; t < 2.3; t += dt) {
    x += U * dt; A.move([{ id: 't', of: 1, x, y: 0, z: 1.17, L: .31, a: .156, l: .075, hx: 0, hy: 1, broad: .25, top: .25, quick: .03, leap: 30 }], dt, still);
    A.near(-9, -9, 0, 9, 9, 3); for (const p of P) if (A.at(p.x, p.y, 1.17)) { p.x += A.vx * dt; p.y += A.vy * dt; }
  }
  const pace = (a, b) => (A.at(x + a, b, 1.17) ? A.vx / U : 0), least = (f, d) => Math.min(...P.filter(f).map(d)), ahead = least((p) => p.x > x + .1 && Math.abs(p.y) < .05, (p) => p.x - x - .156), side = least((p) => Math.abs(p.x - x) < .03 && p.y > 0, (p) => p.y - .231);
  assert.ok(pace(.157, 0) > .8 && pace(.157, 0) < 1.5, 'the air at his chest goes as he does: ' + pace(.157, 0).toFixed(2)); assert.ok(pace(.66, 0) < .2, 'half a metre ahead it hardly knows of him: ' + pace(.66, 0).toFixed(2));
  assert.ok(ahead < .09 && side < .07, 'nothing stands between him and it: ' + (100 * ahead).toFixed(0) + ' cm at his chest, ' + (100 * side).toFixed(0) + ' at his side'); assert.ok(!P.some((p) => Math.hypot((p.x - x) / .156, p.y / .231) < .97), 'and none is in him');
  assert.ok(pace(-.4, 0) > .4 && pace(-1, 0) > .1 && pace(-1, 0) < pace(-.4, 0), 'and it comes after him, less the farther back'); assert.ok(A.swirls.length > 3, 'in swirls');
  const B2 = CinderBodyAir.world(), far = (r) => { const p = { x: r }; for (let i = 0; i < 30; i++) { B2.move([], dt, still); B2.near(-9, -9, -9, 9, 9, 9); if (B2.at(p.x, 0, 1)) p.x += B2.vx * dt; } return p.x - r; };
  const blow = (r) => { B2.clear(); B2.move([], dt, still); B2.burst(0, 0, 1, .2, S.blastThrowModel.impulse, 0); return far(r); }; assert.ok(blow(1) > .05 && blow(1) < 1 && blow(3) < blow(1) / 2, 'a hand grenade throws the air a metre off ' + (100 * blow(1)).toFixed(0) + ' cm out');
});
test('where the smoke is, is known by place, with another gun firing far off', () => {
  const W = G.world(), there = Object.assign({}, air, { body: CinderBodyAir.world() }), round = (x) => W.shot({ id: x, x, y: 0, z: 1.5, ax: 1, ay: 0, az: 0, ux: 0, uy: 0, uz: 1, q: 1.65, smoke: 17.2, dev: 'cage', strands: 16, age: .008 });
  round(0); round(90); assert.ok(W.lowest(1, 0, 1) < 1.6, 'at once'); for (let i = 0; i < 40; i++) W.step(1 / 60, there);
  assert.ok(W.lowest(2, 1.3, 1) < 2 && W.lowest(92, 1.3, 1) < 2, 'about each gun'); assert.equal(W.lowest(45, 0, 3), Infinity, 'and none about a man half way between them');
});
test('the grain of wide smoke goes with it a little way and is never wound up', () => {
  const W = G.world(), out = new Float32Array(6200 * G.STRIDE), M = G.model, wild = { x: 0, y: 0, z: 1.5, at: () => ({ wx: 1, wy: Math.sin(W.t * 5), wz: 0, eps: .3, floor: 0, roof: 1e9, box: null }) }; let begun = 0, most = 0, was = [];
  for (let i = 0; i < 180; i++) {
    if (i % 6 === 0 && i < 90) W.shot({ id: 1, x: 0, y: 0, z: 1.5, ax: 1, ay: 0, az: 0, ux: 0, uy: 0, uz: 1, q: 1.65, smoke: 17.2, dev: 'cage', strands: 16, age: .008 });
    wild.x = i * .01; W.step(1 / 60, wild); const n = W.pack(out, 6000);
    for (let k = 0; k < n; k++) { const o = k * G.STRIDE; for (const j of [12, 16]) most = Math.max(most, Math.hypot(out[o + j], out[o + j + 1], out[o + j + 2]) * M.sheet / out[o + 3]); }
    [0, 3].forEach((j) => { if (i > 1 && W.from[j] !== was[j]) { begun++; assert.ok((j ? W.mix : 1 - W.mix) < .02, 'a trace is begun again when none of it is seen'); } }); was = W.from.slice();
  }
  assert.ok(most > .5 && most <= M.leash * 1.001, 'never carried farther than its own half-width: ' + most.toFixed(2)); assert.ok(begun >= 4, 'begun again ' + begun + ' times in three seconds');
});

/* a stand-in battle for the barrel: its clock, its wind and its warmth */
const battle = () => Object.setPrototypeOf({ time: 0, wind: { speed: 2.4, x: 2.4, y: 0 }, airTempC: () => 20 }, S.prototype), man = (weapon, weaponId) => ({ id: 1, weapon, weaponId });
const fire = (s, u, rounds, every) => { for (let i = 0; i < rounds; i++) { s.time += every; s.barrelRound(u); } };
test('a carbine’s barrel warms by its rounds and cools by the battle’s clock', () => {
  const s = battle(), u = man('RIFLE', 'm4a1'); fire(s, u, 30, .08); const one = s.barrelTemp(u);
  assert.ok(one > 60 && one < 90, 'one magazine: ' + one.toFixed(0) + ' C'); fire(s, u, 60, .6);
  const three = s.barrelTemp(u), t0 = s.time; assert.ok(three > 140 && three < 220, 'three in a minute: ' + three.toFixed(0) + ' C');
  const once = s.barrelTemp(u, t0 + 300); let was = 1e9; for (let t = 1; t <= 300; t++) { const c = s.barrelTemp(u, t0 + t); assert.ok(c <= was + 1e-9, 'it only cools'); was = c; }
  assert.ok(once > 50 && once < three * .7 && once === was, 'five minutes on, ' + once.toFixed(0) + ' C, however often it was asked');
});
test('a machine gun wants its barrel changed after a manual’s burst, and the spare keeps what heat it had', () => {
  const s = battle(), u = man('MG', 'm249'); let k = 0; while (s.barrelTemp(u) < B.change && k < 2000) { fire(s, u, 1, .3); k++; }
  assert.ok(k > 250 && k < 600, 'at 200 rounds a minute, after ' + k); assert.ok(u.barrelHeat > .9, 'which the stoppages read as ' + u.barrelHeat.toFixed(2));
  s.barrelChange(u); assert.ok(s.barrelTemp(u) < 25 && u.barrelHeat < .05, 'the new one is cold');
  s.time += 300; s.barrelChange(u); const back = s.barrelTemp(u); assert.ok(back > 100 && back < B.change - 80, 'the old one back five minutes later: ' + back.toFixed(0) + ' C');
  const slow = battle(), v = man('MG', 'm249'); fire(slow, v, 300, 1.5); assert.ok(slow.barrelTemp(v) < 230, 'and at forty a minute it never comes to it');
});
test('a gun laid down is as hot when it is taken up, less what it lost lying there', () => {
  const s = battle(), u = man('RIFLE', 'akm'), v = man('RIFLE', 'akm'); fire(s, u, 60, .3); const T = s.barrelTemp(u), hot = s.barrelKept(u, 'akm');
  s.barrelTaken(v, 'akm', hot); assert.ok(Math.abs(s.barrelTemp(v) - T) < 1e-9); assert.ok(s.barrelTemp(v, s.time + 60) < T - 10);
  assert.equal(s.barrelKept(man('RIFLE', 'akm'), 'akm'), null, 'a cold one says nothing');
});
console.log(n + ' passed');

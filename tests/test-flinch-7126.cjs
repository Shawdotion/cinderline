/* Weight and flinch 7.126: the gun's weight in his hands as he moves (ragdoll.js gunWeight), and the startle, a man's body
   answering a burst or a round's crack before he decides anything about it (startle.ts in the battle, ragdoll.js
   reflexPose in the drawing). Shape and direction:
   - walking, the muzzle dips and rises with his hips, a couple of degrees, more running; a heavier rifle more; standing
     still, not at all; a quick turn leaves the gun behind, it swings past as he stops, and is still again within 1.5 s
   - lying, a pistol, a slung gun, or switched off: the gun is his body's, as 7.125
   - a burst's startle is its loudness at him: nearer, stronger; past its size's range, nothing; it begins when the noise
     reaches him (d / 343 s, and the reflex's 0.05 s); dirt from a close one brings his arm up if it startles him enough,
     and from a very close one whatever he is used to
   - the second of two bursts startles him less (habituation); three minutes on the short memory has gone and the long
     one of the fight stays (2 Dec); fear adds to it,
     steadiness takes from it; a round's crack a metre past startles him, five metres past does not; a weak flinch is a
     blink and his aim holds, a real one makes him lay again
   - his eyes see nothing from when the noise reaches him for the blink (with the arm up, for its second), and not before
   - his head is turned from it while it lasts
   - drawn: the head ducks, the muzzle drops, the bones keep their length, the forearm is before his eyes while the dirt
     comes down; flat after a close burst, his hand is on the back of his helmet
   - machines and the infected do not flinch; switched off, no startle at all
   node tests/test-flinch-7126.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RD = CinderRagdoll, J = RD.J, ST = S.reflexModel, P = S.prototype;
const tests = []; const test = (n, f) => tests.push([n, f]);
const deg = (r) => r * 180 / Math.PI;

S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 3 };
const sim = new S(3);
const men = sim.units.filter((u) => u.alive && !u.vehicle && !u.mech && !u.zombie);
const man = men[0];
/* everybody else well away, so no other man's doings reach him */
for (const u of sim.units) if (u !== man && Math.hypot(u.x - man.x, u.y - man.y) < 150) u.x += 400;

/* ---- the gun's weight ---- */
const GW = { mass: (u) => S.gunKg(u.weaponId, u.weapon), strength: () => 1 };
/* n seconds of his stride at f strides a second: the muzzle's swing either way of level, once it has settled */
function bob(id, carry, pace, f, stride) {
  const u = { weaponId: id, weapon: S.weaponProfiles[id].role, posture: 'stand', pace, path: [{}] }, m = { stride };
  let gp = 0, lo = 0, hi = 0; const dt = 1 / 60;
  for (let t = 0; t < 4; t += dt) {
    const gp1 = (gp + f * dt) % 1;
    Object.assign(GW, { u, carry, trunk0: 0, trunk1: 0, gp0: gp, gp1, dt }); RD.gunWeight(m, GW); gp = gp1;
    if (t > 1) { lo = Math.min(lo, m.gunP); hi = Math.max(hi, m.gunP); }
  }
  return deg(hi - lo) / 2;
}
test('walking, the muzzle dips and rises with his hips: a couple of degrees, more running, none standing still', () => {
  const walk = bob('g3', 'low', 'walk', .9, 1), run = bob('g3', 'low', 'run', 1.35, 1), still = bob('g3', 'low', 'walk', 0, 0);
  assert.ok(walk > .8 && walk < 4, 'walking +-' + walk.toFixed(2) + ' deg');
  assert.ok(run > walk * 1.3 && run < 8, 'running +-' + run.toFixed(2) + ' deg');
  assert.equal(still, 0, 'standing still');
});
test('a heavier rifle swings more at a walk: the G3 more than the M4', () => {
  const g3 = bob('g3', 'low', 'walk', .9, 1), m4 = bob('m4a1', 'low', 'walk', .9, 1);
  assert.ok(S.gunKg('g3', 'rifle') > S.gunKg('m4a1', 'rifle'));
  assert.ok(g3 > m4 * 1.15, 'G3 +-' + g3.toFixed(2) + ', M4 +-' + m4.toFixed(2));
});
test('on his cheek it is held stiffer: aimed, it swings less than at the low ready', () => {
  const aim = bob('g3', 'aim', 'walk', .9, 1), low = bob('g3', 'low', 'walk', .9, 1);
  assert.ok(aim < low * .75, 'aim +-' + aim.toFixed(2) + ', low +-' + low.toFixed(2));
});
test('a quick turn leaves the gun behind, it swings past as he stops, and it is still within 1.5 s', () => {
  const u = { weaponId: 'g3', weapon: 'rifle', posture: 'stand', pace: 'walk', path: [] }, m = { stride: 0 };
  let tr = 0, lag = 0, past = 0, after = 0; const dt = 1 / 60;
  for (let t = 0; t < 2.2; t += dt) {
    const tr1 = t < .3 ? tr + 1.2 * dt / .3 : tr;
    Object.assign(GW, { u, carry: 'low', trunk0: tr, trunk1: tr1, gp0: 0, gp1: 0, dt }); RD.gunWeight(m, GW); tr = tr1;
    if (t < .3) lag = Math.min(lag, m.gunY); else past = Math.max(past, m.gunY);
    if (t > 1.8) after = Math.max(after, Math.abs(m.gunY));
    assert.ok(Math.abs(m.gunY) <= RD.GUN_HOLD.limY + 1e-9, 'held to its limit');
  }
  assert.ok(deg(lag) < -3, 'behind the turn by ' + deg(lag).toFixed(1) + ' deg');
  assert.ok(deg(past) > 3, 'past it by ' + deg(past).toFixed(1) + ' deg');
  assert.ok(deg(after) < .2, 'after: ' + deg(after).toFixed(2) + ' deg');
});
test('lying, a pistol, a slung gun, or switched off: the gun is his body\'s', () => {
  const cases = [['g3', 'stand', 'hang'], ['g3', 'prone', 'low'], ['m9', 'stand', 'low'], ['g3', 'stand', 'back']];
  for (const [id, posture, carry] of cases) {
    const p = S.weaponProfiles[id]; if (!p) continue;
    const u = { weaponId: id, weapon: p.role, posture, pace: 'run', path: [{}] }, m = { stride: 1 };
    Object.assign(GW, { u, carry, trunk0: 0, trunk1: .5, gp0: 0, gp1: .05, dt: 1 / 30 }); RD.gunWeight(m, GW);
    assert.equal(m.gunY, 0, id + ' ' + posture + ' ' + carry); assert.equal(m.gunP, 0, id + ' ' + posture + ' ' + carry);
  }
  RD.GUN_HOLD.on = false;
  try {
    const u = { weaponId: 'g3', weapon: 'rifle', posture: 'stand', pace: 'run', path: [{}] }, m = { stride: 1 };
    Object.assign(GW, { u, carry: 'low', trunk0: 0, trunk1: .5, gp0: 0, gp1: .05, dt: 1 / 30 }); RD.gunWeight(m, GW);
    assert.equal(m.gunY, 0); assert.equal(m.gunP, 0);
  } finally { RD.GUN_HOLD.on = true; }
});

/* ---- the startle in the battle ---- */
function fresh(u) { u.startle = null; u._stH = 0; u._stHt = 0; u._blinkFrom = 0; u._blinkUntil = 0; u.suppression = 0; u._stG = 1; u._stB = 0; u._stX = 0; u._stXt = 0; }
/* a burst of size k on bearing b from him, placed so its open-field overpressure at him is kPa */
function burstAt(u, kPa, k, b) {
  const at = (r) => { const x = u.x + Math.cos(b) * r, y = u.y + Math.sin(b) * r; return { x, y, z: (sim.heightAt(x, y) || 0) + .4, blastScale: k, fragments: 0, owner: null, team: -1 }; };
  let lo = 1, hi = 3000;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (sim.blastEffectOn(u, at(mid), false).overpressure > kPa) lo = mid; else hi = mid; }
  return at((lo + hi) / 2);
}
function blastOn(u, kPa, k, b) { const p = burstAt(u, kPa, k, b), t = sim.time; sim.blast(p); return { st: u.startle, t, r: Math.hypot(p.x - u.x, p.y - u.y), p }; }
test('a burst startles him by its loudness at him: nearer, stronger; past its range, nothing', () => {
  const got = [];
  for (const kPa of [4, 1, .3]) { fresh(man); const b = blastOn(man, kPa, 2.4, 1); got.push(b.st ? b.st.s : 0); }
  assert.ok(got[0] > got[1] && got[1] > got[2] && got[2] > 0, 'at 4, 1 and 0.3 kPa: ' + got.map((s) => s.toFixed(2)).join(', '));
  fresh(man); const far = blastOn(man, .08, 2.4, 1);   // 132 dB
  assert.equal(far.st, null, 'below 135 dB, ' + far.r.toFixed(0) + ' m off');
});
test('it begins when the noise reaches him: d / 343 s after the burst, and the reflex\'s 0.05 s', () => {
  fresh(man); const b = blastOn(man, 2, .3, 2);
  const d = sim.blastEffectOn(man, b.p, false).range;
  assert.ok(Math.abs(b.st.t0 - (b.t + d / 343 + .05)) < 1e-9, 'began ' + (b.st.t0 - b.t).toFixed(3) + ' s after, ' + d.toFixed(1) + ' m off');
});
test('dirt from a close burst brings his arm up, if it startles him enough; a steady man used to it keeps his hands on his gun, until it is on him', () => {
  fresh(man); const close = blastOn(man, 4, 2.4, 1);
  assert.ok(close.st.shield && close.st.s >= ST.shieldS, 'fresh: s ' + close.st.s.toFixed(2));
  assert.deepEqual(close.st.arm, ST.arm);
  fresh(man); const nearish = blastOn(man, 1.5, 2.4, 1);
  assert.ok(!nearish.st.shield, 'at 1.5 kPa no dirt');
  fresh(man); man._stH = ST.habit.most; man._stHt = sim.time;
  const used = blastOn(man, 2.6, 2.4, 1);
  assert.ok(!used.st || (used.st.s < ST.shieldS && !used.st.shield), 'used to it: ' + (used.st ? used.st.s.toFixed(2) : 'none'));
  /* past 5 kPa the dirt is on him: he covers his face however used to it he is */
  fresh(man); man._stH = ST.habit.most; man._stHt = sim.time;
  const onhim = blastOn(man, 6, 2.4, 1);
  assert.ok(onhim.st && onhim.st.s < ST.shieldS && onhim.st.shield, 'used to it, 6 kPa: s ' + (onhim.st ? onhim.st.s.toFixed(2) : 'none'));
});
test('the second of two bursts startles him less; three minutes on the short memory has gone, the long one stays', () => {
  /* (Incoming 7.264) every burst here is on one bearing, placed to give him the same 1 kPa: with craters dug, the third
     bursts in the first one's hole and its lip stands between them, which is not what this asks; so none is dug */
  const CMo = S.craterModel, wasOn = CMo && CMo.on; if (CMo) CMo.on = false;
  try {
  fresh(man); const a = blastOn(man, 1, 2.4, 1).st.s;
  for (let i = 0; i < 20; i++) sim.step(.1);
  const b = blastOn(man, 1, 2.4, 1).st.s;
  assert.ok(b < a * .95, 'first ' + a.toFixed(3) + ', two seconds on ' + b.toFixed(3));
  const short2 = CinderStartle.habit(sim, man);
  for (let i = 0; i < 1800; i++) sim.step(.1);
  assert.ok(man.alive, 'he lived through the three minutes');
  /* (2 Dec) the short memory has gone and the long one stays; whatever else he heard in the three minutes taught him
     too, for the battle went on round him */
  assert.ok(CinderStartle.habit(sim, man) < short2 * .1 && CinderStartle.foughtOf(sim, man) > 0,
    'short ' + short2.toFixed(3) + ' -> ' + CinderStartle.habit(sim, man).toFixed(3) + ', long ' + CinderStartle.foughtOf(sim, man).toFixed(3));
  man.suppression = 0;
  const c = blastOn(man, 1, 2.4, 1).st.s;
  assert.ok(c < a, 'first ' + a.toFixed(3) + ', three minutes on ' + c.toFixed(3));
  } finally { if (CMo) CMo.on = wasOn; }
});
test('fear adds to it and steadiness takes from it', () => {
  const CS = CinderStartle;
  fresh(man); const calm = CS.strength(sim, man, .5); man.suppression = 1; const afraid = CS.strength(sim, man, .5); man.suppression = 0;
  assert.ok(afraid > calm * 1.3, 'calm ' + calm.toFixed(3) + ', suppressed ' + afraid.toFixed(3));
  const steady = (u) => { const p = sim.ensurePerson(u); return ((p && p.traits && p.traits.composure) ?? .5) * .5 + sim.skill(u, 'discipline') * .5; };
  const by = men.slice(0, 60).map((u) => [steady(u), u]).sort((x, y) => x[0] - y[0]), lo = by[0][1], hi = by[by.length - 1][1];
  fresh(lo); fresh(hi);
  assert.ok(steady(hi) > steady(lo) + .1, 'a spread of steadiness');
  assert.ok(CS.strength(sim, hi, .5) < CS.strength(sim, lo, .5), 'the steadiest ' + CS.strength(sim, hi, .5).toFixed(3) + ', the least ' + CS.strength(sim, lo, .5).toFixed(3));
});
test('a round cracking a metre past startles him; five metres past does not', () => {
  fresh(man); sim.startleCrack(man, { x: man.x + 30, y: man.y, vx: -800, vy: 0 }, 1);
  assert.ok(man.startle && man.startle.kind === 'crack' && man.startle.s > .2, 'a metre: ' + (man.startle ? man.startle.s.toFixed(2) : 'none'));
  assert.ok(!man.startle.shield);
  fresh(man); sim.startleCrack(man, { x: man.x + 30, y: man.y, vx: -800, vy: 0 }, 5);
  assert.equal(man.startle, null);
});
test('a weak flinch is a blink and his sight picture holds; a real one makes him lay again', () => {
  fresh(man); const t = sim.time; man.aimReady = t;
  sim.startleCrack(man, { x: man.x + 30, y: man.y, vx: -800, vy: 0 }, 3);
  assert.ok(man.startle && man.startle.s < ST.aimS, 'a crack 3 m past: s ' + (man.startle ? man.startle.s.toFixed(2) : 'none'));
  assert.equal(man.aimReady, t, 'his aim held');
  fresh(man); man.aimReady = t;
  sim.startleCrack(man, { x: man.x + 30, y: man.y, vx: -800, vy: 0 }, .2);
  assert.ok(man.startle.s >= ST.aimS && man.aimReady >= man.startle.t0 + man.startle.T, 'a crack 0.2 m past: s ' + man.startle.s.toFixed(2) + ', lays again ' + (man.aimReady - t).toFixed(2) + ' s on');
});
test('under a burst he flinches at its first round, not at every round of it (the refractory second)', () => {
  fresh(man); const t = sim.time, P = (dx) => ({ x: man.x + 30, y: man.y + dx, vx: -800, vy: 0 });
  sim.startleCrack(man, P(0), 1); const first = man.startle;
  sim.time = t + .1; sim.startleCrack(man, P(0), 1);
  assert.equal(man.startle, first, 'the second round, 0.1 s on');
  sim.time = t + .2; sim.startleCrack(man, P(0), .3);
  assert.ok(man.startle !== first && man.startle.s > first.s, 'a closer one still answers');
  const second = man.startle; sim.time = second.t0 + ST.refractory + .05; sim.startleCrack(man, P(0), 1);
  assert.ok(man.startle !== second, 'a second on, he flinches again');
  sim.time = t;
});
test('his eyes see nothing from when the noise reaches him, for the blink; with his arm up, for its second; not before', () => {
  const v = men.find((u) => u !== man && u.team !== man.team) || men[1];
  const look = () => { const n = ST.stats.blinked; sim.eyeWeight(man, v, 50); return ST.stats.blinked > n; };
  fresh(man); const t = sim.time; blastOn(man, 1, 2.4, 1); const st = man.startle;
  assert.ok(st.t0 > t, 'the noise is on its way');
  assert.equal(look(), false, 'before it reaches him');
  sim.time = st.t0 + .02; assert.equal(look(), true, 'as it does');
  sim.time = man._blinkUntil + .01; assert.equal(look(), false, 'after the blink (' + (man._blinkUntil - st.t0).toFixed(2) + ' s)');
  assert.ok(man._blinkUntil - st.t0 < .3);
  fresh(man); blastOn(man, 4, 2.4, 1); const sh = man.startle;
  sim.time = sh.t0 + .9; assert.equal(look(), true, 'arm up, 0.9 s in');
  sim.time = sh.t0 + ST.arm[0] + .01; assert.equal(look(), false, 'arm down');
  sim.time = t;
});
test('his head is turned from it while it lasts', () => {
  fresh(man); man.path = []; const b = blastOn(man, 2, .3, (man.facing ?? man.angle ?? 0) + 1.2), st = b.st;
  const src = Math.atan2(b.p.y - man.y, b.p.x - man.x);
  const off = (a) => { let d = a - src; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
  let most = 0; const before = off(man.facing ?? man.angle ?? 0);
  while (sim.time < st.t0 + st.T * .45) { sim.step(1 / 60); if (sim.startleEnv(man) > .9) most = Math.max(most, off(man.head) - off(man.facing ?? man.head)); }
  assert.ok(most > .1, 'turned from it by ' + most.toFixed(2) + ' rad more than he faces (he faced ' + before.toFixed(2) + ' rad off it)');
});
test('machines and the infected do not flinch', () => {
  const was = [man.mech, man.zombie];
  try {
    for (const k of ['mech', 'zombie']) { fresh(man); man.mech = k === 'mech'; man.zombie = k === 'zombie'; blastOn(man, 4, 2.4, 1); assert.equal(man.startle, null, k); }
  } finally { man.mech = was[0]; man.zombie = was[1]; }
});
test('switched off: no startle, no blink', () => {
  ST.on = false;
  try {
    fresh(man); const n = ST.stats.startles; blastOn(man, 4, 2.4, 1); sim.startleCrack(man, { x: man.x, y: man.y }, .5);
    assert.equal(man.startle, null); assert.equal(ST.stats.startles, n); assert.equal(sim.startleEnv(man), 0);
  } finally { ST.on = true; }
});

/* ---- the startle drawn ---- */
const at = (o, j) => [o[j * 3], o[j * 3 + 1], o[j * 3 + 2]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const bones = (o) => [[J.lSh, J.lEl], [J.lEl, J.lHa], [J.rSh, J.rEl], [J.rEl, J.rHa]].map(([a, b]) => dist(at(o, a), at(o, b)));
const pitch = (o) => { const m = at(o, J.muzzle), b = at(o, J.butt); return Math.atan2(m[2] - b[2], Math.hypot(m[0] - b[0], m[1] - b[1])); };
function posed(posture, hc, facing) {
  const out = new Float32Array(64 * 3);
  RD.livingPose(out, { x: 0, y: 0, g: 0, facing, posture, moving: false, pace: 'walk', phase: 0, aiming: false, weapon: 'rifle', weaponId: 'g3', hc,
    build: { h: 1, w: 1, lean: 0, stride: 1, stance: 1, feet: 0, seed: 1, rate: 1, steady: 1, quick: 1 }, gait: { p: 0 }, strideScale: 0 });
  return out;
}
test('drawn: the head ducks and the muzzle drops at the peak, the bones keep their length, nothing before the noise reaches him', () => {
  for (const facing of [0, 1.1, -2.4]) for (const hc of ['low', 'patrol', 'port']) {
    const a = posed('stand', hc, facing), st = { t0: 1, T: .6, s: .8, kind: 'blast', shield: false, arm: null };
    const pre = a.slice(); RD.reflexPose(pre, st, .99, facing, 0); assert.deepEqual(Array.from(pre), Array.from(a), 'before');
    const b = a.slice(); RD.reflexPose(b, st, 1.2, facing, 0);
    assert.ok(Math.abs(at(b, J.head)[2] - at(a, J.head)[2] + .07 * .8) < 1e-6, 'head down 7 cm x 0.8');
    assert.ok(deg(pitch(b) - pitch(a)) < -8, hc + ' muzzle ' + deg(pitch(b) - pitch(a)).toFixed(1) + ' deg');
    const b0 = bones(a), b1 = bones(b); for (let i = 0; i < 4; i++) assert.ok(Math.abs(b0[i] - b1[i]) < 1e-4, 'bone ' + i);
    const after = a.slice(); RD.reflexPose(after, st, 1.61, facing, 0); assert.deepEqual(Array.from(after), Array.from(a), 'after');
  }
});
test('drawn: dirt: his forearm comes up before his eyes in 0.18 s, stays while it comes down, and goes back to the gun', () => {
  const facing = .4, a = posed('stand', 'patrol', facing), st = { t0: 0, T: .55, s: .7, kind: 'blast', shield: true, arm: [1, .3] };
  const eye = (o) => { const h = at(o, J.head); return [h[0] + Math.cos(facing) * .1, h[1] + Math.sin(facing) * .1, h[2]]; };
  const hand = (t) => { const o = a.slice(); RD.reflexPose(o, st, t, facing, 0); return [dist(at(o, J.lHa), eye(o)), bones(o)]; };
  const [d0] = hand(0), [d1] = hand(.18), [d2, bn] = hand(.9), [d3] = hand(1.31);
  assert.ok(d0 > .3, 'on the gun ' + d0.toFixed(2));
  assert.ok(d1 < .08 && d2 < .08, 'before his eyes ' + d1.toFixed(3) + ', ' + d2.toFixed(3));
  assert.ok(Math.abs(d3 - dist(at(a, J.lHa), eye(a))) < 1e-6, 'back on the gun');
  const b0 = bones(a); for (let i = 0; i < 4; i++) assert.ok(Math.abs(b0[i] - bn[i]) < 1e-4, 'bone ' + i);
});
test('drawn: flat after a close burst, his hand on the back of his helmet, then back on the gun', () => {
  const a = posed('prone', 'low', 0), st = { t0: 0, T: .6, s: .9, kind: 'blast', shield: true, arm: [1, .3] };
  const o = a.slice(); RD.reflexPose(o, st, .8, 0, 1);
  const h = at(o, J.head); assert.ok(dist(at(o, J.lHa), [h[0] - .04, h[1], h[2] + .1]) < .02, 'on his helmet');
  const back = a.slice(); RD.reflexPose(back, st, 1.81, 0, 1); assert.deepEqual(Array.from(back), Array.from(a));
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok  ' + n); } catch (e) { failed++; console.log('  FAIL ' + n + '\n       ' + e.message); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

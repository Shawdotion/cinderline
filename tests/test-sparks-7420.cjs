/* Sparks 7.420: rounds in the air, what they do where they strike, and a plasma carbine. Shapes and directions, on the battle's own
   side of it, seconds:
   - which rounds are tracers: one in four of a belt, counted from its end; the last three of a rifle's magazine; a pistol's never
   - a bolt loses a share of what it has with every metre, and comes apart in the air when its field is weaker than the wind of its
     going: sooner with a weaker field, further in thin air, and it says so once
   - the gun held down stops to blow its heat out, and does not when it is fired slowly
   - each side's burns its own gas; what a bolt strikes is heard to boil, and the blower is heard
   - no army is issued one; a rifleman can hold one, and one lies on the range
   - a burst's soot reaches the battle's smoke as its fire goes out, and not before
   - two battles from one seed with the gun in them are the same battle
   The drawing runs in the page (sparks.ts, tracers.ts, strikes.ts, plasma-fx.ts).   node tests/test-sparks-7420.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const page = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
for (const [, f] of page.matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, W = S.weaponProfiles, M = S.plasmaGunModel, EN = globalThis.CinderEngine, H = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }

/* a man on the firing range with the gun in his hands, clear of the shed, and a shot of his up over the berm */
function range() {
  S.settings = S.firingRangeSettings({}); const s = new S(11), u = s.firingRange.shooter; if (s.setAutoplay) s.setAutoplay(true);
  s.possess(u); u.x = 118.3; u.y = 400; u.angle = 0;
  const g = s.gunMake('torus1', { mag: 40, chamber: true }); s.gunToMan(u, g); g.safe = false; for (let i = 0; i < 45; i++) s.step(H);
  const fire = () => {
    const c = Math.cos(.05), k = Math.sin(.05);
    return s.playerFire(u, null, { launch: { origin: { x: u.x + .3, y: u.y, z: 1.5 + (s.heightAt(u.x, u.y) || 0) }, dir: { x: c, y: 0, z: k }, up: { x: -k, y: 0, z: c }, right: { x: 0, y: 1, z: 0 } }, ads: false, sightH: .068, zero: 100 });
  };
  return { s, u, g, fire };
}
/* how far one bolt gets, what share of its energy it has by the way and at the end, and how often its end was told */
function flight(R) {
  assert.ok(R.fire().fired, 'it fires'); const { s } = R, p = s.projectiles.at(-1), E = p.ring, x0 = p.x, by = []; let told = 0;
  assert.ok(p.plasma && p.ring > 0, 'what leaves it is a bolt');
  for (let i = 0; i < 80 && p.life > 0; i++) { const since = EN.seq ? EN.seq(s) : 0; s.step(H); by.push([p.x - x0, p.energy / E]); void since; }
  told = EN.since(s, 0).filter((e) => e.type === 'plasmaend').length;
  return { far: p.x - x0, left: p.energy / E, at: (d) => by.find((q) => q[0] >= d), told, gas: p.gas };
}

test('tracers: one round in four of a belt, the last three of a rifle\'s magazine, none of a pistol\'s', () => {
  const s = Object.create(S.prototype); s.stats = { shots: 1 };
  const lit = (u, w, size) => { const L = []; for (let left = size - 1; left >= 0; left--) { u.rounds = left; if (s.tracerRound(u, w)) L.push(left); } return L; };
  const belt = lit({ weapon: 'MG', weaponId: 'm249' }, W.m249, 200);
  assert.equal(belt.length, 50); assert.ok(belt.every((left, i) => !i || belt[i - 1] - left === 4), 'evenly down the belt');
  assert.deepEqual(lit({ weapon: 'RIFLE', weaponId: 'm4a1' }, W.m4a1, 30), [2, 1, 0]);
  assert.deepEqual(lit({ weapon: 'SIDEARM', weaponId: 'm9' }, W.m9 || W.m4a1, 15), []);
});

const R = range(), one = flight(R);
test('a bolt loses a share of its energy with every metre, and comes apart in the air', () => {
  const k = W.torus1.drag; for (const d of [50, 100, 200]) { const [x, e] = one.at(d); assert.ok(Math.abs(e / Math.exp(-2 * k * x) - 1) < .06, d + ' m: ' + e.toFixed(3) + ' of it left'); }
  assert.ok(one.far > 330 && one.far < 420, 'it got ' + one.far.toFixed(0) + ' m'); assert.ok(one.left > .09 && one.left < .15, 'with ' + (one.left * 100).toFixed(0) + ' % of its energy');
  assert.equal(one.told, 1, 'and its end was told once');
});
test('a weaker field lets go sooner; thinner air breaks in later', () => {
  const p0 = M.p0, air = globalThis.CinderAir, own = air.airOf;
  try {
    M.p0 = p0 / 2; const weak = flight(range()).far; M.p0 = p0;
    air.airOf = function () { const a = own.apply(this, arguments); return { ...a, p: a.p * .6, rho: a.rho * .6 }; }; const high = flight(range()).far;
    assert.ok(weak < one.far - 60, 'half the field: ' + weak.toFixed(0) + ' m, not ' + one.far.toFixed(0)); assert.ok(high > one.far + 40, 'thin air: ' + high.toFixed(0) + ' m');
  } finally { M.p0 = p0; air.airOf = own; }
});
test('held down it stops to blow its heat out for about two seconds; fired slowly it never does', () => {
  const { s, u, g, fire } = range(), heard = []; s.onSound = (t) => heard.push(t);
  let shots = 0, shut = 0; for (let i = 0; i < 30 * 8 && !u.plasmaVent; i++) { if (fire().fired) shots++; s.step(H); }
  assert.ok(shots >= 12 && shots <= 26, shots + ' shots before it'); assert.ok(heard.includes('vent'), 'the blower is heard');
  const t = s.time; while (u.plasmaVent && s.time < t + 6) { if (fire().fired) shut++; s.step(H); }
  assert.equal(shut, 0, 'nothing is fired meanwhile'); assert.ok(s.time - t > 1.2 && s.time - t < 3.5, 'shut for ' + (s.time - t).toFixed(1) + ' s');
  assert.ok(fire().fired, 'and it fires again after');
  const v = M.stats.vents; for (let i = 0; i < 24; i++) { fire(); for (let k = 0; k < 40; k++) s.step(H); if (g.mag && g.mag.n < 4) g.mag.n = 39; }
  assert.equal(M.stats.vents, v, 'a shot every second and a third');
});
test('each side burns its own gas, and what a bolt strikes is heard to boil', () => {
  assert.equal(one.gas, 'argon'); const { s, u } = R, p = { energy: 3600 }; u.team = 1; s.plasmaRound(u, p, W.torus1); u.team = 0; assert.equal(p.gas, 'neon');
  const heard = []; s.onSound = (t, at) => heard.push([t, at && at.volume]); s.sound('impact', { x: 1, y: 1, plasma: true, energy: 3600 }); s.sound('impact', { x: 1, y: 1, energy: 3600 });
  const boil = heard.filter((h) => h[0] === 'boil'); assert.equal(boil.length, 1); assert.ok(Math.abs(boil[0][1] - 1) < .01);
});
test('no army is issued one; a rifleman can hold it, and one lies on the range', () => {
  S.settings = { mode: 'skirmish', environment: 'plains', mapSize: 180, squads: 3, weather: 'CLEAR' }; const s = new S(5);
  assert.ok(s.units.length > 20 && s.units.every((u) => u.weaponId !== 'torus1')); assert.equal(S.roleArsenal.RIFLE.guns.at(-1), 'torus1');
  assert.ok(R.s.groundItems.some((i) => i.gun && (i.gun.id === 'torus1' || i.gun.weapon === 'torus1') || i.weaponId === 'torus1'), 'on its table');
});
test('a burst\'s soot reaches the battle\'s smoke as its fire goes out, later the bigger it is', () => {
  const after = (k) => {
    S.settings = { mode: 'skirmish', environment: 'plains', mapSize: 180, squads: 1, fires: 'off', weather: 'CLEAR' }; const s = new S(9), x = 90, y = 66; s.burstFeeds = [];
    s.blast({ x, y, z: (s.heightAt(x, y) || 0) + .1, blastScale: k, owner: null, team: 0, kind: 'rocket', vx: 0, vy: 0, vz: -1 }); const f = s.burstFeeds.find((q) => q.kind === 'burstSoot'); return f ? f.at - s.time : null;
  };
  const small = after(.5), big = after(3); assert.ok(small > .03 && small < .2, 'a small one ' + small); assert.ok(big > small * 1.4 && big < .6, 'a big one ' + big);
});
test('two battles from one seed with the gun in them are the same battle', () => {
  const run = () => {
    S.settings = { mode: 'skirmish', environment: 'plains', mapSize: 160, squads: 2, fires: 'off', weather: 'CLEAR', timeOfDay: 'day' }; const s = new S(3); if (s.setAutoplay) s.setAutoplay(true);
    for (const u of s.units) if (!u.vehicle && u.weapon === 'RIFLE') s.equipWeapon(u, 'torus1'); for (let i = 0; i < 30 * 40; i++) s.step(H);
    return [s.stats.shots, s.stats.hits, s.units.reduce((a, u) => a + u.x * 3 + u.y + (u.hp || 0), 0)];
  };
  const v = M.stats.shots, a = run(); assert.ok(M.stats.shots > v, 'they fire it'); assert.deepEqual(run(), a);
});
test('the page has the drawing, in the order it is built on', () => {
  const at = ['sparks', 'strikes', 'tracers', 'plasma-gun', 'plasma-fx', 'gun-plasma'].map((f) => page.indexOf('"' + f + '.js"')); assert.ok(at.every((i) => i > 0), 'all of it: ' + at.join(' '));
  assert.ok(at[0] < at[1] && at[0] < at[4], 'the store first');
});
console.log(n + ' of ' + n + ' passed');

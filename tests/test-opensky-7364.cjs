/* Open sky 7.364: shapes and directions. A man in the air is where he is for everything in the battle: the reach to him
   is the slant, a round is laid at his height, a shell on the ground under him does not reach him and one beside him
   does, a round's crack passes him, a round through a line cuts it and the canopy comes down faster and to a side for
   it, a round that cannot be turned keeps its lines where it opened, the hand holds him, his body swings under his
   risers, his arms go up when his canopy is open, his pack is down before he is, and killed up there his rifle stays
   in its case.  node tests/test-opensky-7364.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
const S = CinderSim.Simulation, C = globalThis.CinderCanopies, AIR = S.airborneModel, P = S.prototype;
let n = 0; const ok = (name, fn) => { const note = fn(); n++; console.log('ok  ', name + (note ? '\n       ' + note : '')); };
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);

/* A bare field with a stick of ten over it and still air. Every wait is counted in steps, so a battle that ends early
   fails a check and never hangs the test. */
function field() {
  S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 700, squads: 2, fires: 'off', biome: 'summer', aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', airborneHeld: 10 };
  const s = new S(31);
  for (const k of Object.keys(AIR.stats)) AIR.stats[k] = 0;
  s.wind = s.wind || { x: 0, y: 0 }; s.wind.x = .001; s.wind.y = 0; s.wind.speed = 0; s.wind.gust = 0;
  assert.equal(s.requestDrop(0, { x: 350, y: 256 }, 10, { kind: 'line' }), null);
  return s;
}
/* on until a man is under an open canopy at about h m up; that man */
function until(s, h) {
  for (let i = 0; i < 30 * 120; i++) {
    s.step(1 / 30);
    const m = s.units.find((u) => u.inAir && u.jump && u.jump.state === 'CANOPY' && u.jump.f && u.jump.f.stage >= C.OPEN && u.perchZ <= h && u.perchZ > h - 12);
    if (m) return m;
  }
  assert.fail('nobody under a canopy at ' + h + ' m');
}
const steps = (s, secs, each) => { for (let i = 0; i < Math.round(secs * 30); i++) { s.step(1 / 30); if (each) each(); } };
const round = (x, y, z, vx) => ({ x, y, z, px: x, py: y, pz: z, vx, vy: 0, vz: 0, team: 1, owner: null, kind: 'bullet', energy: 3000, mass: .0096, drag: 0, penetration: 0, round: null, blastScale: 1, life: 4, ignored: new Set(), bounces: 0 });

ok('the reach to a man in the air is the slant, and a round is laid at his height', () => {
  const s = field(), u = until(s, 80), g = s.heightAt(u.x, u.y) || 0;
  /* a rifleman of the other side 60 m from under him (the field has nobody but the stick) */
  s.squads.push({ key: 'RED WATCH', team: 1, type: 'ASSAULT', initial: 1, index: s.squads.filter((q) => q.team === 1).length, aggression: 0, flankSign: 1, noMerge: true });
  const red = s.newInfantry(1, 'RIFLE', 'RED WATCH', { x: u.x + 60, y: u.y });
  assert.ok(red, 'somebody of the other side');
  const flat = Math.hypot(red.x - u.x, red.y - u.y), reach = s.rangeTo(red, u), at = s.aimPointFor(red, u);
  assert.ok(reach > flat + 20 && reach < Math.hypot(flat, u.perchZ + 2) + 1, 'the reach ' + f1(reach) + ' m for ' + f1(flat) + ' m along the ground and ' + f1(u.perchZ) + ' up');
  assert.ok(at && at.z > g + u.perchZ && at.z < g + u.perchZ + 2, 'the aim point ' + (at && f1(at.z - g)) + ' m up for a man with his feet ' + f1(u.perchZ) + ' up');
  const v = s.airVelocity(u);
  assert.ok(v && v.vz < -3, 'his fall is known to whoever leads him: ' + (v && f1(v.vz)) + ' m/s');
  return 'the reach ' + f1(reach) + ' m (' + f1(flat) + ' m along the ground); laid ' + f1(at.z - g) + ' m up; led for ' + f1(-v.vz) + ' m/s down';
});

ok('a shell on the ground under a man 60 m up does not reach him; one in the air beside him does; a round past him is heard', () => {
  let s = field(), u = until(s, 60), w0 = (u.wounds || []).length, frags = 0;
  const hit0 = P.applyProjectileHit;
  P.applyProjectileHit = function (t, p) { if (t === u && p.kind === 'fragment') frags++; return hit0.apply(this, arguments); };
  try {
    /* (the crack first: a burst's own noise is on him after) */
    const sup0 = u.suppression || 0, z = (s.heightAt(u.x, u.y) || 0) + u.perchZ + 1.2;
    s.projectiles.push(round(u.x - 20, u.y + 1.5, z, 850));
    s.step(1 / 30); s.step(1 / 30);
    const heard = (u.suppression || 0) - sup0;
    assert.ok(heard > 0, 'the crack of a round 1.5 m off was not heard up there');
    for (let i = 0; i < 12; i++) s.blast({ x: u.x + 2, y: u.y, blastScale: 1.4, team: 1, owner: null });
    assert.equal(frags, 0, 'fragments of a ground burst in a man ' + f1(u.perchZ) + ' m over it');
    assert.equal((u.wounds || []).length, w0);
    assert.ok(u.posture !== 'prone' && !u.thrown, 'a man in his harness got down, or was thrown as a man standing is');
    const under = frags;
    s.blast({ x: u.x + 6, y: u.y, z: (s.heightAt(u.x, u.y) || 0) + u.perchZ + 1, blastScale: 1.4, team: 1, owner: null });
    assert.ok(frags > 0 && (u.wounds || []).length > w0, 'a burst 6 m beside him in the air: ' + frags + ' fragments in him');
    return under + ' fragments from twelve bursts under him, ' + frags + ' from one beside him; the crack put ' + f2(heard) + ' on him';
  } finally { P.applyProjectileHit = hit0; }
});

ok('a round through a line cuts it; lines lost side by side bring the canopy down faster and to that side; a round that cannot be turned keeps its lines where it opened', () => {
  const s = field(), u = until(s, 95), J = u.jump, f = J.f, R = C.RIGS[f.rig];
  /* its lines by number do not turn with the way he slips it */
  const A = new Float64Array(R.lineN * 6 + 6), B = new Float64Array(R.lineN * 6 + 6);
  f.face = J.face; const k = C.lines(f, A), hd = f.heading;
  f.heading = hd + 1.3; C.lines(f, B); f.heading = hd;
  assert.ok(k > 0 && !(R.turn > 0), 'a round that cannot be turned under the first man (' + f.rig + ')');
  let d = 0; for (let i = 0; i < k * 6 && i < A.length; i++) d = Math.max(d, Math.abs(A[i] - B[i]));
  assert.ok(d < 1e-9, 'its lines moved ' + f2(d) + ' m when its slip was turned');
  /* a fan of rounds across its lines */
  let seedN = 12345; const rnd = () => { seedN = (seedN * 1103515245 + 12345) & 0x7fffffff; return seedN / 0x7fffffff; };
  for (let i = 0; i < 300; i++) {
    const z = f.z + (f.cz - f.z) * rnd(), y = f.y + (rnd() - .5) * R.Dp;
    s.crackPass({ kind: 'bullet', mass: .0096, team: 1, owner: null, vx: 850, vy: 0, vz: 0 }, { x: f.x - 15, y, z }, { x: f.x + 15, y, z }, 30 / 850);
  }
  const cut = AIR.stats.linesCut;
  assert.ok(cut > 0 && cut < R.lineN / 2 && f.torn > 0, cut + ' of ' + R.lineN + ' lines cut by 300 rounds, ' + f2(f.torn) + ' of the cloth lost');
  /* six side by side, asked of the canopy directly */
  const s2 = field(), u2 = until(s2, 95), J2 = u2.jump, g = J2.f, x0 = g.x, y0 = g.y, sink0 = -g.vz;
  J2.cutL = [0, .5, 1, .5, 2, .5, 3, .5, 4, .5, 5, .5]; C.wear(g, J2.cutL, J2.cutL.length, 2, 0);
  let sink = 0, m = 0;
  steps(s2, 7, () => { if (u2.inAir && u2.jump.f && ++m > 90) sink += -u2.jump.f.vz; });
  sink /= Math.max(1, m - 90);
  const drift = Math.hypot(u2.jump.f.x - x0, u2.jump.f.y - y0);
  /* (Marching order 7.386) against a twin left whole, over the same seconds: a jumper with his bergen (loads.ts) is still
     settling at 95 m, so the speed of the moment of the cut (sink0) is not his steady one */
  const s3 = field(), u3 = until(s3, 95);let whole = 0, mW = 0;
  steps(s3, 7, () => { if (u3.inAir && u3.jump.f && ++mW > 90) whole += -u3.jump.f.vz; });
  whole /= Math.max(1, mW - 90);
  assert.ok(sink > whole + .3, 'six lines gone: ' + f2(sink) + ' m/s down, ' + f2(whole) + ' whole (' + f2(sink0) + ' at the cut)');
  assert.ok(drift > 1.5, 'and ' + f1(drift) + ' m to a side in seven seconds');
  return cut + ' of ' + R.lineN + ' lines cut by 300 rounds across the rig; six side by side: ' + f2(sink0) + ' to ' + f2(sink) + ' m/s down, ' + f1(drift) + ' m to a side in 7 s';
});

ok('the hand holds a man in the air where it has him, and he falls on when it lets go', () => {
  const s = field(), u = until(s, 95), g = s.heightAt(u.x, u.y) || 0, x = u.x, y = u.y, hz = g + u.perchZ + 1.26;
  let lo = 1e9, hi = -1e9, i = 0, took = true;
  steps(s, 3, () => { took = s.handHold(u, x, y, hz) && took; if (++i > 30) { lo = Math.min(lo, u.perchZ); hi = Math.max(hi, u.perchZ); } });
  assert.ok(took && u.inAir && hi - lo < .3, 'held between ' + f2(lo) + ' and ' + f2(hi) + ' m up');
  s.handRelease(u, 0, 0, 0);
  steps(s, 2);
  assert.ok(u.perchZ < lo - 3, 'let go, he is ' + f1(lo - u.perchZ) + ' m lower two seconds on');
  return 'held within ' + f2(hi - lo) + ' m for two seconds; ' + f1(lo - u.perchZ) + ' m lower two seconds after';
});

ok('his body swings under his risers as the canopy fills and settles under it; his hands go up to them once it is open; his pack is down before he is', () => {
  const s = field(); let u = null, offFill = 0, offLate = 0, armsFilling = 0, armsOpen = 0, lookPeak = 0, lookLate = 1, packDownUp = null, landed = false, openT = null;
  for (let i = 0; i < 30 * 130 && !landed; i++) {
    s.step(1 / 30);
    if (!u) { u = s.units.find((v) => v.inAir && v.jump && v.jump.f) || null; if (!u) continue; }
    const J = u.jump, f = J && J.f;
    if (!u.inAir || !f) { landed = true; break; }
    if (f.stage < C.FILL || J.bz == null) continue;
    const lx = f.cx - f.x, ly = f.cy - f.y, lz = f.cz - f.z, ll = Math.hypot(lx, ly, lz) || 1;
    const off = Math.acos(Math.max(-1, Math.min(1, (J.bx * lx + J.by * ly + J.bz * lz) / ll))) * 180 / Math.PI;
    if (f.stage === C.FILL) { offFill = Math.max(offFill, off); armsFilling = Math.max(armsFilling, J.arms || 0); }
    else {
      if (openT == null) openT = s.time;
      const dt = s.time - openT;
      if (dt > 2) armsOpen = Math.max(armsOpen, J.arms || 0);
      if (dt < 3) lookPeak = Math.max(lookPeak, J.look || 0);
      if (dt > 6) { lookLate = Math.min(lookLate, J.look || 0); offLate = Math.max(offLate, off); }
      if (J.packDown && packDownUp == null) packDownUp = u.perchZ;
    }
  }
  assert.ok(landed, 'the first man out came down');
  assert.ok(offFill > 2 && offFill < 45, 'his body ' + f1(offFill) + ' degrees off his lines while it fills');
  assert.ok(offLate < 3, 'and ' + f2(offLate) + ' under an open canopy');
  assert.ok(armsFilling < .1 && armsOpen > .95, 'his hands on his reserve while it fills (' + f2(armsFilling) + '), on his risers after (' + f2(armsOpen) + ')');
  assert.ok(lookPeak > .9 && lookLate < .1, 'he looks his canopy over (' + f2(lookPeak) + ') and then looks down again (' + f2(lookLate) + ')');
  assert.ok(packDownUp != null && packDownUp > 1, 'his pack on the ground with his feet ' + (packDownUp == null ? '?' : f1(packDownUp)) + ' m up');
  return f1(offFill) + ' degrees off his lines filling, ' + f2(offLate) + ' open; hands up ' + f2(armsOpen) + '; pack down with him ' + f1(packDownUp) + ' m up';
});

ok('killed under his canopy, his rifle stays in its case on him', () => {
  const s = field(), u = until(s, 80), n0 = (s.groundItems || []).length;
  s.incapacitate(u, true, 'test');
  assert.ok(u.dead && u.inAir, 'dead and still in his harness');
  const fell = (s.groundItems || []).slice(n0).filter((it) => it.from === u.id && (it.kind === 'long' || it.kind === 'tube'));
  assert.equal(fell.length, 0, 'a long gun let go ' + f1(u.perchZ) + ' m up');
  return 'nothing let go ' + f1(u.perchZ) + ' m up';
});

console.log(n + ' passed');

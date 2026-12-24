/* The range 7.203: a range of its own, guns as things of their own, targets the battle's rounds strike. Shape and
   direction, on the range itself (seed 11):
   - the range is laid: long guns and pistols on their benches with their magazines, sights on the optics bench, paper,
     steel, pop-ups, the mover, the house's carriers, and treaty frames walking their courses
   - a gun is its magazine and its chamber: three rounds and one in the chamber fire four times and the bolt stays back;
     a magazine in on a closed bolt leaves the chamber empty until the handle is worked; racking a loaded gun throws a
     round out; a magazine onto a bolt held open sends it home
   - struck, a sheet keeps a hole and a plate swings back, its ring heard after the strike; a pop-up's figure struck, it
     goes down
   - a sight never zeroed on a barrel groups off its aim; dialled by its own clicks, its group comes in
   - a thing laid on a bench rests on it (things.ts: a prop another file draws holds things up)
   - a treaty frame on its course walks it, and a 5.56 ball at its chest is stopped by its plate
   node tests/test-range-7203.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const run = (s, t) => { const n = Math.round(t * 30); for (let i = 0; i < n; i++) s.step(1 / 30); };
function range(spec) {
  S.settings = S.firingRangeSettings(spec || {});
  const s = new S(11); if (s.setAutoplay) s.setAutoplay(true);
  const u = s.firingRange.shooter; s.possess(u);
  return { s, u, R: s.firingRange };
}
/* a round from his eye at a point, the weapon up on the sights (raise.ts) and the bore turned up for the distance */
function fireAt(s, u, x, y, z) {
  const eye = { x: u.x + 0.3, y: u.y, z: 1.5 }, dx = x - eye.x, dy = y - eye.y, dz = z - eye.z, d = Math.hypot(dx, dy, dz);
  const D = { x: dx / d, y: dy / d, z: dz / d }, hz = Math.hypot(D.x, D.y);
  for (let i = 0; i < 20; i++) { s.playerAim(u, Math.atan2(dy, dx), Math.atan2(dz, Math.hypot(dx, dy)), true); s.step(1 / 30); }
  u.cooldown = 0;
  return s.playerFire(u, null, { launch: { origin: eye, dir: D, up: { x: -D.z * D.x / hz, y: -D.z * D.y / hz, z: hz }, right: { x: -D.y / hz, y: D.x / hz, z: 0 } }, ads: true, braced: true, sightH: 0.068, zero: Math.round(d) });
}

test('the range is laid: guns, magazines, sights, targets, frames', () => {
  const { s, R } = range({ frames: 2 });
  const G = s.groundItems, guns = G.filter((it) => it.gun), mags = G.filter((it) => it.mag), sights = G.filter((it) => it.sight);
  const kinds = {}; for (const T of s.rangeTargets) kinds[T.kind] = (kinds[T.kind] || 0) + 1;
  const frames = s.units.filter((v) => v.rangeFrame);
  console.log('  ' + guns.length + ' guns, ' + mags.length + ' magazines, ' + sights.length + ' sights and kit; targets ' + JSON.stringify(kinds) + '; frames ' + frames.map((v) => 'S' + v.series).join(' '));
  assert(guns.length >= 12 && mags.length >= 2 * guns.length && sights.length >= 12);
  for (const k of ['paper', 'steel', 'popup', 'mover', 'carrier']) assert(kinds[k] > 0, k);
  assert(frames.length === 2 && frames.every((v) => v.mech && v.series === 3 && v.noFirearm), 'treaty frames, unarmed');
  assert(R.shooter.routine && R.shooter.routine.unarmed && !R.shooter.gun, 'the shooter starts with his hands empty');
});

test('a gun is its magazine and its chamber', () => {
  const { s, u } = range({ frames: 0 });
  const g = s.gunMake('m4a1', { mag: 4, chamber: true }); s.gunToMan(u, g); g.safe = false;
  u.x = 118.3; u.y = 400; u.angle = 0;
  let fired = 0; for (let k = 0; k < 6; k++) { if (fireAt(s, u, 400, 400, 1).fired) fired++; run(s, 0.3); }
  console.log('  4 rounds: ' + fired + ' fired, bolt ' + (g.open ? 'held open' : 'forward'));
  assert.equal(fired, 4); assert(g.open && !g.chamber && g.mag && g.mag.n === 0);
  /* the empty off, a full one on the bolt held open: home on its first */
  const t1 = s.playerGun(u, 'magOut', {}); run(s, 2.5);
  const P = u.magazines; P.push({ rounds: 30, size: 30, rec: s.magMake('m4a1', 30) });
  const t2 = s.playerGun(u, 'magIn', { pouch: P.length - 1 }); run(s, 3);
  console.log('  ' + t1.words + '; ' + t2.words + ': ' + (g.mag && g.mag.n) + '+' + g.chamber);
  assert(g.mag && g.mag.n === 29 && g.chamber === 1 && !g.open, 'thirty: twenty-nine and one');
  /* worked again with one in the chamber: a live round thrown out */
  const live = u.gunLive || 0; s.playerGun(u, 'charge', {}); run(s, 2);
  assert.equal(u.gunLive, live + 1); assert.equal(g.mag.n + g.chamber, 29);
  /* a magazine onto a closed bolt over an empty chamber: the trigger clicks until the handle is worked */
  const h = s.gunMake('ak74', { mag: null }); s.gunFromMan(u); s.gunToMan(u, h); h.safe = false;
  u.magazines.push({ rounds: 30, size: 30, rec: s.magMake('ak74', 30) });
  s.playerGun(u, 'magIn', { pouch: u.magazines.length - 1 }); run(s, 3);
  const click = fireAt(s, u, 400, 400, 1);
  assert(!click.fired && click.click, 'click: nothing in the chamber');
  s.playerGun(u, 'charge', {}); run(s, 2);
  assert(h.chamber === 1 && h.mag.n === 29 && fireAt(s, u, 400, 400, 1).fired);
});

test('struck: a hole in a sheet, a plate swings and rings after, a pop-up goes down', () => {
  const { s, u } = range({ frames: 0 });
  const g = s.gunMake('m4a1', { mag: 30, chamber: true, zeroed: true }); s.gunToMan(u, g); g.safe = false;
  const fig = s.rangeTargets.find((T) => T.label === 'Figure 11, 100 m'), plate = s.rangeTargets.find((T) => T.label === 'Steel, 100 m');
  u.x = 118.3; u.y = fig.y; u.angle = 0;
  for (let k = 0; k < 3; k++) { fireAt(s, u, fig.x0, fig.y, fig.cz); run(s, 0.6); }
  u.y = plate.y; let swing = 0, st = null;
  for (let k = 0; k < 3 && !st; k++) { fireAt(s, u, plate.x0, plate.y, plate.cz); for (let i = 0; i < 30; i++) { s.step(1 / 30); swing = Math.max(swing, Math.abs(plate.steel.th)); } st = (s.rangeStrikes || []).find((q) => q.id === plate.id); }
  console.log('  figure: ' + fig.holes.length + ' holes; plate: swung ' + (swing * 180 / Math.PI).toFixed(1) + ' deg, heard ' + (st ? (st.heardAt - st.t).toFixed(2) : '-') + ' s after');
  assert(fig.holes.length >= 2, 'holes in the sheet');
  assert(st && swing > 0.05 && st.heardAt > st.t + 0.25, 'the plate swung back, its ring heard after the sound came back');
  const pop = s.rangeTargets.find((T) => T.kind === 'popup' && T.dist === 50);
  s.rangeProgram('popups', { on: false }); pop.pop.state = 'up'; pop.lift = 1; run(s, 0.1);
  u.y = pop.y; let down = false;
  for (let k = 0; k < 4 && !down; k++) { fireAt(s, u, pop.x0, pop.y, pop.cz); run(s, 0.8); down = pop.pop.state !== 'up'; }
  assert(down, 'a figure struck goes down');
});

test('a fresh sight groups off its aim; dialled by its clicks, it comes in', () => {
  const { s, u } = range({ frames: 0 });
  const card = s.rangeTargets.find((T) => T.label === 'Zeroing card, 100 m');
  /* how a sight lies on a rail is a hash of the two serials, and one in some twenty-five lies true by luck: take a rifle on which it
     does not (it was the first made after the range's own, so one more gun on the tables dealt it another sight) */
  let g, r, T, acog = s.groundItems.find((it) => it.sight && it.sight.id === 'ta31'); const at = { x: acog.x, y: acog.y, z: acog.z, yaw: 0 };
  for (let k = 0; k < 4; k++) {
    g = s.gunMake('m4a1', { mag: 30, chamber: true, zeroed: true }); s.gunToMan(u, g); g.safe = false;
    if (k) acog = s.sightLay(s.sightMake('ta31'), at);
    u.x = at.x - 0.65; u.y = at.y; u.angle = 0;
    r = s.playerGun(u, 'fit', { item: acog }); T = u.hands ? u.hands.T1 - s.time : 0; run(s, T + 0.4);
    assert(r.ok && g.fit.optic === 'ta31', 'fitted by hand');
    const lie = s.gunTrim(g); if (Math.hypot(lie.e, lie.w) * 100 > 0.1) break;
  }
  const group = () => {
    const n0 = (s.rangeStrikes || []).length;
    for (let k = 0; k < 6; k++) { if (!g.chamber) { g.mag = s.magMake('m4a1', 30); g.mag.n--; g.chamber = 1; g.open = false; } u.x = 118.3; u.y = card.y; u.angle = 0; fireAt(s, u, card.x0, card.y, card.cz); run(s, 0.6); }
    const L = (s.rangeStrikes || []).slice(n0).filter((q) => q.id === card.id);
    return { x: L.reduce((a, q) => a + q.x, 0) / L.length, y: L.reduce((a, q) => a + q.y, 0) / L.length, n: L.length };
  };
  const A = group(), tr = s.gunTrim(g), d = card.x0 - 118.6;
  s.gunDial(u, Math.round(-A.y / (tr.click[0] * d)), Math.round(-A.x / (tr.click[1] * d)));
  const B = group();
  console.log('  fitted in ' + T.toFixed(1) + ' s; fresh: ' + (Math.hypot(A.x, A.y) * 1000).toFixed(0) + ' mm off; dialled: ' + (Math.hypot(B.x, B.y) * 1000).toFixed(0) + ' mm off');
  assert(A.n >= 4 && B.n >= 4);
  assert(Math.hypot(A.x, A.y) > 0.06 && Math.hypot(B.x, B.y) < 0.5 * Math.hypot(A.x, A.y), 'the clicks bring it in');
});

test('a thing on a bench rests on it; a treaty frame walks, and a 5.56 ball at its chest is stopped', () => {
  const { s, u, R } = range({ frames: 1 });
  run(s, 6);
  const it = s.groundItems.find((q) => q.gun);
  assert(it.thing && it.thing.asleep && it.z > 0.85, 'resting on its bench, not on the ground under it');
  const F = s.units.find((v) => v.rangeFrame && v.alive);
  const was = { x: F.x, y: F.y }; run(s, 3);
  const walked = Math.hypot(F.x - was.x, F.y - was.y);
  /* stood still for the rounds (its pause made long) and faced square to the line */
  F.rangeFrame.wait = 1e9; F.path = []; F.goal = null; run(s, 1.5); F.angle = Math.PI; F.facing = Math.PI;
  const g = s.gunMake('m4a1', { mag: 30, chamber: true, zeroed: true }); s.gunToMan(u, g); g.safe = false;
  for (let k = 0; k < 5; k++) { u.x = R.line - 0.6; u.y = F.y; u.angle = 0; fireAt(s, u, F.x, F.y, 1.3); run(s, 1); }
  const M = s.mechStats();
  console.log('  walked ' + walked.toFixed(1) + ' m in 3 s; ball at its chest: ' + M.hits + ' struck, ' + M.stopped + ' stopped, ' + M.through + ' through; ' + (F.alive ? 'still walking' : 'down'));
  assert(walked > 2, 'walking its course');
  assert(M.hits >= 2 && M.stopped >= 1 && F.alive, 'its plates stop ball');
});

let pass = 0;
for (const [n, f] of tests) {
  try { f(); pass++; console.log('PASS ' + n); }
  catch (e) { console.log('FAIL ' + n + '\n  ' + (e && e.stack || e).toString().split('\n').slice(0, 3).join('\n  ')); }
}
console.log(pass + '/' + tests.length + ' passed');
process.exit(pass === tests.length ? 0 : 1);

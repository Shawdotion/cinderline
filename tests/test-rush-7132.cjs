/* Rush 7.132: going down, firing and getting up take the time they take in the footage (cinder-vids H3, T5c, F1), and
   a man's hands are busy while his body goes down or comes up. Shape and direction:
   - told down from standing, he is on a knee in about half a second and flat in about one (H3: 0.54 s to the knee)
   - getting up from flat, the knee comes under him in about a second and he is upright after it (T5c: 1.0-1.2 s)
   - on his way to the ground his weapon goes down to his carry and not up, however he aims; between the kneel and standing it comes no
     higher than the high ready; on the ground it reaches his shoulder about 0.6 s later (T5c: 0.60 s), and not before
   - a rifle lying is slower into the shoulder than kneeling
   - switched off (raiseModel.busy false), the weapon comes up through the fall, as on 7.128
   - drawn: going down below the kneel (and up from it) his left hand is on the ground ahead of his shoulder
   node tests/test-rush-7132.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, L = S.locomotionModel, RM = S.raiseModel, H = L.post.h;
/* (From life 7.336) These are the quickest a man does each: he is rushing. What he takes with nothing pressing him
   (locomotion.ts post.ease) is tests/test-from-life-7333.cjs's. */
L.post.ease.on = false;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* one rifleman on cleared flat ground, under the player's hands (so nothing but this test decides his posture), a
   figure 50 m ahead to aim at */
function range() {
  S.settings = { mode: 'sandbox', mapSize: 180, squads: 0, environment: 'temperate', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', trees: 'none' };
  const s = new S(3);
  for (let p = 0; p < 4; p++) for (const o of s.objects.slice()) if (o.hp > 0 && !o.editorRemoved && o.y > 40 && o.y < 90 && o.x > 10 && o.x < 120) s.sandboxApply({ kind: 'erase', x: o.x, y: o.y });
  s.sandboxApply({ kind: 'RIFLE', x: 40, y: 66, team: 0, rotation: 0, behavior: 'hold' });
  const u = s.units.find((x) => x.team === 0 && x.alive);
  s.sandboxApply({ kind: 'RIFLE', x: 90, y: 66, team: 1, rotation: 180, behavior: 'static' });
  const e = s.units.filter((q) => q.team === 1).at(-1); e.drillTarget = true; e.manual = true; e.roe = 'hold';
  for (let k = 0; k < 4; k++) { s.sandboxApply({ kind: 'RIFLE', x: 160 + k * 2, y: 130, team: 1, rotation: 180, behavior: 'static' }); const f = s.units.filter((q) => q.team === 1).at(-1); f.drillTarget = true; f.manual = true; }
  s.possess(u); u.angle = 0; u.ctrl.yaw = 0;
  const aim = () => { const z = (s.heightAt(e.x, e.y) || 0) + 1.25, ez = (s.heightAt(u.x, u.y) || 0) + .25 + 1.4 * u._ph; s.playerAim(u, Math.atan2(e.y - u.y, e.x - u.x), Math.atan2(z - ez, Math.hypot(e.x - u.x, e.y - u.y)), true); };
  const step = () => { s.capture = 0; s.operationLimit = 1e9; s.step(1 / 60); };
  for (let i = 0; i < 60; i++) { aim(); step(); }   // standing, aimed, settled
  return { s, u, aim, step };
}
/* told down and aiming all the way: the moments, and the most his weapon was up below the kneel and above it */
function drop() {
  const R = range(), { s, u, aim, step } = R, t0 = s.time, ev = { hiBelow: 0, rise: 0 };
  let r0 = u.raise;
  for (let i = 0; i < 60 * 4; i++) {
    s.playerStance(u, 'prone'); aim(); step();
    const moving = u._ph > H.prone + 1e-6;
    if (ev.knee == null && u._ph <= H.crouch + 1e-6) ev.knee = s.time - t0;
    if (ev.flat == null && !moving) ev.flat = s.time - t0;
    if (moving && u._ph < H.crouch - 1e-6) { ev.hiBelow = Math.max(ev.hiBelow, u.raise); ev.rise = Math.max(ev.rise, u.raise - r0); }
    if (ev.atFlat == null && !moving) ev.atFlat = u.raise;
    r0 = u.raise;
    if (moving && u._ph >= H.crouch && u.raise > RM.high) ev.riseAbove = Math.max(ev.riseAbove || 0, u.raise - r0);
    if (ev.atKnee == null && u._ph <= H.crouch + 1e-6) ev.atKnee = u.raise;
    if (ev.sights == null && ev.flat != null && u.raise >= RM.ready) ev.sights = s.time - t0;
  }
  return Object.assign(R, { ev });
}

test('told down: on a knee in about half a second, flat in about one', () => {
  const { ev } = drop();
  assert.ok(ev.knee > .48 && ev.knee < .62, 'knee at ' + ev.knee.toFixed(3) + ' s');
  assert.ok(ev.flat > .88 && ev.flat < 1.05, 'flat at ' + ev.flat.toFixed(3) + ' s');
});
test('his weapon goes down to his carry below the kneel, no higher than the high ready above it, and up only once he is down', () => {
  const { ev } = drop();
  assert.ok(ev.rise <= 1e-9, 'rose ' + ev.rise.toFixed(4) + ' in a step below the kneel');
  assert.ok(ev.atFlat < .1, 'up ' + ev.atFlat.toFixed(3) + ' as he reached the ground');
  assert.ok(!(ev.riseAbove > 0), 'rose above the high ready on his way down to the knee');
  assert.ok(ev.atKnee <= RM.high + .05, 'up ' + ev.atKnee.toFixed(3) + ' as his knee reached the ground');
  assert.ok(ev.sights > ev.flat + .35 && ev.sights < ev.flat + 1.2, 'on the sights ' + (ev.sights - ev.flat).toFixed(3) + ' s after he was flat');
});
test('lying, the weapon is slower into his shoulder than kneeling', () => {
  const lie = drop(), kneel = range(), { s, u, aim, step } = kneel;
  for (let i = 0; i < 120; i++) { s.playerStance(u, 'crouch'); aim(); step(); }
  for (const R of [lie, kneel]) { R.u.ctrl.ads = false; R.s.playerAim(R.u, 0, 0, false); for (let i = 0; i < 90; i++) R.step(); }
  const up = (R) => { const t0 = R.s.time; for (let i = 0; i < 120 && R.u.raise < RM.ready; i++) { R.aim(); R.step(); } return R.s.time - t0; };
  const tl = up(lie), tk = up(kneel);
  assert.ok(tl > tk * 1.3, 'lying ' + tl.toFixed(3) + ' s, kneeling ' + tk.toFixed(3) + ' s');
});
test('getting up from flat: the knee under him in about a second, upright after it', () => {
  const { s, u, aim, step } = drop(), t0 = s.time; let knee = null, up = null;
  for (let i = 0; i < 60 * 3 && up == null; i++) {
    s.playerStance(u, 'stand'); aim(); step();
    if (knee == null && u._ph >= H.crouch - 1e-6) knee = s.time - t0;
    if (up == null && u._ph >= 1 - 1e-6) up = s.time - t0;
  }
  assert.ok(knee > .8 && knee < 1.35, 'knee at ' + knee.toFixed(3) + ' s');
  assert.ok(up > knee + .45 && up < 2.4, 'upright at ' + up.toFixed(3) + ' s');
});
test('switched off, the weapon comes up through the fall (7.128)', () => {
  RM.busy = false;
  try { const { ev } = drop(); assert.ok(ev.hiBelow > .9, 'up ' + ev.hiBelow.toFixed(3) + ' below the kneel'); assert.ok(ev.atFlat > .9, 'up ' + ev.atFlat.toFixed(3) + ' as he reached the ground'); }
  finally { RM.busy = true; }
});
test('drawn: going down, his left hand goes to the ground ahead of his left shoulder, the arm its own length', () => {
  const RD = CinderRagdoll, J = RD.J, out = new Float32Array(RD.JOINTS * 3), g = 2;
  const len = (i, j) => Math.hypot(out[j * 3] - out[i * 3], out[j * 3 + 1] - out[i * 3 + 1], out[j * 3 + 2] - out[i * 3 + 2]);
  /* on the way from the kneel to flat: the prone pose with his chest 0.25 m up, as the blend passes it */
  RD.livingPose(out, { x: 10, y: 20, g, facing: 0, posture: 'prone', moving: false, aiming: false, weapon: 'RIFLE', weaponId: 'm4a1' });
  for (const j of [J.head, J.chest, J.lSh, J.rSh, J.lEl, J.rEl, J.lHa, J.rHa, J.butt, J.muzzle]) out[j * 3 + 2] += .25;
  const a = len(J.lSh, J.lEl), b = len(J.lEl, J.lHa), sh = out[J.lSh * 3];
  RD.handDown(out, 1, 0, g);
  const hz = out[J.lHa * 3 + 2] - g, ahead = out[J.lHa * 3] - sh;
  assert.ok(hz < .1, 'hand ' + hz.toFixed(3) + ' m over the ground');
  assert.ok(ahead > 0 && ahead < .35, 'hand ' + ahead.toFixed(3) + ' m ahead of the shoulder');
  assert.ok(Math.abs(len(J.lSh, J.lEl) - a) < 1e-3 && Math.abs(len(J.lEl, J.lHa) - b) < 1e-3, 'the arm keeps its bones');
  const before = Array.from(out); RD.handDown(out, 0, 0, g);
  assert.deepEqual(Array.from(out), before, 'w 0 changes nothing');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);

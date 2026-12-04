/* Iron 7.72: a frame of the Foundry is the body it was built as, and every throw is one law. Shape and direction only.
   - a frame's body is its series' (mass, strength, legs), read by everything that reads a body; a man's is still drawn
   - on a bare field the S7 outruns the S5 and both outrun a rifleman; the S3, heavy for its strength, does not; the
     S7's start is held to what the ground grips; the strong frames are up from prone first
   - one throw law: the standard man throws a grenade at the speeds grenades.js always had; heavier goes slower; a
     frame's arm sends a pistol and a grenade further, and a grenade's reach goes with the arm
   - what a body lifts goes with its strength: an S7 lifts a full drum, a man does not
   node tests/test-iron-772.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, MB = S.machineBodyModel || null, DT = 1 / 30;
/* (Breaking trail 7.82) this field lies under its winter district's own snow (barren, seed 5), in which a sprinter now goes
   at what the snow lets him and a boot grips as on snow (trail.ts): the sprint here is on the dry ground it was written
   for; the walk in snow is test-trail's. */
if (S.trailModel) S.trailModel.on = false;
let n = 0; const test = (name, fn) => { fn(); console.log('PASS ' + name); n++; };

/* A bare flat field, nobody thinking: a rifleman of the Compact and three frames, one of each series, on lanes. */
function field() {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', mode: 'skirmish', mapSize: 240, squads: 3,
    scenario: 'none', compactLayout: '', armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', drones: 0, factions: ['coalition', 'machines'], foundryYear: 'four' };
  const s = new S(5); s.setAutoplay && s.setAutoplay(false); s.sectionInitiative = false;
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s.rebuildSpatial && s.rebuildSpatial();
  s.resolveObjectives = function () {}; s.checkBreakOff = function () {}; s.thinkUnit = function () {};
  const man = s.units.find(u => u.team === 0 && !u.vehicle && u.weapon === 'RIFLE');
  const frames = s.units.filter(u => u.team === 1 && u.mech && u.form === 'frame' && u.weapon === 'RIFLE').slice(0, 3);
  assert.equal(frames.length, 3, 'three rifle frames');
  [3, 5, 7].forEach((x, i) => { const u = frames[i]; u.series = x; u.mb = null; s.mechBody(u); });
  const all = [man, ...frames];
  for (const u of s.units) if (!all.includes(u)) { u.alive = false; u.editorRemoved = true; }
  s.step(DT);
  all.forEach((u, i) => Object.assign(u, { x: 20, y: 30 + i * 20, path: [], slot: null, memory: null, seen: [], suppression: 0, cooldown: 99, fatigue: 0, roe: 'hold', paceOrder: 'walk', stanceOrder: 'auto', posture: 'stand', angle: 0, facing: 0 }));
  s.step(DT);
  return { s, man, S3: frames[0], S5: frames[1], S7: frames[2], all };
}
const F = field();
const speed = u => Math.hypot(u._vx || 0, u._vy || 0);

test('a frame is the body it was built as; a man is still drawn from his people', () => {
  const { s, man } = F;
  for (const u of [F.S3, F.S5, F.S7]) {
    const b = s.bodyOf(u);
    assert.ok(b.built && b.legs, 'S' + u.series + ' has no built body');
    assert.equal(b.mass, s.mechBody(u).mass, 'S' + u.series + ' weighs ' + b.mass + ' to the body readers and ' + s.mechBody(u).mass + ' to its parts');
    assert.equal(b.fat, 0);
  }
  assert.ok(s.bodyOf(F.S7).strength.index > s.bodyOf(F.S5).strength.index && s.bodyOf(F.S5).strength.index > s.bodyOf(F.S3).strength.index, 'strength by series');
  assert.ok(!s.bodyOf(man).built && s.bodyOf(man).mass > 50 && s.bodyOf(man).mass < 130, 'the rifleman is a man');
  assert.ok(s.locoLoad(F.S7) < s.locoLoad(man), 'a frame carries its gun and its rounds, not a man\'s armour, water and pack');
});

test('the sprint: S7 > S5 > rifleman > S3, the S7 held to the grip of the ground; the strong frames rise first', () => {
  const { s, all } = F;
  for (const u of all) { u.paceOrder = 'sprint'; u.pace = 'sprint'; const p = []; for (let k = 1; k <= 120; k++) p.push({ x: u.x + k, y: u.y }); u.path = p; }
  const top = all.map(() => 0), x0 = all.map(u => u.x); let a7 = 0, v7 = 0;
  for (let k = 0; k < Math.round(12 / DT); k++) {
    s.step(DT);
    all.forEach((u, i) => { const v = speed(u); if (v > top[i]) top[i] = v; });
    const v = speed(F.S7); if (k > 0 && k < 6) a7 = Math.max(a7, (v - v7) / DT); v7 = v;
  }
  const [m, s3, s5, s7] = top;
  assert.ok(s7 > s5 && s5 > m && m > s3, 'top speeds ' + top.map(v => v.toFixed(2)).join(' '));
  assert.ok(s7 > 1.8 * m, 'the S7 is not much faster than a man: ' + s7.toFixed(2) + ' against ' + m.toFixed(2));
  assert.ok(a7 <= .8 * 9.81 * 1.05, 'the S7 got going at ' + a7.toFixed(2) + ' m/s2, more than dry ground grips');
  assert.ok(all.every((u, i) => u.x - x0[i] > 30), 'everyone ran');
  /* up from prone, nothing else asked of them */
  for (const u of all) { u.path = []; u.paceOrder = 'walk'; u.pace = 'walk'; }
  for (let k = 0; k < 40; k++) s.step(DT);
  for (const u of all) u.posture = 'prone';
  s.step(DT);
  for (const u of all) { u.stanceOrder = 'stand'; s.wantPosture ? s.wantPosture(u, 'stand') : (u.posture = 'stand'); }
  const up = all.map(() => null);
  for (let k = 0; k < Math.round(6 / DT); k++) { s.step(DT); all.forEach((u, i) => { if (up[i] == null && (u._ph || 0) >= .999) up[i] = (k + 1) * DT; }); }
  assert.ok(up.every(t => t != null), 'somebody never got up: ' + up);
  assert.ok(up[3] < up[2] && up[2] < up[0], 'up from prone in ' + up.map(t => t.toFixed(2)).join(' ') + ' s (man, S3, S5, S7)');
});

test('one throw law: the grenades\' old speeds for the standard man; heavier slower; a frame\'s arm sends it further', () => {
  const { s, man } = F;
  /* (The throw 7.205) the law is the throwing body's now (throwing.ts): the standard man's grenade in the field manual's band
     (35 m: 18.5 to 21 m/s), a heavier one slower */
  assert.ok(S.throwSpeed(null, null, .4) > 18.5 && S.throwSpeed(null, null, .4) < 21, 'the standard man throws 0.4 kg at ' + S.throwSpeed(null, null, .4).toFixed(2));
  assert.ok(S.throwSpeed(null, null, .54) < S.throwSpeed(null, null, .4) && S.throwSpeed(null, null, .54) > 16.5, 'and 0.54 kg at ' + S.throwSpeed(null, null, .54).toFixed(2));
  assert.ok(S.throwSpeed(null, null, .95) < S.throwSpeed(null, null, .4) && S.throwSpeed(null, null, 25, true) < S.throwSpeed(null, null, .95), 'heavier goes slower');
  const p = u => S.throwSpeed(s, u, .95);
  assert.ok(p(F.S7) > p(F.S5) && p(F.S5) > p(man), 'a pistol: S7 ' + p(F.S7).toFixed(1) + ', S5 ' + p(F.S5).toFixed(1) + ', man ' + p(man).toFixed(1));
  const R = S.grenadeKinds ? S.grenadeKinds.FRAG.range : 30;
  assert.ok(Math.abs(s.throwReach({ id: -1 }, 'FRAG') - R) < 1e-9 || s.throwReach(null, 'FRAG') === R, 'a body with no body reaches the kind\'s range');
  assert.ok(s.throwReach(F.S7, 'FRAG') > 2 * R, 'an S7 reaches ' + s.throwReach(F.S7, 'FRAG').toFixed(1) + ' m');
  assert.ok(Math.abs(s.throwReach(man, 'FRAG') - R) < .35 * R, 'a rifleman reaches ' + s.throwReach(man, 'FRAG').toFixed(1) + ' m');
});

test('what a body lifts goes with its strength: an S7 lifts a full drum, a rifleman does not', () => {
  const { s, man } = F, H = CinderHandle.model;
  const drum = 18 + 200 * .84;
  assert.ok(H.lift * s.bodyOf(F.S7).strength.index > drum, 'the S7 cannot lift ' + drum.toFixed(0) + ' kg');
  assert.ok(H.lift * s.bodyOf(man).strength.index < drum, 'the rifleman lifts a full drum');
  assert.ok(H.lift * s.bodyOf(F.S3).strength.index < H.lift * s.bodyOf(F.S5).strength.index, 'the S5 lifts more than the S3');
});

console.log(n + ' passed');

/* Alarms 7.262: intruder alarms in shut buildings, fire alarm systems' synchronised sounders, an engineer's mine detector.
   Shape and direction.   node tests/test-alarms-7262.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, B = S.beepModel, M = B.math;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 2, mapSize: 480,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const tick = (s, sec) => { for (let i = 0; i < Math.round(sec / B.every); i++) { s.time += B.every; M.step(s); } };
const walkIn = (s, u, b) => { u.x = b.x; u.y = b.y + (b.d || 8) / 2 + 3; tick(s, .5); u.x = b.x; u.y = b.y; tick(s, .5); };

test('a man coming into a shut works at night: the keypad beeps through the entry time, then its sounder and its bell box for 15 minutes; heard, and news of men', () => {
  const s = battle({}); s.step(.25); tick(s, 6);
  const b = s.buildings.find(q => M.guarded(s, q)), u = s.units.find(v => v.alive);
  assert(b && M.closedNow(s), 'no shut building at night');
  walkIn(s, u, b); tick(s, 1);
  const kp = s.beeps.byKey.get('keypad:b' + b.id);
  assert(kp && kp.on && s.beepSegs(kp, s.time - 1, s.time).length >= 3, 'no entry tone');
  tick(s, B.intruder.entry - 1);
  const bb = s.beeps.byKey.get('bellbox:b' + b.id), inn = s.beeps.byKey.get('intruder:b' + b.id);
  console.log('  ' + b.kind + ': keypad, then after ' + B.intruder.entry + ' s the sounder and bell box for ' + (bb.until - bb.t0) + ' s; heard by ' + bb.heardBy);
  assert(!kp.on && inn.on && bb.on && bb.until - bb.t0 === B.intruder.last && bb.heardBy > 0, 'not the alarm');
});

test('by day the works is open; a man already inside when the battle began trips nothing; a door forced into one trips it at once', () => {
  const day = battle({ timeOfDay: 'day' }); day.step(.25);
  const clockDay = day.beepClock() / 3600;
  const b = day.buildings.find(q => M.guarded(day, q)), u = day.units.find(v => v.alive);
  tick(day, 6); if (!M.closedNow(day)) { walkIn(day, u, b); assert(!day.beeps.byKey.get('keypad:b' + b.id), 'an open works alarmed (' + clockDay.toFixed(1) + ' h)'); }
  const s = battle({}); s.step(.25);
  const b2 = s.buildings.find(q => M.guarded(s, q)), v = s.units.find(x => x.alive); v.x = b2.x; v.y = b2.y; tick(s, 8);
  assert(!s.beeps.byKey.get('keypad:b' + b2.id), 'a man inside from the start tripped it');
  const b3 = s.buildings.find(q => q !== b2 && M.guarded(s, q));
  s.strongholdNoise({ x: b3.x + (b3.w || 8) / 2, y: b3.y, kind: 'breach', L: 120, by: v.id });
  assert(s.beeps.byKey.get('bellbox:b' + b3.id).on && !s.beeps.byKey.get('keypad:b' + b3.id), 'a forced door did not set it off at once');
});

test('a fire in a works: its panel sounds every horn at once and keeps them in step; a house\'s own alarms drift', () => {
  const s = battle({}); const w = s.buildings.find(q => /factory|school|warehouse|office|station/.test(q.kind) && !q.ruined), h = s.buildings.find(q => q.kind === 'house' && !q.ruined);
  s.startFire(w.x, w.y, null, 'test'); s.startFire(h.x, h.y, null, 'test');
  for (let i = 0; i < 80; i++) s.step(.25);
  const dets = (b) => { const q = s.beeps.smokeB.get(b.id), o = []; for (let k = 0; k < q.n; k++) o.push(s.beeps.byKey.get('smoke:b' + b.id + ':' + k)); return o; };
  const W = dets(w), Hh = dets(h);
  console.log('  ' + w.kind + ': ' + W.length + ' ' + W[0].kind + 's at ' + W[0].f + ' Hz, +' + (W[0].t0 - s.beeps.smokeB.get(w.id).t0) + ' s; the house: ' + Hh.map(d => d.f.toFixed(0) + ' Hz x' + d.ts.toFixed(3)).join(', '));
  assert(W.length > 1 && W.every(d => d.kind === 'firehorn' && d.t0 === W[0].t0 && d.ts === 1 && d.f === W[0].f), 'the horns not in step');
  assert(Hh.every(d => d.kind === 'smoke') && new Set(Hh.map(d => d.ts)).size === Hh.length, 'the house\'s alarms in step');
});

test('an engineer sweeping over a mine hears his detector rise to its top note over it and fall away; nothing far from it, nothing for a rifleman', () => {
  const s = battle({ timeOfDay: 'day' }); s.step(.25);
  const u = s.units.find(v => v.alive && !v.vehicle), r = s.units.find(v => v.alive && !v.vehicle && v !== u);
  u.weapon = 'ENGINEER'; u.path = []; u.facing = 0; u.angle = 0;
  s.mines = s.mines || []; s.mines.push({ id: 't1', x: u.x + 1, y: u.y + .2, kind: 'AP', team: 1 - u.team, found: [false, false], field: null });
  r.x = u.x + 40; r.y = u.y + 40; r.weapon = 'RIFLE';
  s.indexMines(); tick(s, 4);
  const d = s.beeps.byKey.get('detector:u' + u.id), top = Math.max(...d.ev.map(g => Math.max(g[2], g[3]))), low = Math.min(...d.ev.map(g => Math.min(g[2], g[3])));
  console.log('  ' + d.ev.length + ' glides between ' + low + ' and ' + top + ' Hz as the head swings over it');
  assert(top === B.detectorRule.f[1] && low <= 500, 'no rise and fall');
  assert(!s.beeps.byKey.get('detector:u' + r.id), 'a rifleman heard a detector');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);

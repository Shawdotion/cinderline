/* Beeps 7.260: the sounders, each beeping for its own reason, made as the device makes it, heard by the battle's ears.
   Shape and direction.   node tests/test-beeps-7260.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, G = require(path.join(TREE, 'gunaudio.js')), B = S.beepModel, M = B.math;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 2, mapSize: 480,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const tick = (s, sec) => { for (let i = 0; i < Math.round(sec / B.every); i++) { s.time += B.every; M.step(s); } };

test('the ear: a tone is heard over the din in its own filter, so an alarm pitched high is heard where a low tone is not; a short beep needs more', () => {
  const s = battle({}), u = s.units[0];
  const t500 = s.toneThreshold(u, 500, .5), t3k = s.toneThreshold(u, 3200, .5), tShort = s.toneThreshold(u, 3200, .05);
  console.log('  ERB at 1 kHz ' + M.erb(1000).toFixed(0) + ' Hz; night: a 500 Hz tone needs ' + t500.toFixed(1) + ' dB, 3.2 kHz ' + t3k.toFixed(1) + ', a 50 ms beep of it ' + tShort.toFixed(1));
  assert(Math.abs(M.erb(1000) - 133) < 2, 'the filter at 1 kHz');
  assert(t3k < t500 - 5 && tShort > t3k + 5, 'pitch or length');
});

test('a fire in a house sets its smoke alarms off within seconds: the one by the fire first, the rest over the interconnect, each in the temporal-three at its own pitch and pace; heard by the men round it; none in 1944', () => {
  const s = battle({}), b = s.buildings.find(q => q.kind === 'house' && !q.ruined);
  s.startFire(b.x, b.y, null, 'test');
  let on = null; for (let i = 0; i < 160 && on == null; i++) { s.step(.25); const q = s.beeps && s.beeps.smokeB && s.beeps.smokeB.get(b.id); if (q && q.on) on = s.time; }
  const B0 = s.beeps.smokeB.get(b.id), det = []; for (let k = 0; k < B0.n; k++) det.push(s.beeps.byKey.get('smoke:b' + b.id + ':' + k));
  tick(s, 5);
  const q = det[0], ts = q.ts;
  const g = s.beepSegs(q, q.t0, q.t0 + 8 * ts).map(x => +((x[0] - q.t0) / ts).toFixed(2));
  console.log('  alarm ' + on + ' s after the fire; ' + det.length + ' detectors, at ' + det.map(d => (d.f).toFixed(0) + ' Hz +' + (d.t0 - q.t0).toFixed(1) + ' s, pace ' + d.ts.toFixed(3)).join('; ') + '; first heard by ' + q.heardBy + ' men');
  assert(on != null && on < 30 && on > 1, 'not within seconds');
  assert.deepEqual(g, [0, 1, 2, 4, 5, 6], 'not the temporal-three');
  assert(q.heardBy > 0, 'nobody heard it');
  if (det.length > 1) {
    assert(det.slice(1).every(d => d.t0 - q.t0 >= B.smoke.link[0] - 1e-9 && d.t0 - q.t0 <= B.smoke.link[1] + 1e-9), 'not over the interconnect');
    assert(new Set(det.map(d => Math.round(d.f))).size > 1 && new Set(det.map(d => d.ts.toFixed(4))).size > 1, 'all the alarms alike');
  }
  const old = battle({ era: '1944' }); S.settings.era = '1944'; const b2 = old.buildings.find(x => x.kind === 'house' && !x.ruined); old.startFire(b2.x, b2.y, null, 'test');
  for (let i = 0; i < 80; i++) old.step(.25);
  assert(!old.beeps || !old.beeps.list.some(x => x.kind === 'smoke'), 'a smoke alarm in 1944'); delete S.settings.era;
});

test('a lorry reversing sounds its alarm and the enemy who hears it places it, roughly; blacked out at night, but an airfield tug keeps it', () => {
  const day = battle({ timeOfDay: 'day' }); day.step(.25);
  const v = day.vehicles.find(q => q.vehicleClass === 'utility'); v.vehicleClass = 'lorry';   // a test bed: the Mule given the lorry's alarm
  for (let i = 0; i < 12; i++) { v.reversing = true; day.time += .25; M.step(day); }
  const q = day.beeps.byKey.get('backup:v' + v.id), foe = day.units.find(u => u.alive && u.team !== v.team && u.memory && u.memory.heard === 'vehicle');
  console.log('  by day: heard by ' + q.heardBy + (foe ? '; a foe ' + Math.hypot(foe.x - v.x, foe.y - v.y).toFixed(0) + ' m off puts it ' + Math.hypot(foe.memory.x - q.x, foe.memory.y - q.y).toFixed(0) + ' m from where it is' : ''));
  assert(q.on && q.heardBy > 0 && foe, 'not heard by the enemy');
  const night = battle({}); night.step(.25);
  const w = night.vehicles.find(x => x.vehicleClass === 'utility'); w.vehicleClass = 'lorry';
  for (let i = 0; i < 4; i++) { w.reversing = true; night.time += .25; M.step(night); }
  assert(!night.beeps.byKey.get('backup:v' + w.id), 'a blacked-out lorry beeped');
  w.vehicleClass = 'tug'; w.reversing = true; night.time += .25; M.step(night);
  assert(night.beeps.byKey.get('backup:v' + w.id).on, 'the tug did not');
});

test('the hour: only the watches left to chime give their two beeps, each by its own error; the trained have turned theirs off more often', () => {
  const s = battle({}); s.step(.25); s.beeps.clock0 += (3600 - s.beepClock() % 3600) - 50;
  const on = s.units.filter(u => M.watchOf(u).chime);
  tick(s, 100);
  const chimed = s.beeps.list.filter(q => q.kind === 'watch');
  console.log('  ' + on.length + ' of ' + s.units.length + ' watches chime; ' + B.stats.chimes + ' chimed in 100 s about the hour');
  assert(chimed.length > 0 && chimed.every(q => M.watchOf(s.units.find(u => u.id === q.host.id)).chime), 'a silent watch chimed');
  const share = (tr) => { let n = 0; for (let i = 0; i < 400; i++) n += M.watchOf({ name: 'man' + i, person: { training: tr } }).chime ? 1 : 0; return n / 400; };
  assert(share(.1) > share(.9) + .15, 'training makes no difference');
});

test('an aid post\'s monitor beeps with the casualty\'s heart, ten semitones lower at 88 % than at 98 %; its alarms by priority; a medic silences it', () => {
  const s = battle({}); s.step(.25);
  const u = s.units.find(x => x.team === 0 && x.alive), medic = s.units.find(x => x.team === 0 && x.alive && x !== u);
  s.objects.push({ id: 'post-t', fixture: 'aidpost', team: 0, x: u.x + 2, y: u.y, w: 3, d: 3, h: 2, hp: 100 });
  u.incapacitated = true; u.vitals.bleed = .01;
  tick(s, 4);
  const p = s.beeps.byKey.get('pulse:u' + u.id), beats = p.ev.filter(g => g[0] > s.time - 4).length, f98 = p.ev[p.ev.length - 1][2];
  u.injury = u.injury || {}; u.injury.chest = { open: true, sealed: false }; tick(s, 2);
  const f88 = p.ev[p.ev.length - 1][2], A = s.beeps.byKey.get('monitor:u' + u.id);
  console.log('  ' + beats + ' beats in 4 s at ' + u.bpm.toFixed(0) + ' a minute; ' + f98.toFixed(0) + ' Hz at 98 %, ' + f88.toFixed(0) + ' Hz at 88 %, alarm ' + A.pat);
  assert(Math.abs(beats - u.bpm / 15) <= 1.5, 'not his heartbeat');
  assert(Math.abs(f98 / f88 - Math.pow(2, 10 / 12)) < .01 && A.on && A.pat === 'iecMedium', 'the pitch or the alarm');
  u.bpm = 0; u.dead = true; u.alive = false; tick(s, 1);
  assert(A.on && A.pat === 'iecHigh', 'no high alarm');
  medic.weapon = 'MEDIC'; medic.x = u.x + 1; medic.y = u.y; tick(s, 8);
  assert(!A.on && A.muted > s.time + 100, 'not silenced');
});

test('the sound: each beep made by its own transducer (a horn rings at its 3.2 kHz with weak harmonics, up and down over its own time); an ELT sweeps down', () => {
  const sr = 48000, g = (y, f, i0, n) => { const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = i0; i < i0 + n; i++) { const v = y[i] + c * a - b; b = a; a = v; } return Math.sqrt(a * a + b * b - c * a * b); };
  const T = B.transducers.horn, y = G.renderBeep({ sampleRate: sr, tr: T, drive: 'self', dur: .5, fA: 3200, fB: 3200 }), i0 = 9600, n = 9600;
  const h1 = g(y, 3200, i0, n), h3 = g(y, 9600, i0, n), tau = T.Q / (Math.PI * T.f0);
  let k = 0, top = 0; for (let i = i0; i < i0 + n; i++) top = Math.max(top, Math.abs(y[i])); while (k < y.length && Math.abs(y[k]) < .9 * top) k++;
  console.log('  horn: 3rd harmonic ' + (20 * Math.log10(h3 / h1)).toFixed(1) + ' dB; 90 % of its swing ' + (k / sr * 1000).toFixed(1) + ' ms in (tau ' + (tau * 1000).toFixed(2) + ' ms)');
  assert(h3 / h1 < .15 && k / sr < 4 * tau && k / sr > tau / 2, 'not a horn');
  const e = G.renderBeep({ sampleRate: sr, tr: B.transducers.earpiece, drive: 'square', dur: 1 / 3, fA: 1600, fB: 400 });
  assert(g(e, 1500, 0, 2400) > g(e, 450, 0, 2400) && g(e, 450, 12800, 2400) > g(e, 1500, 12800, 2400), 'the sweep does not fall');
});

test('a light aeroplane\'s ELT stays armed in flight and goes off when it stops dead', () => {
  S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.airRaceSettings({}), { weather: 'CLEAR' });
  const s = new S(3), rec = s.planes[0];
  for (let i = 0; i < 120; i++) s.step(1 / 60);
  const q = s.beeps.elts.get(rec.id);
  assert(q && !q.on, 'off in flight');
  q.v = 30; rec.p.vx = 0; rec.p.vy = 0; M.eltStep(s, .1);
  assert(q.on, 'a crash did not set it off');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);

/* Sounders aboard, the drones: the speed controllers' start-up and their lost-model beacon, an FPV's flight controller
   buzzer, a camera quad's remote. Shape and direction.   node tests/test-sounders-drones.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
if (!CinderSim.Simulation.droneSoundersModel) require(path.join(TREE, 'sounders-drones.js'));
const S = CinderSim.Simulation, B = S.beepModel, M = B.math, DRN = S.droneSoundersModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 2, mapSize: 480,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 3 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const tick = (s, sec) => { for (let i = 0; i < Math.round(sec / B.every); i++) { s.time += B.every; M.step(s); } };
const crewOf = (s, kind) => s.droneCrews.find((c) => c.kind === kind && c.team === 0);

test('the battery goes in: the speed controllers play BLHeli_S\'s start-up, three rising tones, a long low (signal), a long high (armed), at the launch point before the take-off; none in 1944', () => {
  const s = battle({}); s.step(.25);
  const was = DRN.buzzer; DRN.buzzer = 1;   // a test bed: the crew's FPVs carry the flight controller's buzzer
  /* a test bed: the crew decide to go, and plug its battery in (drone-crews.ts sets c.powerAt so); it is away CREW.power s on */
  const c = crewOf(s, 'fpv'), CREW = S.droneCrewModel; c.powerAt = s.time; const away = c.powerAt + CREW.power.fpv, k = c.id + ':' + c.sorties + 'p';
  tick(s, 1.5);
  DRN.buzzer = was;
  const b = s.beeps.byKey.get('fcup:' + k), gy = b ? s.beepSegs(b, b.ev[0][0] - .01, b.ev[0][0] + 1) : [];
  assert(gy.length === 3 && gy.every((g) => Math.abs(g[1] - .2) < 1e-9), 'the flight controller gave no gyro beeps');
  const q = s.beeps.byKey.get('escup:' + k), t0 = q.ev[0][0] - .2 * q.ts;
  const g = q.ev.map((e) => [+(e[0] - t0).toFixed(3), +e[1].toFixed(3), +(e[2] / q.ev[0][2]).toFixed(3)]);
  console.log('  ' + g.map((e) => e[0] + ' s ' + e[1] + ' s x' + e[2]).join(' | ') + '; ' + q.ev[0][2].toFixed(0) + ' Hz, ' + Math.hypot(q.x - c.launch.x, q.y - c.launch.y).toFixed(2) + ' m from the launch point');
  assert.equal(g.length, 5, 'five tones');
  assert(g[0][2] < g[1][2] && g[1][2] < g[2][2] && Math.abs(g[2][2] - 1109 / 837) < .002 && Math.abs(g[4][2] - 1223 / 837) < .002, 'not rising to beep_f4');
  assert(g[3][2] === 1 && Math.abs(g[3][1] - 3 * g[0][1]) < .003 && g[4][1] > g[3][1], 'not the long low and the long high');
  assert(q.ev[4][0] + q.ev[4][1] < away + .01 && Math.hypot(q.x - c.launch.x, q.y - c.launch.y) < .01, 'not before the take-off, or not at the launch point');
  const old = battle({ era: '1944' }); S.settings.era = '1944'; old.step(.25);
  for (const o of old.droneCrews || []) o.powerAt = old.time;
  tick(old, 1.5);
  assert(!old.beeps || !old.beeps.list.some((x) => /^escup:/.test(x.key)), 'a drone beeped in 1944'); delete S.settings.era;
});

test('down in one piece, its four speed controllers beacon after BLHeli_S\'s ten minutes, each on its own clock, out of step, until the battery is spent; a warhead gone off leaves none', () => {
  const s = battle({}); s.step(.25);
  const d = s.launchDrone(0, 'fpv'), u = s.units.find((x) => x.alive && x.team === 1);
  d.x = u.x + 15; d.y = u.y; d.z = (s.heightAt ? s.heightAt(d.x, d.y) : 0) + .1; d.born = s.time - 200; d.state = 'DOWN';
  tick(s, .25);
  const bs = [0, 1, 2, 3].map((m) => s.beeps.byKey.get('bcn:' + d.id + ':' + m)), now = s.time;
  tick(s, 760);
  const beeps = bs.map((q) => s.beepSegs(q, now + 700, now + 760).map((g) => g[0]));
  const periods = beeps.map((b) => (b[b.length - 1] - b[0]) / (b.length - 1));
  console.log('  starts ' + bs.map((q) => (q.t0 - now).toFixed(1)).join(', ') + ' s on; periods ' + periods.map((p) => p.toFixed(3)).join(', ') + ' s; pitches ' + bs.map((q) => q.f.toFixed(0)).join(', ') + ' Hz; until ' + ((bs[0].until - now) / 3600).toFixed(1) + ' h; heard by ' + bs.map((q) => q.heardBy).join(', ') + ' (a foe 15 m off)');
  assert(bs.every((q) => q && q.t0 - now > 600 && q.t0 - now < 680), 'not after its beacon delay');
  assert(new Set(bs.map((q) => q.t0.toFixed(2))).size === 4 && new Set(periods.map((p) => p.toFixed(3))).size === 4, 'the four in step');
  assert(periods.every((p) => Math.abs(p - 2.82) < .1) && bs[0].until > now + 3600, 'not its pace, or the battery gone at once');
  assert(bs.some((q) => q.heardBy > 0), 'nobody 15 m off heard it at night');
  const e = s.launchDrone(0, 'fpv'); e.x = d.x + 40; e.y = d.y;
  s.droneDetonate(e, { x: e.x, y: e.y, z: d.z }, null); tick(s, .5);
  assert(!s.beeps.byKey.get('bcn:' + e.id + ':0'), 'a burst warhead beacons');
});

test('an FPV\'s flight controller buzzer: the battery low at 85 % of its charge (0.25 s every 0.75), the failsafe\'s SOS with its control link gone; under its own rotors it is masked', () => {
  const s = battle({}); s.step(.25);
  const was = DRN.buzzer; DRN.buzzer = 1;   // a test bed: every FPV given its buzzer
  const d = s.launchDrone(0, 'fpv'); d.born = s.time - .86 * 480;
  tick(s, .5);
  const q = s.beeps.byKey.get('fc:' + d.id), segs = s.beepSegs(q, s.time, s.time + 3);
  const gap = segs[1][0] - segs[0][0], thr = s.toneThreshold(s.units[0], q.f, .25);
  console.log('  ' + q.pat + ': ' + segs.length + ' beeps in 3 s, ' + segs[0][1].toFixed(2) + ' s each, every ' + gap.toFixed(2) + ' s; its tone ' + q.L1.toFixed(1) + ' dB at a metre under its rotors\' ' + q.mask.toFixed(1) + ' in its band');
  assert(q.pat === 'bfBatLow' && Math.abs(segs[0][1] - .25 * q.ts) < .01 && Math.abs(gap - .75 * q.ts) < .02, 'not the battery low');
  assert(q.mask - 4 + 6 > q.L1 && thr < q.L1, 'not masked by its own rotors (or not heard by a quiet night at all)');
  d.state = 'LOST'; d.radio = { down: 'ctl', cause: 'jammed' }; tick(s, .5);
  const sos = s.beepSegs(q, q.t0, q.t0 + 3.9 * q.ts - .01).map((g) => +(g[1] / q.ts).toFixed(2));
  assert(q.pat === 'bfSos' && sos.join(' ') === '0.1 0.1 0.1 0.4 0.4 0.4 0.1 0.1 0.1', 'not the SOS: ' + q.pat + ' ' + sos.join(' '));
  DRN.buzzer = was;
});

test('a camera quad\'s remote: in the pilot\'s hands it beeps through the return home and chimes as the link goes; a foe near enough places a man there', () => {
  const s = battle({}); s.step(.25);
  const c = crewOf(s, 'isr'), pilot = s.crewPilot(c), d = s.crewLaunch(c, pilot);
  const foe = s.units.find((x) => x.alive && x.team === 1 && !x.droneCrew);
  /* a test bed: the pilot out in the open (a crew's site is often under a roof, whose walls take most of it), the foe
     12 m off */
  for (let x = 60; x < s.map.w - 60 && (s.buildingAt(pilot.x, pilot.y) || s.buildingAt(pilot.x + 12, pilot.y) || s.indoors(pilot)); x += 7) { pilot.x = x; pilot.y = s.map.h / 2; }
  foe.x = pilot.x + 12; foe.y = pilot.y; foe.memory = null; foe.seen = [];
  d.state = 'RTB'; d.radio = null; tick(s, 3);
  const q = s.beeps.byKey.get('rc:' + c.id), rth = q.ev.filter((g) => g[0] > s.time - 3), pairs = rth.filter((g, i) => i % 2 === 0);
  console.log('  ' + rth.length + ' beeps in 3 s, pairs ' + (pairs[1][0] - pairs[0][0]).toFixed(2) + ' s apart; ' + Math.hypot(q.x - pilot.x, q.y - pilot.y).toFixed(2) + ' m from the pilot; the foe 12 m off puts it ' + (foe.memory ? Math.hypot(foe.memory.x - pilot.x, foe.memory.y - pilot.y).toFixed(1) + ' m from him (' + foe.memory.heard + ')' : 'nowhere'));
  assert(rth.length >= 4 && Math.abs(pairs[1][0] - pairs[0][0] - 1.5 * q.ts) < .02 && Math.hypot(q.x - pilot.x, q.y - pilot.y) < .5, 'not the return home\'s alert in his hands');
  assert(foe.memory && foe.memory.source === 'sound' && foe.memory.heard === 'beep' && Math.hypot(foe.memory.x - pilot.x, foe.memory.y - pilot.y) < 8, 'the foe did not place it');
  const n = q.ev.length; d.radio = { down: 'ctl', cause: 'jammed' }; tick(s, .5);
  const after = q.ev.slice(n);
  assert(after.length === 2 && after[0][2] > after[1][2], 'no falling chime as the link went');
});

test('the drones\' host: where it flies, height and all, and how fast (a LOST one sinking as drones.ts flies it)', () => {
  const s = battle({}); s.step(.25);
  const d = s.launchDrone(0, 'fpv'); d.z = 40; d.state = 'LOST'; d.heading = 0;
  const p = B.hosts.drones(s, d.id), K = S.droneModel.kinds.fpv;
  console.log('  at ' + p.x.toFixed(0) + ', ' + p.y.toFixed(0) + ', ' + p.z.toFixed(1) + ' m; going ' + p.vx.toFixed(1) + ' m/s on, ' + p.vz.toFixed(1) + ' m/s down');
  assert(p.z === 40 && Math.abs(p.vx - K.speed * .8) < 1e-9 && p.vz === -4, 'not the drone');
  d.state = 'GONE';
  assert.equal(B.hosts.drones(s, d.id), null, 'a gone drone still a host');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n     ') : e)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);

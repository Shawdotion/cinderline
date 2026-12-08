/* Sounders aboard, the road: every ground vehicle's horn by its driver's hand, the town's car alarms, the cab's chime, flasher
   and parking sensors, the low-air buzzer, the crash tender's siren. Shape and direction.
     node tests/test-sounders-road.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'portraits.js'));
require(path.join(TREE, 'sounders-road.js'));
const S = CinderSim.Simulation, G = require(path.join(TREE, 'gunaudio.js')), B = S.beepModel, M = B.math, RD = S.roadSoundersModel, X = S.traffic;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 480,
  armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 5); };
const tick = (s, sec) => { for (let i = 0; i < Math.round(sec / B.every); i++) { s.time += B.every; M.step(s); } };
const aw = M.aw, la2 = (D, f) => D.L1 - 20 * Math.log10(2) + aw(f);

test('a driver held by one of his own sounds his horn by his own temper: a tap first; not with the enemy known within 1 km, nor blacked out at night; each class at its own UN R28 level', () => {
  RD.trace = [];
  const s = battle({ armour: 'full', transport: 'full', environment: 'urban', squads: 2 }, 7); s.step(.25);
  const v = s.vehicles.find((q) => q.vehicleClass === 'utility' && q.team === 0), o = s.vehicles.find((q) => q.team === 0 && q !== v);
  v.blockedBy = o.id; v.waitSince = s.time; v.intent = 'Waiting for the ' + o.vehicleClass + ' to pass';
  const h0 = s.time; tick(s, 20);
  const mine = RD.trace.filter((r) => r[2] === v.id), temper = mine.length ? mine[0][7] : null, want = RD.latency.hull[0] + (RD.latency.hull[1] - RD.latency.hull[0]) * temper;
  console.log('  the Mule\'s driver (temper ' + temper + '): ' + mine.map((r) => '+' + (r[0] - h0).toFixed(1) + ' s ' + r[4] + ' ' + r[5] + ' s').join(', ') + '; his latency ' + want.toFixed(1) + ' s');
  assert(mine.length >= 1 && mine[0][4] === 'tap' && Math.abs(mine[0][0] - h0 - want) <= 2 * B.every + 1e-6, 'not his first tap on time');
  /* the enemy known within a kilometre: his side's picture holds one */
  const n0 = RD.trace.length, R = s.beeps.road; v.waitSince = s.time;
  R.know[0] = { t: s.time + 1e9, list: [{ x: v.x + 600, y: v.y }] }; tick(s, 15);
  assert.equal(RD.trace.length - n0, 0, 'a horn with the enemy known 600 m off');
  R.know[0] = { t: s.time + 1e9, list: [] }; s.timeOfDay = 'night'; v.waitSince = s.time; tick(s, 15);
  assert.equal(RD.trace.length - n0, 0, 'a horn blacked out at night'); s.timeOfDay = 'day';
  /* the levels: R28 6.2.7 asks 105 to 118 dB(A) at 2 m of a horn for cars, lorries and motorcycles over 7 kW (A-weighted
     where it is heard: its band, D.fHear) */
  const L = ['hornCar', 'hornVan', 'hornPatrol', 'hornLorry', 'airLorry', 'hornMil', 'hornTug', 'hornBike'].map((k) => { const D = B.devices[k]; return [k, la2(D, D.fHear || D.f * Math.sqrt(D.pair || 1))]; });
  console.log('  at 2 m, dB(A): ' + L.map(([k, l]) => k + ' ' + l.toFixed(0)).join(', '));
  assert(L.every(([, l]) => l >= 105 && l <= 118) && new Set(L.map(([, l]) => Math.round(l))).size >= 5, 'outside R28, or all alike');
});

test('on the motorway a civilian leans on his horn at a man in his lane within his reaction; a crashed car\'s hazards flash within UN R48\'s 60 to 120 a minute, its lamps drawn lit with the relay\'s tick', () => {
  RD.trace = [];
  const s = battle({ mapSize: 2000, groundPlace: 'motorway', traffic: 'moderate', season: 6 }, 2);
  for (let i = 0; i < 40; i++) s.step(.25);
  const T = s._traffic, u = s.units.find((q) => q.alive && !q.mounted && !q.civilian);
  const L = T.lanes.find((l) => l.dir === -1 && l.lane === 1), q = L.sIn + (L.sOut - L.sIn) * .6, p = X.at(L.st, q, X.laneOff(s.motorway, -1, 1));
  const crash = T.cars.filter((c) => !c.crashed && c.dir === 1 && c.vNow > 10)[0];
  crash.crashed = s.time; crash.v.crashed = true;
  const seen = new Map(), lit = [];
  for (let i = 0; i < 80; i++) {
    if (u.alive) { u.x = p.x; u.y = p.y; u.path = []; u.manual = true; }
    s.step(.25);
    for (const c of T.cars) if (!seen.has(c.v.id) && (c.mk && c.mk.get(u.id)) >= .9) seen.set(c.v.id, s.time);
    const fl = s.beeps.byKey.get('flash:' + crash.v.id);
    if (fl && fl.on) for (const g of fl.ev) if (g[0] > s.time - .25 && g[0] <= s.time) lit.push([g[4] === 'open', RD.lit(Object.assign(Object.create(s), { time: g[0] + .01 }), crash.v)]);
  }
  const man = RD.trace.filter((r) => r[3] === 'man'), first = man.length ? man[0] : null, saw = first ? seen.get(first[2]) : null;
  const fl = s.beeps.byKey.get('flash:' + crash.v.id), perMin = RD.cab.flashPerMin / fl.ts;
  console.log('  ' + seen.size + ' drivers made the man out; ' + man.length + ' leant on the horn' + (first ? ', the first ' + (first[0] - saw).toFixed(2) + ' s after he made him out (' + first[4] + ' ' + first[5] + ' s)' : '') + '; the hazards at ' + perMin.toFixed(1) + ' a minute, ' + lit.length + ' clicks checked against the lamps');
  assert(first && first[4] === 'lean' && first[0] - saw > .3 && first[0] - saw < 2.5, 'no lean on the horn within his reaction');
  assert(perMin >= 60 && perMin <= 120 && lit.length > 10 && lit.every(([tock, on]) => on === !tock), 'the flasher or the lamps out of step');
});

test('a town\'s armed car struck by a round sounds for its own 25 to 30 s, its horn pulsed at 2 +/- 1 Hz on as long as off, ten times at most; a burst sets off the armed near it and not the rest; a man going over one tells of his side', () => {
  S.settings = S.firstNightSettings('standard', 0, { grown: true });
  const s = new S(1); s.step(.25);
  const cars = RD.math.carsOf(s, RD.math.roadOf(s)), armed = cars.filter((c) => c.armed);
  const ch = armed.find((c) => !c.siren);
  ch.body.hp -= .8; tick(s, 3);
  const sh = s.beeps.byKey.get(ch.key), ev = sh.ev.filter((g) => g[0] >= ch.t0), per = (ev[ev.length - 1][0] - ev[0][0]) / (ev.length - 1);
  console.log('  ' + cars.length + ' parked cars, ' + armed.length + ' armed (' + armed.filter((c) => c.siren).length + ' with a siren); struck: a cycle of ' + (ch.until - ch.t0).toFixed(1) + ' s, pulses ' + (1 / per).toFixed(2) + ' Hz, on ' + (ev[0][1] / per * 100).toFixed(0) + ' %');
  assert(ch.until - ch.t0 >= 25 && ch.until - ch.t0 <= 30 && Math.abs(1 / per - 2) <= 1 && Math.abs(ev[0][1] / per - .5) <= .05, 'not R116\'s cycle');
  for (let i = 0; i < 12; i++) { ch.body.hp -= .5; tick(s, 31); }
  assert.equal(ch.count, 10, 'more than ten');
  /* a burst: those armed within its 1 kPa wave sound, the unarmed never */
  const far = cars.filter((c) => c.until < s.time && Math.hypot(c.x - ch.x, c.y - ch.y) > 200), c0 = far[0];
  const W = S.blastThrowModel.charge.coefficient, r1 = RD.math.zFor(RD.alarm.full) * Math.cbrt(W);
  const near = cars.filter((c) => Math.hypot(c.x - c0.x, c.y - c0.y) < r1 * .9);
  s.blast({ x: c0.x, y: c0.y, z: .3, blastScale: 1 }); tick(s, .5);
  const on = near.filter((c) => c.until > s.time);
  console.log('  a burst\'s 1 kPa wave reaches ' + r1.toFixed(0) + ' m: ' + on.length + ' of the ' + near.filter((c) => c.armed).length + ' armed in it sound, ' + near.filter((c) => !c.armed && c.until > s.time).length + ' of the unarmed');
  /* (What sets it off 7.318) every shock sensor in the 1 kPa wave; a factory alarm only where the wave on its glass passes RD.alarm.cabin */
  const r2 = RD.math.zFor(RD.alarm.cabin) * Math.cbrt(W), dOf = (c) => Math.hypot(c.x - c0.x, c.y - c0.y);
  assert(on.length > 0 && on.every((c) => c.armed && (c.siren || dOf(c) <= r2 * 1.01)) && near.filter((c) => c.armed && c.siren && c.count < 10).every((c) => c.until > s.time), 'the burst');
  const c3 = cars.find((c) => c.armed && c.siren && c.count === 0 && Math.hypot(c.x - c0.x, c.y - c0.y) > 2 * r1), m = s.units.find((q) => q.alive && q.team != null);
  m._tv = { go: true, slot: c3.body.id * 64 + 2 }; s._tvS = s._tvS || { crossers: new Set() }; s._tvS.crossers.add(m.id);
  tick(s, .5); s._tvS.crossers.delete(m.id); m._tv = null;
  assert(c3.until > s.time && s.beeps.byKey.get(c3.key).team === m.team, 'a man over it told nothing');
});

test('the cab: the door chime with a door off its latch and the engine running, over after 8 s at a stand; the parking sensors quicken as a patrol car backs onto a lorry, to a steady tone', () => {
  const s = battle({}); s.step(.25);
  const car = s.makeVehicle(0, 'patrolcar', { x: 200, y: 200, angle: 0 }, 'pc-t');
  s.makeVehicle(0, 'lorry', { x: 200 - 2.525 - 3 - 3.6, y: 200, angle: 0 }, 'lorry-t');
  s.takeWheel(car); s.step(.25);
  const d = s.doorsOf(car)[0]; d.latch = 'free'; d.th = .5; d.asleep = false;
  let on = 0; for (let i = 0; i < 48; i++) { s.step(.25); d.latch = 'free'; const c = s.beeps.byKey.get('chime:' + car.id); if (c && c.on) on += .25; }
  console.log('  the chime rang ' + on.toFixed(2) + ' s of 12 at a stand');
  assert(on >= RD.cab.atStand - .5 && on <= RD.cab.atStand + .5, 'the chime');
  d.latch = 'shut'; d.th = 0;
  const zones = [];
  for (let i = 0; i < 40; i++) { car.hand.throttle = -.6; s.step(.25); const p = s.beeps.byKey.get('park:' + car.id); const z = p && p.on ? p.mode : '-'; if (zones[zones.length - 1] !== z) zones.push(z); }
  console.log('  backing onto the lorry: ' + zones.join(' > '));
  assert(zones.includes('stop') && zones.indexOf('stop') > zones.findIndex((z) => z !== '-'), 'no steady tone at the last');
});

test('an air-braked lorry: its applications draw its reservoirs, under 60 psi with the ignition on its buzzer sounds, its compressor builds the air back over 65 and the buzzer stops; the crash tender\'s siren runs to an aircraft stopped on the runway, not to a practice', () => {
  const s = battle({}); s.step(.25);
  const bw = s.makeVehicle(0, 'bowser', { x: 150, y: 240, angle: 0 }, 'bowser-t');
  s.takeWheel(bw); s.step(.25);
  const R = s.beeps.road, q = R.air.get('vehicles:' + bw.id); q.p = 118; q.gov = false; const p0 = q.p, apps = [];
  let was = bw._ch.bp;
  for (let i = 0; i < 96; i++) { bw.hand.throttle = i % 24 < 16 ? 1 : -1; bw.hand.steer = .3; s.step(.25); if (bw._ch.bp > was + .2) apps.push(bw._ch.bp); was = bw._ch.bp; }
  console.log('  ' + p0.toFixed(0) + ' psi to ' + q.p.toFixed(1) + ' over ' + apps.length + ' applications (each to ' + apps.map((x) => x.toFixed(2)).join(', ') + ' of the line), the governor holding the compressor off over 100');
  assert(apps.length >= 2 && q.p < p0 - 2 && q.p > p0 * Math.pow(1 - RD.air.full, apps.length) - 2, 'braking took no air, or more than its chambers hold');
  q.p = 55; tick(s, .5);
  const bz = s.beeps.byKey.get('lowair:vehicles:' + bw.id);
  assert(bz && bz.on, 'no buzzer under 60 psi');
  let t = 0; while (bz.on && t < 300) { bw.hand.throttle = 0; s.step(.25); t += .25; }
  console.log('  the buzzer stopped after ' + t.toFixed(1) + ' s at ' + q.p.toFixed(1) + ' psi, idling');
  assert(!bz.on && q.p > RD.air.clear && t > 10, 'the compressor');
  /* the tender: a marked test bed of the airbase's crash record (airbase.js AIR.crash), no player sees it */
  const c = CinderCampaign.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = CinderCampaign.placeSettings(c, 'base', { hour: 13.6 });
  const a = new S(4949), AIR = a.airbase, Tn = AIR.tenders[0];
  a.step(.25);
  AIR.crash = { p: { base: { phase: 'stuck' } }, kind: 'hydraulics', state: 'toher', tender: Tn, men: [] }; Tn.v.path = [{ x: Tn.v.x + 200, y: Tn.v.y }];
  tick(a, 1);
  const sr = a.beeps.byKey.get('tsiren:' + Tn.v.id);
  console.log('  the tender\'s siren: ' + (sr && sr.on) + ' (' + (sr && sr.mode) + ', heard by ' + (sr && sr.heardBy) + ' men)');
  assert(sr && sr.on && sr.heardBy > 0, 'no siren to her');
  AIR.crash.kind = 'practice'; tick(a, .25);
  assert(!sr.on, 'a siren to a practice');
});

test('the sound: a horn rings in UN R28\'s band from 1.8 to 3.55 kHz over every line above it; the six-tone siren\'s machine gun is a gated note, its whoop and phaser shapes of their own', () => {
  const sr = 48000, N = 16384;
  const band = (y) => { const re = new Float64Array(N), im = new Float64Array(N), i0 = Math.round(.15 * sr); for (let i = 0; i < N; i++) re[i] = (y[i0 + i] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / N));
    for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
    for (let len = 2; len <= N; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < N; i += len) { let cr = 1, ci = 0; for (let j = 0; j < len / 2; j++) { const p = i + j, q = p + len / 2, vr = re[q] * cr - im[q] * ci, vi = re[q] * ci + im[q] * cr; re[q] = re[p] - vr; im[q] = im[p] - vi; re[p] += vr; im[p] += vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
    let inB = 0, top = 0; for (let k = 1; k < N / 2; k++) { const f = k * sr / N, m = re[k] * re[k] + im[k] * im[k]; if (f >= 1800 && f <= 3550) inB += m; else if (f > 3550) top = Math.max(top, m); } return 10 * Math.log10(inB / top); };
  const T = B.transducers, out = ['carHorns', 'horn24', 'hornSmall'].map((k) => [k, band(G.renderSounder({ sampleRate: sr, tr: T[k], dur: .6, fA: k === 'hornSmall' ? 470 : 400, seed: 3 }))]);
  console.log('  the band over the strongest line above 3.55 kHz: ' + out.map(([k, d]) => k + ' ' + d.toFixed(1) + ' dB').join(', '));
  assert(out.every(([, d]) => d > 3), 'a horn outside R28\'s band rule');
  const D = B.devices.alarmSiren;
  assert(D.held && Object.keys(D.modes).length === 6 && D.modes.mgun.gate > 0 && G.sirenLoop({ sampleRate: sr, mode: 'mgun', fLo: 1900, fHi: 2600, cpm: 660 }).length > 0, 'the six tones');
  /* the whoop climbs and the phaser falls: neither is the wail they had fallen back to */
  const o = { fLo: 1000, fHi: 3000, cpm: 100 }, at = (m, u) => G.sirenPitch(m, u * .6, o);
  assert(at('whoop', .5) > at('whoop', .1) && at('phaser', .5) < at('phaser', .1) && Math.abs(at('whoop', .3) - at('wail', .3)) > 50, 'the whoop and the phaser');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n     ') : e)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);

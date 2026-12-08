/* What sets it off 7.318: what each alarm feels, what ends it, and the lamps that go with it. Shape and direction.
   - a factory car alarm has no shock sensor: a man over the bonnet and a round in the engine bay leave it silent, a round
     through the body sounds it; an aftermarket one feels them all
   - a sounding car's four indicators are lit with its horn's pulses, half the time
   - its block shot to under half: no 12 V, a factory alarm dead; a siren with its own battery sounds for the cut, dark
   - a car on fire: an armed alarm at once; later the horn shorts and sounds by itself on an unarmed car, then nothing;
     the body stands, burnt out
   - a shut works' alarm is set off by a burst that breaks its glass (nobody's news), sounds three times in all, and its
     strobe goes on flashing after; a man under the sounder inside breaks it and the bell box goes on
   - a fire alarm system holds its alarm after the smoke has gone, its beacons in step; a house's detectors clear; with
     the mains off the system is flat after 30 minutes
   node tests/test-setoff-7318.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, B = S.beepModel, M = B.math, RD = S.roadSoundersModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 2, mapSize: 480,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const tick = (s, sec, each) => { for (let i = 0; i < Math.round(sec / B.every); i++) { s.time += B.every; if (each) each(); M.step(s); } };
const over = (s, c, m) => { m._tv = { go: true, slot: c.body.id * 64 + 2 }; s._tvS = s._tvS || { crossers: new Set() }; s._tvS.crossers.add(m.id); tick(s, .5); s._tvS.crossers.delete(m.id); m._tv = null; };
const lampsOf = (s, c) => s.alarmLamps().filter((l) => l.kind === 'indicator' && Math.hypot(l.x - c.x, l.y - c.y) < 3.5);

test('the cars: what each kind of alarm feels, its lamps with its horn, its 12 V gone, and a car on fire', () => {
  S.settings = S.firstNightSettings('standard', 0, { grown: true });
  const s = new S(1); s.step(.25);
  const cars = RD.math.carsOf(s, RD.math.roadOf(s)), m = s.units.find((q) => q.alive && q.team != null);
  const fresh = (f) => cars.find((c) => c.count === 0 && !c.used && c.eng && f(c) && (c.used = true));
  /* a man over the bonnet */
  const f1 = fresh((c) => c.armed && !c.siren), a1 = fresh((c) => c.armed && c.siren);
  over(s, f1, m); over(s, a1, m);
  assert(!(f1.until > s.time) && a1.until > s.time, 'a man over the bonnet: the factory alarm should be silent, the shock sensor not');
  /* a round in the engine bay, then one through the body; the lamps with the horn */
  f1.eng.hp -= 5; tick(s, .5);
  assert(!(f1.until > s.time), 'a round in the engine bay sounded a factory alarm');
  f1.body.hp -= .8; tick(s, 1);
  assert(f1.until > s.time && f1.last === 'body', 'a round through the body did not');
  let lit = 0, n = 0, wrong = 0; const h = s.beeps.byKey.get(f1.key);
  for (let i = 0; i < 400; i++) {
    s.time += .01; const L = lampsOf(s, f1), on = h.ev.some((g) => g[0] <= s.time && s.time < g[0] + g[1]);
    if (s.time < f1.upTo - .3) { n++; if (L.length) lit++; if ((L.length === 4) !== on) wrong++; }
  }
  console.log('  a factory alarm: silent for a man over it and a round in the engine bay, sounding for a round through the body; its 4 indicators lit ' + (100 * lit / n).toFixed(0) + ' % of the time, out of step with the horn in ' + wrong + ' of ' + n + ' samples');
  assert(n > 20 && Math.abs(lit / n - .5) < .15 && wrong <= 2, 'the lamps not with the horn');
  /* the block shot to under half */
  const f2 = fresh((c) => c.armed && !c.siren), b2 = fresh((c) => c.armed && c.siren && c.backup), n2 = fresh((c) => c.armed && c.siren && !c.backup);
  for (const c of [f2, b2, n2]) c.eng.hp = c.eng0 * .4;
  tick(s, 1);
  for (const c of [f2, n2]) { c.body.hp -= .8; } tick(s, 1);
  console.log('  the block under half: factory ' + (f2.dead ? 'dead' : 'alive') + ', a siren on the car\'s supply ' + (n2.dead ? 'dead' : 'alive') + ', one with its own battery ' + (b2.until > s.time ? 'sounding for the cut' : 'silent') + ' with ' + lampsOf(s, b2).length + ' lamps');
  assert(f2.dead && n2.dead && !(f2.until > s.time) && b2.until > s.time && b2.last === 'cut', 'the supply cut');
  let dark = true; for (let i = 0; i < 100; i++) { s.time += .01; if (lampsOf(s, b2).length) dark = false; }
  assert(dark, 'a car with no 12 V lit its lamps');
  /* a car on fire: an armed one and an unarmed one */
  const fa = fresh((c) => c.armed && !c.siren), fu = fresh((c) => !c.armed), hp0 = fu.body.hp;
  assert(s.startFire(fa.x, fa.y, fa.body, 'test') && s.startFire(fu.x, fu.y, fu.body, 'test'), 'a car would not light');
  const burn = (sec) => tick(s, sec, () => s.updateFires(B.every));
  burn(2);
  assert(fa.until > s.time && fa.last === 'fire', 'the fire did not set the armed alarm off');
  burn(fu.shortAfter + 3);
  const sh = s.beeps.byKey.get(fu.key + ':short');
  const sounding = sh && sh.ev.some((g) => g[0] + g[1] > s.time - 2);
  burn(fu.shortLast + 5); const n0 = fu.shortN; burn(20);
  console.log('  an unarmed car on fire: its horn shorts ' + fu.shortAfter.toFixed(0) + ' s in and sounds in ' + n0 + ' fits over ' + fu.shortLast.toFixed(0) + ' s, then nothing; burnt ' + !!fu.body.burnt + ', its body ' + fu.body.hp + ' of ' + hp0 + ' hp');
  assert(sounding && n0 > 3 && fu.shortN === n0 && !sh.ev.some((g) => g[0] + g[1] > s.time - 10) && fu.cut, 'the horn\'s short');
  assert(fu.body.burnt && fu.body.hp === hp0 && fa.dead, 'the burnt shell');
});

test('a shut works: a burst that breaks its glass sets it off, three times in all, its strobe flashing on; a man under the sounder inside breaks it', () => {
  const s = battle({}); s.step(.25); tick(s, 6);
  const b = s.buildings.find((q) => M.guarded(s, q) && M.setNow(s, q)), I = B.intruder;
  assert(b, 'no set building');
  const w = { x: b.x + (b.w || 8) / 2 + 4, y: b.y };
  const trip = () => s.blast({ x: w.x, y: w.y, z: .3, blastScale: 1 });
  trip(); tick(s, .5);
  const bb = s.beeps.byKey.get('bellbox:b' + b.id), inn = s.beeps.byKey.get('intruder:b' + b.id), a = s.beeps.alarms.get(b.id);
  assert(bb && bb.on && bb.team == null && !s.beeps.byKey.get('keypad:b' + b.id), 'the burst did not set it off at once, as nobody\'s news');
  /* a man under the sounder inside */
  const u = s.units.find((v) => v.alive && !v.vehicle); u.x = inn.x + 1; u.y = inn.y;
  tick(s, I.react + 1);
  assert(inn.dead && !inn.on && bb.on && a.brokenBy === u.id, 'the man did not break the sounder inside, or the bell box stopped');
  u.x = b.x + 200; u.y = b.y + 200;
  const strobeShare = () => { let k = 0; for (let i = 0; i < 200; i++) { s.time += .01; if (s.alarmLamps().some((l) => l.kind === 'strobe' && Math.hypot(l.x - bb.x, l.y - bb.y) < 1)) k++; } return k / 200; };
  const lit1 = strobeShare();
  tick(s, I.last); assert(!bb.on && a.stage === 'set', 'not set again after its 15 minutes');
  /* its glass is broken already: the next things its detectors see are doors forced */
  const force = () => s.strongholdNoise({ x: b.x + (b.w || 8) / 2, y: b.y, kind: 'breach', L: 120, by: u.id });
  trip(); tick(s, .5); const again = bb.on;
  force(); tick(s, .5); assert(bb.on && a.trips === 2 && bb.team === u.team, 'the second time');
  tick(s, I.last + 1); force(); tick(s, .5); assert(bb.on && a.trips === 3, 'the third time');
  tick(s, I.last + 1); force(); tick(s, .5);
  const lit2 = strobeShare();
  console.log('  ' + b.kind + ': set off by a burst, then by doors forced, ' + a.trips + ' times in all, then left out; a second burst on glass already broken ' + (again ? 'set it off' : 'set nothing off') + '; the sounder inside broken by a man after ' + I.react + ' s; the strobe lit ' + (lit1 * 100).toFixed(0) + ' % of the time sounding and ' + (lit2 * 100).toFixed(0) + ' % after');
  assert(!bb.on && a.stage === 'done' && a.trips === I.trips, 'a fourth time');
  assert(Math.abs(lit1 - I.strobe[1]) < .04 && Math.abs(lit2 - I.strobe[1]) < .04, 'the strobe');
  /* the town's own record of the keyholder */
  const c = s.buildings.find((q) => q !== b && M.guarded(s, q));
  if (c) { c.alarmed = 0; s.blast({ x: c.x + (c.w || 8) / 2 + 4, y: c.y, z: .3, blastScale: 1 }); tick(s, .5); assert(!s.beeps.byKey.get('bellbox:b' + c.id), 'an alarm its keyholder never set went off'); }
});

test('a fire alarm system holds its alarm when the smoke has gone, its beacons in step; a house\'s detectors clear; flat 30 minutes after the mains', () => {
  const s = battle({}); const w = s.buildings.find((q) => /factory|school|warehouse|office|station/.test(q.kind) && !q.ruined), h = s.buildings.find((q) => q.kind === 'house' && !q.ruined);
  s.startFire(w.x, w.y, null, 'test'); s.startFire(h.x, h.y, null, 'test');
  for (let i = 0; i < 80; i++) s.step(.25);
  const dets = (b) => { const q = s.beeps.smokeB.get(b.id), o = []; for (let k = 0; k < q.n; k++) o.push(s.beeps.byKey.get('smoke:b' + b.id + ':' + k)); return o; };
  const W = dets(w), H = dets(h);
  assert(W.every((d) => d.on) && H.some((d) => d.on), 'no alarm to begin with');
  s.fires = []; tick(s, 600);
  const beacons = () => s.alarmLamps().filter((l) => l.kind === 'beacon').length;
  let all = 0, none = 0, part = 0; for (let i = 0; i < 300; i++) { s.time += .01; const k = beacons(); if (k === W.length) all++; else if (!k) none++; else part++; }
  console.log('  ten minutes after the fire: the works\' ' + W.filter((d) => d.on).length + ' of ' + W.length + ' horns still sounding, the house\'s ' + H.filter((d) => d.on).length + ' of ' + H.length + ' detectors; the beacons all lit in ' + all + ' samples, none in ' + none + ', some in ' + part);
  assert(W.every((d) => d.on) && H.every((d) => !d.on), 'the system did not latch, or the house did not clear');
  assert(all > 10 && none > 150 && part === 0, 'the beacons not in step');
  if (s.power && w.service != null && s.power.nodes[w.service]) {
    s.power.nodes[w.service].live = false;
    tick(s, B.smoke.battery - 60); assert(W.every((d) => d.on), 'flat before its 30 minutes');
    tick(s, 90); assert(W.every((d) => !d.on && d.dead), 'still sounding with its battery spent');
    console.log('  the mains off: flat after ' + B.smoke.battery / 60 + ' minutes');
  } else console.log('  (no network on this map: the battery not tried)');
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { fails++; console.log('FAIL ' + n + '\n     ' + (e && e.stack || e)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' passed');
process.exit(fails ? 1 : 0);

/* The hall 7.192 (first pieces): the stroke, the current through a man, his beat, and the care.
   Shape and direction, not numbers.
   - the arm is the battle's: a man issued it fires through the battle's own shoot, and the burst's pulses are recorded
   - where a stroke goes: the man the line meets; a man the line passes within the striking distance; not a man a metre off
   - the harness: head to collar with dry soles (nothing at the heart); soaked soles with the collar unbroken put the heart
     in the path; a man lying down shares the stroke with the floor
   - his head: a seizure when the summed charge passes his own threshold, nothing at half of it
   - his heart: fibrillation only when a pulse lands in his own vulnerable window; a carer with a defibrillator shocks,
     one without gives CPR; a shock in time restores the beat
   - the light his eyes count rises by a stroke and falls with distance; the radio hears it as a crash on HF
   node tests/test-hall-7190.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 240,
  armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, biome: 'summer' };
function scene(seed, d) {
  S.settings = Object.assign({}, base); const sim = new S(seed || 11);
  const men = sim.units.filter(u => !u.vehicle && u.alive && !u.civilian), a = men.find(u => u.team === 0), b = men.find(u => u.team === 1);
  const cx = sim.map.w / 2, cy = sim.map.h / 2;
  for (const u of sim.units) if (u !== a && u !== b && !u.vehicle) { u.editorRemoved = true; u.x = -500; u.y = -500; }
  a.x = cx - d / 2; a.y = cy; b.x = cx + d / 2; b.y = cy; a.angle = 0; b.angle = Math.PI;
  b.roe = 'hold'; b.rounds = 0; b.grenades = 0; b.magazines = []; b.spareMagazines = [];
  a.strokeArm = 'hallcarbine'; sim.equipWeapon(a, 'hallcarbine'); if (sim.initAmmunition) sim.initAmmunition(a);
  return { sim, a, b };
}
/* the shooter's weapon held up and his sights settled; the battle's own shoot then lays and fires */
function burst(sim, a, b) {
  const bx = b.x, by = b.y; let fired = false;
  for (let i = 0; i < 300; i++) {
    b.x = bx; b.y = by; b.path = []; b.cooldown = 1e9;
    if (!fired) { a.raise = 1; a.path = []; a.aimTarget = b.id; a.aimReady = 0; a.cooldown = 0; sim.shoot(a, b); }
    sim.step(.05); if (a.strokeBurst) fired = true; if (fired && !a.strokeBurst) break;
  }
  return (sim.strokes || []).filter(r => r.owner === a.id);
}

test('The arm is the battle\'s: issued, it fires a burst through the battle\'s own shoot', () => {
  const { sim, a, b } = scene(11, 15);
  assert.equal(a.weaponId, 'hallcarbine', 'the man was not given the arm by the battle\'s own equip');
  const L = burst(sim, a, b);
  console.log('  ' + L.length + ' pulses; on the mark ' + L.filter(r => r.u === b.id).length + ', at ' + (L[0].V / 1e3).toFixed(1) + ' kV, ' + L[0].I.toFixed(1) + ' A peak');
  assert(L.length >= 20 && L.some(r => r.u === b.id), 'no burst reached the mark');
  assert(L.every(r => r.q >= 0 && r.E > 0 && r.L > 0), 'a pulse without its charge, energy or channel');
});

test('Where a stroke goes: the man it meets, a man it passes close by, not a man a metre off', () => {
  const { sim, a, b } = scene(11, 15), o = { x: a.x + .5, y: a.y, z: 1.3 };
  const ahead = sim.strokeLay(o, { x: 1, y: 0, z: 0 }, 60, a);
  assert.equal(ahead.kind, 'man'); assert.equal(ahead.u, b); assert(ahead.direct, 'the line through him did not meet him');
  const yaw = Math.atan2(.38, 14), close = sim.strokeLay(o, { x: Math.cos(yaw), y: Math.sin(yaw), z: 0 }, 60, a);
  const wide = Math.atan2(1.2, 14), far = sim.strokeLay(o, { x: Math.cos(wide), y: Math.sin(wide), z: 0 }, 60, a);
  console.log('  laid at him: ' + ahead.kind + '; 38 cm off his middle: ' + close.kind + (close.u ? ' (jumped ' + (close.gap * 100).toFixed(0) + ' cm)' : '') + '; 1.2 m off: ' + far.kind);
  assert(close.u === b, 'a line passing within the striking distance did not take him');
  assert(far.u !== b, 'a line a metre off still took him');
});

test('The harness: head to collar when dry; heart in the path when soaked and the collar unbroken; lying, the floor shares it', () => {
  const { sim, b } = scene(11, 15);
  b.hallKit = { on: true, floor: 'hall' }; b.posture = 'stand'; b.path = [];
  const hit = { region: 'chest', V: 30e3, Rch: 1000 };
  b.sweat = 0; const dry = sim.strokeLoad(b, hit, 0);
  b.sweat = 1; const wet = sim.strokeLoad(b, { region: 'chest', V: 1e3, Rch: 1000 }, 0);
  b.sweat = 0; b.posture = 'prone'; const lying = sim.strokeLoad(b, hit, 0); b.posture = 'stand';
  console.log('  dry: ' + dry.path + ', heart ' + (dry.heart * 100).toFixed(3) + '%; soaked on 1 kV: ' + wet.path + ', heart ' + (wet.heart * 100).toFixed(0) + '%; lying: head ' + (lying.head * 100).toFixed(0) + '%');
  assert(dry.head === 1 && dry.heart < 1e-3, 'a dry harness put current through his heart');
  assert(wet.heart > dry.heart * 100, 'soaked soles with the collar unbroken did not put his heart in the path');
  assert(lying.head < 1, 'lying on the floor, the suit did not share the stroke with it');
});

test('His head: a seizure past his own threshold, nothing at half of it', () => {
  const { sim, b } = scene(12, 15), k = sim.currentThresholds(b);
  const load = { head: 1, heart: 0, muscle: 0, F: 1, path: 'test' }, pulse = q => ({ t: sim.time, q, I: 20, V: 30e3, owner: 0 });
  sim.strokeDose(b, load, pulse(k.seize * .5));
  assert(!(b.injury && b.injury.out), 'half his threshold knocked him out');
  sim.strokeDose(b, load, pulse(k.seize * .8));
  console.log('  his threshold ' + (k.seize * 1e3).toFixed(0) + ' mC: ' + (b.injury && b.injury.out ? b.injury.out.why : 'still up'));
  assert(b.injury && b.injury.out && /seizure/.test(b.injury.out.why), 'the summed charge past his threshold did not seize him');
});

test('His heart: fibrillation only in his own window; a defibrillator shocks, CPR without one; a shock in time restores him', () => {
  const { sim, a, b } = scene(13, 15), k = sim.currentThresholds(b);
  b.bpm = 75; b._beat = 0; b._beatAt = sim.time;
  const RR = 60 / 75, RH = S.rhythmModel, qt = RH.qt.c * Math.pow(RR, RH.qt.exp) / RR;
  const inside = sim.time + (qt - .07) * RR, outside = sim.time + .1 * RR;
  assert(sim.rhythmVulnerable(b, inside) && !sim.rhythmVulnerable(b, outside), 'the window is not where his beat puts it');
  const load = { head: 0, heart: 1, muscle: 1, F: 1, path: 'test' };
  sim.strokeDose(b, load, { t: outside, q: k.vf * 3, I: 20, V: 30e3, owner: 0 });
  assert(!b.rhythm, 'a pulse outside his window fibrillated him');
  sim.strokeDose(b, load, { t: inside, q: k.vf * 3, I: 20, V: 30e3, owner: 0 });
  assert(b.rhythm && b.rhythm.kind === 'vf', 'a pulse in his window with more than his heart takes did not fibrillate him');
  const lim = sim.rhythmLimits(b); b.rhythm.isch = lim.shock * .5;
  a.aed = 1; assert.equal(sim.careNeed(a, b), 'shock', 'a carer with a defibrillator was not told to shock');
  a.aed = 0; assert.equal(sim.careNeed(a, b), 'cpr', 'a carer without one was not told to give CPR');
  sim.finishSpecialCare(a, b, 'shock');
  console.log('  his VF threshold ' + (k.vf * 1e6).toFixed(0) + ' uC a pulse; shockable under ' + lim.shock.toFixed(1) + ' min of no flow, dies at ' + lim.death.toFixed(1));
  assert(!b.rhythm, 'a shock under his shockable limit did not restore the beat');
});

test('Light and field: a stroke lights the men near it, and crashes on a radio near it', () => {
  const { sim, a, b } = scene(11, 15); burst(sim, a, b);
  const r = sim.strokes[sim.strokes.length - 1]; sim.time = r.t + .05;
  const mx = (r.ax + r.bx) / 2, my = (r.ay + r.by) / 2;
  const near = sim.strokeLux({ x: mx, y: my + 3, z: 1.2 }), far = sim.strokeLux({ x: mx, y: my + 60, z: 1.2 });
  const hf = sim.strokeSferics({ x: mx, y: my + 50 }, 5), hf500 = sim.strokeSferics({ x: mx, y: my + 500 }, 5), vhf = sim.strokeSferics({ x: mx, y: my + 50 }, 50);
  console.log('  light 3 m off ' + near.toFixed(2) + ' lx, 60 m off ' + far.toFixed(3) + ' lx; noise at 50 m: ' + hf.toFixed(0) + ' dB over kT0 at 5 MHz, ' + vhf.toFixed(0) + ' at 50 MHz; at 500 m ' + hf500.toFixed(0) + ' at 5 MHz');
  assert(near > far * 5 && near > .05, 'a stroke did not light the men near it more than those far off');
  assert(hf > vhf && hf > hf500 + 15 && hf > 60, 'the field did not crash on HF near it, or did not fall with the band and the distance');
});

test('The voice: a clap side-on, a tearing rip along the line, a rasp at the burst rate; the charger climbs; the men hear it', () => {
  const SV = require(path.join(TREE, 'stroke-voice.js'));
  const A = { x: 0, y: 0, z: 1.3 }, B = { x: 12, y: 0, z: 1.3 };
  const side = SV.arrivals(A, B, { x: 6, y: 10, z: 1.6 }), along = SV.arrivals(A, B, { x: -5, y: 0, z: 1.6 });
  const spread = g => Math.max(...g.arr.map(x => x[0])) * 1000;
  const burst = SV.render({ kind: 'burst', n: 40, hz: 80, arr: along.arr, seed: 7, sampleRate: 48000 });
  const whine = SV.render({ kind: 'whine', secs: 2.4, f0: 3000, f1: 9000, sampleRate: 48000 });
  const zc = (x, a, b) => { let n = 0; for (let i = a + 1; i < b; i++) if ((x[i - 1] < 0) !== (x[i] < 0)) n++; return n; };
  const lo = zc(whine, 0, 9600), hi = zc(whine, whine.length - 9600, whine.length);
  const { sim } = scene(11, 15), lv = sim.soundSourceLevel('stroke', { x: 1, y: 1, indoor: false });
  console.log('  side-on the channel arrives over ' + spread(side).toFixed(1) + ' ms, along it over ' + spread(along).toFixed(1) + ' ms; a burst lasts ' + (burst.length / 48000 * 1000).toFixed(0) + ' ms; the whine crosses zero ' + lo + ' times in its first 0.2 s and ' + hi + ' in its last; the men hear a stroke at ' + (lv && lv.L1) + ' dB at a metre');
  assert(spread(along) > 4 * spread(side) && spread(along) > 25, 'along the line the arrivals do not tear out over the channel');
  assert(burst.length / 48000 > .49 && burst.every(v => Number.isFinite(v)), 'a burst is not the length of its pulses, or not a sound');
  assert(hi > lo * 2, 'the charger does not climb');
  assert(lv && lv.L1 > 110, 'the battle\'s men do not hear a stroke');
});

test('Smoke is armour: a screen between them takes the laser, and the stroke fizzles short of the man', () => {
  const { sim, a, b } = scene(11, 15), o = { x: a.x + .5, y: a.y, z: 1.3 };
  const clear = sim.strokeLay(o, { x: 1, y: 0, z: 0 }, 60, a);
  for (let i = 0; i < 3; i++) sim.smokeAdd('HC', (a.x + b.x) / 2, a.y + (i - 1) * 1.5);
  for (let i = 0; i < 400; i++) { b.x = a.x + 15; b.path = []; b.cooldown = 1e9; sim.step(.05); }
  const smoked = sim.strokeLay(o, { x: 1, y: 0, z: 0 }, 60, a);
  console.log('  clear: ' + clear.kind + ' at ' + clear.L.toFixed(1) + ' m; through the smoke: ' + smoked.kind + ' at ' + smoked.L.toFixed(1) + ' m (the laser spent)');
  assert.equal(clear.u, b, 'without smoke the line did not meet him');
  assert(smoked.u !== b && smoked.L < clear.L, 'a smoke screen between them did not stop the channel short of him');
});

test('FLASH: the laser alone deafens, harries and dazzles the men near where it lands, and puts no current through anyone', () => {
  const { sim, a, b } = scene(11, 12); a.strokeSet = 'flash';
  const L = burst(sim, a, b), I = b.injury;
  console.log('  ' + L.length + ' flashes, ' + L.filter(r => r.u === b.id).length + ' on him; deaf for ' + Math.max(0, (b.deafUntil || 0) - sim.time).toFixed(1) + ' s more, suppression ' + (b.suppression || 0).toFixed(2) + ', dazzled ' + ((b.dazzleUntil || 0) > sim.time - 2));
  assert(L.length >= 5 && L.every(r => r.kind === 'flash' && r.q === 0), 'FLASH sent current, or nothing');
  assert((b.deafUntil || 0) > 0 && (b.suppression || 0) > .2, 'the flashes did not deafen and harry him');
  assert(!(I && I.out) && !b.rhythm, 'FLASH knocked him out or stopped his heart');
});

test('On the radio: a G90-class set hears every STUN burst, its rate, its bearing, its range; FLASH not at all', () => {
  const { sim, a, b } = scene(11, 15); burst(sim, a, b);
  /* the set lies 300 m north of the shooter (the battle's y runs south), so the burst bears 180 from it */
  const rx = { x: a.x + 7.5, y: a.y - 300 }, got = sim.strokeIntercept(rx, 7.1, 0, { Fa: 45 }), far = sim.strokeIntercept({ x: a.x, y: a.y - 30000 }, 7.1, 0, { Fa: 45 });
  const t1 = sim.time; a.strokeSet = 'flash'; for (let i = 0; i < 60; i++) sim.step(.05); burst(sim, a, b);
  const flashHeard = sim.strokeIntercept(rx, 7.1, t1 + .1, { Fa: 45 });
  const s = got[0];
  console.log('  300 m off on 7.1 MHz: ' + got.length + ' burst(s): ' + (s ? s.pulses + ' pulses at ' + s.rate + ' a second (' + s.as + '), ' + s.snr + ' dB over the noise, bearing ' + s.bearing + ', range by strength ' + s.rangeEst + ' m (true ' + s.rangeTrue + ')' : '-') + '; 30 km off: ' + (far[0] ? far[0].snr + ' dB' : 'not heard') + '; the FLASH burst after: ' + flashHeard.length + ' heard');
  assert(got.length === 1 && s.as === 'carbine STUN' && Math.abs(s.rate - 80) <= 2, 'the STUN burst was not heard as one burst at 80 a second');
  assert.equal(flashHeard.length, 0, 'FLASH, which puts no current anywhere, was heard on the radio');
  assert(Math.abs(s.bearing - 180) < 3, 'the bearing does not point at it (it lies due south of the set)');
  assert(s.rangeEst > 100 && s.rangeEst < 900, 'the strength does not give the range within a factor of three');
});

test('The gallery: the measurers see the floor from up there, the monitor alarms, the floor holds, the physician brings him back; the intern logs the bursts; coffee in the quiet', () => {
  const { sim, a, b } = scene(11, 15);
  b.hallKit = { on: true, floor: 'soil' };
  /* six of the men taken off the field are the staff, on a gallery 12 m back from the line between the two */
  const spare = sim.units.filter(u => u.editorRemoved && !u.vehicle).slice(0, 6);
  for (const u of spare) { u.editorRemoved = false; u.dead = false; u.alive = true; u.team = 0; }
  sim.observatoryOpen({ at: { x: (a.x + b.x) / 2, y: a.y - 12 }, face: Math.PI / 2, men: spare });
  const meas = spare[1], intern = spare[5], doc = spare[4];
  const eye = sim.eyeAt(meas, { x: 0, y: 0, z: 0 }), g = sim.heightAt ? sim.heightAt(meas.x, meas.y) || 0 : 0;
  burst(sim, a, b);
  /* his heart stopped (as current.ts would on a pulse in his window), then the floor as it goes */
  sim.rhythmFibrillate(b, sim.time, 'a test');
  let ceaseAt = null, downAt = null, backAt = null;
  for (let i = 0; i < 2400 && backAt == null; i++) {
    b.path = []; sim.step(.05);
    if (ceaseAt == null && sim.hallSheets.ceaseFires.length) ceaseAt = sim.time;
    if (downAt == null && doc.perchZ === 0) downAt = sim.time;
    if (b.rhythm == null && ceaseAt != null) backAt = sim.time;
  }
  for (let i = 0; i < 2800; i++) { b.path = []; sim.step(.05); }
  const S0 = sim.hallSheets, rowA = S0.byMan[a.id];
  console.log('  eye on the gallery ' + (eye.z - g).toFixed(2) + ' m up; cease fire at ' + (ceaseAt || 0).toFixed(1) + ' s (shooter holding: ' + (a.roe === 'hold' || (a.ceaseUntil || 0) > 0) + '), physician on the floor at ' + (downAt || 0).toFixed(1) + ' s, a beat back at ' + (backAt || 0).toFixed(1) + ' s; sheets: ' + Object.keys(S0.byMan).length + ' men, shooter seen from ' + (rowA && rowA.seenFirst) + ' s, ' + (rowA && rowA.bursts) + ' burst; the intern logged ' + S0.intern.length + ' burst(s)' + (S0.intern[0] ? ' at ' + S0.intern[0].rate + ' a second, bearing ' + S0.intern[0].bearing : '') + '; coffee rounds ' + S0.coffee + '; ' + S0.events.length + ' notes');
  assert(eye.z - g > 5.5, 'a man on the gallery does not see from up there');
  assert(ceaseAt != null && ceaseAt - b.rhythm?.since !== 0, 'the monitor never alarmed into a cease fire');
  assert(downAt != null && backAt != null && backAt > downAt, 'the physician did not come down and bring him back');
  assert(rowA && rowA.seenFirst != null && rowA.bursts >= 1, 'the measurers did not see the shooter and his burst');
  assert(S0.intern.length >= 1 && S0.intern[0].as === 'carbine STUN', 'the intern\'s set did not log the burst');
  assert(S0.coffee >= 1, 'nobody made coffee in a quiet minute');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;

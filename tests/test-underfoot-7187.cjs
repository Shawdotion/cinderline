/* Underfoot 7.187: a footfall from the battle's own ground and the man's own stride, and a voice made for each one.
   Shape and direction, not numbers.
   - what a boot lands on is the battle's: a made road is hard ground, a house's inside its floor, a mud zone mud, snow
     lying there snow with what this step would press, and a print pressed before is found again
   - how loud at a metre: gravel over grass, a run some 8 dB over a walk, a careful step under it, a heavier man louder;
     snow loudest where it squeaks (cold), quietest as slush
   - the voice: a seed makes the same footfall twice and another seed another; every take at one level; cold snow's
     energy in the squeak's band above dry snow's; mud rings with bubbles and sucks after the stance; a run's stance is
     shorter than a walk's; no tone is held (the old thud's swept sine)
   - the ear: a stride that comes round in a battle step puts a foot down at the moment it came round, left and right
     in turn, on the ground under that foot
   node tests/test-underfoot-7187.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, GM = S.chassisGround;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 2, mapSize: 480,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const find = (s, want) => { for (let y = 20; y < s.map.h - 20; y += 3) for (let x = 20; x < s.map.w - 20; x += 3) { const f = s.footingAt(x, y, 1.02); if (want(f)) return { x, y, f }; } return null; };
const summer = battle({ biome: 'summer' }), winter = battle({ biome: 'winter' });

test('What a boot lands on is the battle\'s ground', () => {
  const road = find(summer, f => f.ground === 'hard' && !f.indoor);
  assert(road && summer.groundKindAt(road.x, road.y) === 'road', 'no made road read as hard ground');
  const b = summer.buildings.find(b => !b.roofless && !b.ruined && b.w > 3 && b.d > 3), fin = summer.footingAt(b.x, b.y, 1.02);
  assert(fin.indoor && fin.surface === 'floor' && (fin.ground === 'boards' || fin.ground === 'hard'), 'inside a house is not its floor: ' + JSON.stringify(fin));
  const z = summer.zones && summer.zones.find(z => z.type === 'mud');
  if (z) assert.equal(summer.footingAt(z.x, z.y, 1.02).ground, 'mud', 'a mud zone is not mud underfoot');
  const sn = find(winter, f => f.snow > 0.1 && f.dz > 0.03);
  assert(sn, 'no snow on the winter map that a boot presses');
  /* a boot goes down there (trail.ts's own press), and the next finds its print */
  GM.footIn(winter, sn.x, sn.y, 1, 0, 1.02, 0.11, 0.3, sn.f.snow);
  const again = winter.footingAt(sn.x, sn.y, 1.02);
  console.log('  fresh snow ' + (sn.f.snow * 100).toFixed(0) + ' cm: this step presses ' + (sn.f.dz * 100).toFixed(1) + ' cm; in the print after one boot ' + (again.dz * 100).toFixed(1) + ' cm, the print ' + (again.pressed * 100).toFixed(1) + ' cm');
  assert(again.pressed > 0.02 && again.dz < sn.f.dz / 2, 'a print pressed before is not found again');
});

test('How loud: the ground, the pace, the care, the man, the snow\'s temperature', () => {
  const L = S.footfallLevel, walk = { mass: 104, speed: 1.4 };
  const gravel = L({ ground: 'gravel' }, walk), grass = L({ ground: 'grass', grass: 0.05, dry: 0, wet: 0.3 }, walk), road = L({ ground: 'hard', surface: 'asphalt' }, walk);
  const run = L({ ground: 'hard', surface: 'asphalt' }, { mass: 104, speed: 3.5, run: true }), care = L({ ground: 'hard', surface: 'asphalt' }, { mass: 104, speed: 1, careful: 0.6 });
  const heavy = L({ ground: 'hard', surface: 'asphalt' }, { mass: 130, speed: 1.4 });
  const snow = t => L({ ground: 'grass', snow: 0.2, dz: 0.05, tempC: t }, walk);
  console.log('  walking: gravel ' + gravel.toFixed(1) + ', road ' + road.toFixed(1) + ', grass ' + grass.toFixed(1) + ' dB; on the road running ' + run.toFixed(1) + ', carefully ' + care.toFixed(1) +
    ', 130 kg ' + heavy.toFixed(1) + '; snow at -18, -6 and 0 °C ' + [-18, -6, 0].map(t => snow(t).toFixed(1)).join(', '));
  assert(gravel > road && road > grass + 6, 'gravel, the road and the grass are not in that order');
  assert(run - road > 6 && run - road < 11, 'a run is not some 8 dB over a walk: ' + (run - road).toFixed(1));
  assert(care < road - 4, 'a careful step is not quieter');
  assert(heavy > road, 'a heavier man is not louder');
  assert(snow(-18) > snow(-6) && snow(-6) > snow(0), 'cold snow is not the loudest, slush the quietest');
});

/* the voice (the page's files: gunaudio.js and step-voice.js) */
globalThis.window = globalThis;
require(path.join(TREE, 'gunaudio.js'));
const SV = require(path.join(TREE, 'step-voice.js'));
const sr = 48000;
function band(x, lo, hi) {
  /* the energy between lo and hi, by two RBJ biquads (gunaudio.js), against the whole */
  const G = globalThis.CinderGunAudio.dsp, y = Float32Array.from(x);
  G.filt(y, G.bq('hp', lo, 0.707, sr), 2); G.filt(y, G.bq('lp', hi, 0.707, sr), 2);
  let a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += y[i] * y[i]; b += x[i] * x[i]; } return a / b;
}
test('The voice: a take for each footfall, at one level, the ground in it', () => {
  const sp = { ground: 'gravel', speed: 1.4, mass: 104, seed: 11 };
  const a = SV.render(sp), b = SV.render(sp), c = SV.render(Object.assign({}, sp, { seed: 12 }));
  assert(a.length === b.length && a.every((v, i) => v === b[i]), 'the same footfall twice is not the same');
  assert(a.length !== c.length || a.some((v, i) => v !== c[i]), 'another footfall is the same');
  for (const g of [{ ground: 'hard', surface: 'asphalt' }, { ground: 'mud', wet: 0.9 }, { ground: 'grass', grass: 0.06 }, { ground: 'grass', snow: 0.2, dz: 0.08, tempC: -6 }]) {
    const L = SV.afMax(SV.render(Object.assign({ seed: 5, speed: 1.4 }, g)), sr);
    assert(Math.abs(L - SV.REF) < 0.6, JSON.stringify(g) + ' is not at the reference level: ' + L.toFixed(2));
  }
  const cold = [], dry = [];
  for (let k = 0; k < 6; k++) { cold.push(band(SV.render({ ground: 'grass', snow: 0.25, dz: 0.1, tempC: -16, seed: 30 + k }), 1000, 1600)); dry.push(band(SV.render({ ground: 'grass', snow: 0.25, dz: 0.1, tempC: -4, seed: 30 + k }), 1000, 1600)); }
  const mc = cold.reduce((s, v) => s + v) / 6, md = dry.reduce((s, v) => s + v) / 6;
  const st = SV.stance({ speed: 1.4 }, 0.05), mud = SV.render({ ground: 'mud', wet: 1, speed: 1.4, seed: 3 }), i0 = Math.round(st.T * 0.85 * sr);
  let late = 0, all = 0; for (let i = 0; i < mud.length; i++) { all += mud[i] * mud[i]; if (i >= i0) late += mud[i] * mud[i]; }
  const runT = SV.stance({ speed: 3.5 }, 0.01).T, walkT = st.T;
  console.log('  squeak band 1-1.6 kHz: ' + (mc * 100).toFixed(0) + ' % of cold snow (-16 °C), ' + (md * 100).toFixed(0) + ' % of dry snow (-4); mud: ' + (band(mud, 500, 2500) * 100).toFixed(0) +
    ' % in its bubbles\' band, ' + (late / all * 100).toFixed(0) + ' % after the stance; stance walking ' + walkT.toFixed(2) + ' s, running ' + runT.toFixed(2));
  assert(mc > md * 1.15, 'cold snow does not squeak');
  assert(band(mud, 500, 2500) > 0.3 && late / all > 0.05, 'mud neither bubbles nor sucks');
  assert(runT < walkT * 0.5, 'a run\'s stance is not shorter');
  /* no held tone: the old thud swept a sine an octave; here nothing narrower than a mode's ringing lasts */
  const src = fs.readFileSync(path.join(TREE, 'step-voice.js'), 'utf8');
  assert(!/sweepTone/.test(src), 'a swept tone is back in the footstep');
});

test('The ear: a foot down when the stride comes round, left and right in turn', () => {
  const calls = [];
  Object.assign(globalThis, { document: { readyState: 'complete', querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}) },
    playSound() {}, enableAudio() {}, updateVehicleAudio() {}, audioOn: true, W: 1280, H: 800, rotation: 0, speed: 1, simRate: 1, scale: () => 60 });
  const s = battle({ biome: 'summer' });
  const man = s.units.find(u => u.alive && u.team === 0);
  const road = find(s, f => f.ground === 'hard' && !f.indoor);
  man.x = road.x; man.y = road.y; man._vx = 1.4; man._vy = 0;
  globalThis.sim = s; globalThis.unproject = () => ({ x: man.x, y: man.y + 1.4 });
  globalThis.audio = { ac: { currentTime: 0 }, player: { footfall(spec, opt) { calls.push({ spec, opt }); } } };
  require(path.join(TREE, 'soundscape.js'));
  globalThis.CinderTap = { mapTime: t => t };          // the tap's clock, as battle time
  const F = globalThis.CinderSoundscape.feet;
  F.listened.set(man.id, { u: man, ph: 0.9, n: 0 });
  man._strideHz = 1.8;
  for (const [t, ph] of [[10, 0.98], [10.04, 0.05], [10.3, 0.5], [10.6, 0.04], [10.7, 0.2]]) { s.time = t; man._stride = ph; F.readFeet(s, 1 / 60); }
  assert.equal(calls.length, 2, 'two strides came round, ' + calls.length + ' footfalls heard');
  assert(Math.abs(calls[0].opt.when - (10.04 - 0.05 / 1.8)) < 1e-9, 'the foot is not down when the stride came round: ' + calls[0].opt.when);
  assert(calls[0].spec.side === -calls[1].spec.side, 'the same foot twice');
  assert.equal(calls[0].spec.ground, 'hard', 'the footfall is not on the road he walks on');
  assert(calls[0].opt.db > 0 && calls[0].opt.volume > 0, 'the footfall is not heard at its level');
  console.log('  two footfalls at ' + calls.map(c => c.opt.when.toFixed(3)).join(' and ') + ' s, feet ' + calls.map(c => c.spec.side).join(', ') + ', on ' + calls[0].spec.ground + '/' + calls[0].spec.surface + ', ' + calls[0].opt.db.toFixed(1) + ' dB at the ear');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

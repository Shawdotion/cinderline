/* The drone 7.105: the sound a man aboard the radar aircraft hears, through the battle's own sound engine. Shape and
   direction, not golden numbers.
   - the propellers' tone is their blade pass, B x rpm / 60, from the engines' own numbers in the Wings body, and goes
     with each engine (a faster shaft a higher tone, an engine giving no power no tone)
   - the drone's loop holds its tone and harmonics and joins
   - aboard, the ear is the eye: the battle's sounds 150 km off are not heard, the wind and rain are outside the hull, the
     drone is played, loudest in the propellers' plane; out again (ESC), the battle's sound as it was
   - the headset's cups take little off the drone's low tone and much off the rest, and are on only while plugged in
   node tests/test-drone-7105.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'portraits.js'));
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('  ' + a.join(' '));

/* just enough of the page for soundscape.js (as test-hush-7101) */
const param = v => ({ value: v, setTargetAtTime(x) { this.value = x; }, setValueAtTime(x) { this.value = x; }, cancelScheduledValues() {}, linearRampToValueAtTime(x) { this.value = x; } });
const node = o => Object.assign({ connect() {}, disconnect() {} }, o);
const ac = { currentTime: 0, sampleRate: 16000, destination: {},
  createGain: () => node({ gain: param(1) }), createBiquadFilter: () => node({ type: '', frequency: param(1), Q: param(1), gain: param(0) }),
  createStereoPanner: () => node({ pan: param(0) }), createDelay: () => node({ delayTime: param(0) }),
  createDynamicsCompressor: () => node({ threshold: param(0), knee: param(0), ratio: param(1), attack: param(0), release: param(0) }),
  createOscillator: () => node({ type: '', frequency: param(0), start() {}, stop() {} }), createConvolver: () => node({ buffer: null, normalize: true }),
  createBuffer: (c, n, sr) => ({ numberOfChannels: c, length: n, sampleRate: sr, duration: n / sr, copyToChannel() {} }),
  createBufferSource: () => node({ buffer: null, loop: false, playbackRate: param(1), start(t, off) { this.at = t; this.offset = off || 0; }, stop(t) { this.stopAt = t; }, onended: null }) };
globalThis.window = globalThis;
globalThis.document = globalThis.document || { readyState: 'complete', querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}) };
Object.assign(globalThis, { playSound() {}, enableAudio() {}, updateVehicleAudio() {}, audio: null, audioOn: true, W: 1280, H: 800, rotation: 0, speed: 1, simRate: 1,
  scale: () => 60, unproject: () => ({ x: 240, y: 240 }) });
require(path.join(TREE, 'soundscape.js'));
const G = globalThis.CinderGunAudio, SS = globalThis.CinderSoundscape, S = CinderSim.Simulation, CR = CinderAEWCrew;
/* the cabin's file, which is the page's, with as much of a page as it asks for (as test-aboard-7104) */
const page = { console, Math, Date, JSON, Map, Set, WeakMap, Float32Array, Uint8Array, Array, Object, Number, String, performance: { now: () => 0 },
  setInterval: () => 0, clearInterval() {}, addEventListener() {},
  document: { createElement: () => ({ style: {}, getContext: () => null, querySelector: () => null }), querySelector: () => null, body: { appendChild() {} }, pointerLockElement: null },
  CinderGL: { pov: { free: {} }, internal: {}, api: { col: (c) => c } }, CinderAEWCrew: CR, CinderAirModels: globalThis.CinderAirModels };
page.globalThis = page;
vm.runInNewContext(fs.readFileSync(path.join(TREE, 'aew-cabin.js'), 'utf8'), page);
const CB = page.CinderAEWCabin;

/* a skirmish in a storm by day, its radar aircraft on station 150 km off and flown 20 s */
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'STORM', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 480 };
const s = new S(5), w = s.aewStation({ x: -150000, y: 0, axis: 0, team: 0, at: .1 });
for (let t = 0; t < 20; t += 1 / 30) { s.time += 1 / 30; CinderAEW.fly(s, 1 / 30); }
globalThis.sim = s;

test('The tone is the blade pass from the engines\' own numbers, and goes with each engine', () => {
  const H = CB.hullOf(w), f = CinderWingsLift && w.b.af.parts.find(p => p.fx.some(e => e.def.name === 'propeller')).fx.find(e => e.def.name === 'propeller').fig;
  say('blades ' + f.B + ', shaft ' + f.rpm + ' rpm geared ' + (f.gear * f.rpm).toFixed(0) + ' rpm: blade pass ' + H.props.map(p => p.bpf.toFixed(2)).join(', ') + ' Hz; power shares ' + H.props.map(p => p.share.toFixed(3)).join(', '));
  assert.equal(H.props.length, 4, 'four propellers');
  for (const p of H.props) assert(Math.abs(p.bpf - f.B * f.rpm * f.gear / 60) < .5, 'a propeller off its blade pass: ' + p.bpf);
  assert(Math.abs(H.props[0].bpf - 68) < .5, 'four blades at 1,020 rpm is not 68 Hz');
  const before = H.props.map(p => p.bpf);
  /* the third engine's shaft 5 % faster, the second's turbine giving nothing: a higher tone, a silent propeller */
  const P = w.b.af.parts.filter(p => p.fx.some(e => e.def.name === 'propeller')), pr = P[2].fx.find(e => e.def.name === 'propeller'), tp = P[1].fx.find(e => e.def.name === 'turboprop');
  const ws = w.b.s[pr.off], pw = w.b.s[tp.off + 2];
  w.b.s[pr.off] = ws * 1.05; w.b.s[tp.off + 2] = 0;
  const H2 = CB.hullOf(w), heard = SS.hullHeard(H2);
  w.b.s[pr.off] = ws; w.b.s[tp.off + 2] = pw;
  say('engine 3 5 % faster: ' + H2.props[2].bpf.toFixed(2) + ' Hz; engine 2 giving nothing: ' + heard.voices.length + ' voices');
  assert(H2.props[2].bpf > before[2] * 1.04, 'a faster shaft is not a higher tone');
  assert(!heard.voices.some(v => /-p1$/.test(v.key)), 'a propeller with no power still drones');
});

test('The drone\'s loop holds its tone and harmonics, and joins', () => {
  const sr = 16000, x = G.renderDrone({ sampleRate: sr, bpf: 68, tones: [1, .5, .32], wander: .15, seed: 5 });
  const at = f => { let re = 0, im = 0; for (let i = 0; i < x.length; i++) { re += x[i] * Math.cos(2 * Math.PI * f * i / sr); im += x[i] * Math.sin(2 * Math.PI * f * i / sr); } return 2 * Math.hypot(re, im) / x.length; };
  const a = [68, 102, 136, 204].map(at);
  say('amplitude at 68, 102 (between), 136, 204 Hz: ' + a.map(v => v.toFixed(3)).join(', '));
  assert(a[0] > .8 && a[2] > .35 && a[3] > .2, 'the tone or its harmonics are not there');
  assert(a[1] < .05, 'there is a tone between the harmonics');
  const d = Math.abs(x[0] - x[x.length - 1]), step = Math.max(...x.slice(1, 400).map((v, i) => Math.abs(v - x[i])));
  assert(d < step * 1.5, 'the loop does not join: ' + d.toFixed(4) + ' against a step of ' + step.toFixed(4));
});

/* the page's own frame of the soundscape, with the ear aboard and then not */
const ear = { v: null };
globalThis.CinderGL = Object.assign(globalThis.CinderGL || {}, { craft: { ear: () => ear.v } });
const player = new G.Player(ac, {}), calls = {};
const weather = player.weather.bind(player); player.weather = (k, l, o) => { calls[k] = { level: l, volume: o ? o.volume : 0 }; return weather(k, l, o); };
globalThis.audio = { ac, player };
const frame = () => { ac.currentTime += .1; updateVehicleAudio(); };
const aboard = (x, plugged) => { CB.me.x = x; CB.me.y = .15; CB.me.plugged = !!plugged; ear.v = { at: { x: w.p.x, y: w.p.y, z: w.p.z }, right: { x: 0, y: 1 }, hull: CB.hullOf(w) }; };

test('Aboard: the eye is the listener; the storm outside is shut out, the drone is played; out again, as it was', () => {
  ear.v = null; frame();
  const L0 = SS.listener(), rain0 = calls.rainhard.volume + calls.rainsoft.volume, fl0 = SS.noiseFloor();
  aboard(-1.4); frame(); frame();
  const L = SS.listener(), rain = calls.rainhard.volume + calls.rainsoft.volume, wind = calls.wind.volume, fl = SS.noiseFloor();
  const drones = [...player.loops.keys()].filter(k => /:drone$/.test(k));
  say('the ear on the map ' + Math.round(Math.hypot(L0.x - L.x, L0.y - L.y) / 1000) + ' km from the ear aboard, ' + Math.round(L.z) + ' m up; rain bed ' + rain0.toFixed(3) + ' to ' + rain.toFixed(4) + ', wind bed ' + wind.toFixed(4) + '; the floor ' + fl0.toFixed(1) + ' to ' + fl.toFixed(1) + ' dB(A); ' + drones.length + ' drone voices');
  assert(L.hull && Math.abs(L.x - w.p.x) < 1 && L.z > 5000, 'the listener is not the eye aboard');
  assert(rain0 > .1 && rain < .001 && wind < .001, 'the storm is heard through the hull');
  assert(fl > 80, 'the cabin\'s noise is not the floor: ' + fl);
  assert.equal(drones.length, 5, 'four propellers and the rush are not playing');
  /* a rifle shot at the middle of the map is not heard from the cabin */
  assert.equal(SS.heard({ x: 240, y: 240 }, 157, .004, 1.4), null, 'a shot 150 km off is heard aboard');
  /* in the propellers' plane louder than aft */
  const aft = SS.hullHeard(CB.hullOf(w)).db; CB.me.x = 6.15; const plane = SS.hullHeard(CB.hullOf(w)).db;
  say('the cabin ' + aft.toFixed(1) + ' dB at the aisle aft, ' + plane.toFixed(1) + ' dB in the propellers\' plane');
  assert(plane > aft + 2, 'the propellers\' plane is not the loudest');
  ear.v = null; frame();
  const back = SS.listener(), rainB = calls.rainhard.volume + calls.rainsoft.volume, left = [...player.loops.keys()].filter(k => /:drone$/.test(k));
  assert(!back.hull && Math.abs(back.x - L0.x) < 1e-9 && Math.abs(rainB - rain0) < 1e-9 && left.length === 0, 'stepping out does not give the battle\'s sound back');
});

test('The headset: little off the drone\'s low tone, much off the rest; on only while plugged in', () => {
  const c = [63, 125, 250, 500, 1000, 2000, 4000, 8000].map(f => -G.cupsDb(f)), want = [9, 14, 18, 26, 32, 34, 40, 40];
  say('the cups take off ' + c.map(v => v.toFixed(1)).join(', ') + ' dB at 63 Hz to 8 kHz (EST bands ' + want.join(', ') + ')');
  c.forEach((v, i) => assert(Math.abs(v - want[i]) < 3, 'the cups are off their bands at ' + [63, 125, 250, 500, 1000, 2000, 4000, 8000][i]));
  assert(-G.cupsDb(68) < 12 && -G.cupsDb(2000) > 30, 'the cups are not a low-pass of the cabin');
  aboard(-1.4, false); frame(); const open = player.cupsOn, h = SS.hullHeard(CB.hullOf(w));
  aboard(-1.4, true); frame(); const shut = player.cupsOn;
  ear.v = null; frame(); const out = player.cupsOn;
  say('at the aisle ' + h.dbA.toFixed(1) + ' dB(A) open, ' + h.cupsA.toFixed(1) + ' under the cups; cups unplugged ' + open + ', plugged ' + shut + ', ashore ' + out);
  assert(!open && shut && !out, 'the cups are on when they should be off, or off when on');
  assert(h.dbA - h.cupsA > 12, 'the headset hardly quietens the cabin');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e.stack || e.message).split('\n').slice(0, 3).join('\n     ')); } }
console.log(failed ? failed + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

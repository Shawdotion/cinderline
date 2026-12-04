/* Still air 7.147.4: the wind bed is the noise of the wind's eddies at an ear, a head or a hull standing in it; the free
   camera is neither, so it hears what the wind moves (the leaves, the grass, the streets' whistle) and no roar of its own.
   Shape and direction:
   - the free camera, at the whole-map view and close over the grass, plays no wind bed, and the wind adds nothing to its floor
   - looking through a man's eyes, the bed is his, by the law for the wind's noise at an ear (soundscape.js windBed)
   node tests/test-stillair-71474.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }

/* just enough of a page for soundscape.js (as test-drone-7105) */
const param = v => ({ value: v, setTargetAtTime() {}, setValueAtTime(x) { this.value = x; }, cancelScheduledValues() {}, linearRampToValueAtTime(x) { this.value = x; } });
const node = o => Object.assign({ connect() {}, disconnect() {} }, o);
const ac = { currentTime: 0, sampleRate: 16000, destination: {},
  createGain: () => node({ gain: param(1) }), createBiquadFilter: () => node({ type: '', frequency: param(1), Q: param(1), gain: param(0) }),
  createStereoPanner: () => node({ pan: param(0) }), createDelay: () => node({ delayTime: param(0) }),
  createDynamicsCompressor: () => node({ threshold: param(0), knee: param(0), ratio: param(1), attack: param(0), release: param(0) }),
  createOscillator: () => node({ type: '', frequency: param(0), start() {}, stop() {} }), createConvolver: () => node({ buffer: null, normalize: true }),
  createBuffer: (c, n, sr) => ({ numberOfChannels: c, length: n, sampleRate: sr, duration: n / sr, copyToChannel() {} }),
  createBufferSource: () => node({ buffer: null, loop: false, playbackRate: param(1), start() {}, stop() {}, onended: null }) };
globalThis.window = globalThis;
globalThis.document = globalThis.document || { readyState: 'complete', querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}) };
let k = 1;
Object.assign(globalThis, { playSound() {}, enableAudio() {}, updateVehicleAudio() {}, audio: null, audioOn: true, W: 1280, H: 800, rotation: 0, speed: 1, simRate: 1,
  scale: () => k, unproject: () => ({ x: 240, y: 240 }) });
require(path.join(TREE, 'soundscape.js'));
const G = globalThis.CinderGunAudio, SS = globalThis.CinderSoundscape, S = CinderSim.Simulation;

S.settings = { timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, environment: 'woodland', mode: 'skirmish', mapSize: 480 };
const s = new S(5);
s.wind = Object.assign(s.wind || {}, { speed: 7, x: 7, y: 0, gust: 1.4 });
for (let i = 0; i < 30; i++) s.step(1 / 30);
globalThis.sim = s;
const pov = { on: false, eye: null, yaw: 0 };
globalThis.CinderGL = { pov };
const player = new G.Player(ac, {}), calls = {};
const weather = player.weather.bind(player); player.weather = (kd, l, o) => { calls[kd] = { level: l, volume: o ? o.volume : 0 }; return weather(kd, l, o); };
globalThis.audio = { ac, player };
const frame = () => { ac.currentTime += .3; updateVehicleAudio(); };
const look = (label) => { frame(); frame(); const L = SS.listener(), Wd = SS.wind, was = SS.windBed(Wd.gust * 12, 36).gain;
  console.log(`  ${label}: ear ${(L.z - L.ground).toFixed(1)} m up, wind there ${(Wd.gust * 12).toFixed(1)} m/s, bed ${calls.wind.volume.toFixed(3)} (by the old rule ${was.toFixed(3)}), floor ${SS.noiseFloor().toFixed(1)} dB`);
  return { L, vol: calls.wind.volume, was, floor: SS.noiseFloor() }; };

k = .5; const high = look('free camera, whole map');
k = 60; const low = look('free camera, over the grass');
pov.on = true; pov.eye = { x: 240, y: 240, z: (s.heightAt ? s.heightAt(240, 240) : 0) + 1.6 }; const man = look('through a man\'s eyes');

ok(high.L.z - high.L.ground > 100 && high.was > .2, 'the whole-map view was given a loud bed by the old rule (the opening\'s roar)');
ok(high.vol === 0 && low.vol === 0, 'the free camera plays no wind bed, high or low');
ok(high.floor < 37 && low.floor < 37, 'the wind adds nothing to the free camera\'s floor');
ok(man.L.head && man.vol > 0 && Math.abs(man.vol - SS.wind.volume) < 1e-9, 'a man\'s ear hears the wind at his head');
ok(man.floor > low.floor, 'the wind at his head raises his floor over the field\'s');

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);

/* Your sound 7.147.5: the player's own sound settings (soundscape.js CinderSoundscape.prefs, the SOUND panel). Shape and
   direction:
   - by default the free camera is a sheltered microphone (Still air 7.147.4): no wind bed of its own
   - "camera microphone in the wind" gives it the wind's noise at its own height again, by the same law as a man's ear
   - each level multiplies what the laws give: the wind at 0 takes the bed away, at 2 doubles it; the battle's level is
     the gain on the bus every voice goes through
   node tests/test-yoursound-71475.cjs   (TREE=<dir> for another tree) */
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


const P = SS.prefs;
ok(P.micInWind === false && P.battle === 1 && P.wind === 1 && P.rain === 1, "by default: a sheltered camera, every kind at the laws' level");
k = .5; const off = look('free camera, whole map, sheltered');
SS.setPrefs({ micInWind: true }); const on = look('free camera, whole map, in the wind');
ok(off.vol === 0 && on.vol > .5 && Math.abs(on.vol - on.was) < 1e-9, "in the wind, the camera hears the wind at its height by the ear's law");
ok(on.floor > off.floor + 10, 'and the wind there raises its floor');
SS.setPrefs({ wind: 0 }); const w0 = look('in the wind, wind level 0');
SS.setPrefs({ wind: 2 }); const w2 = look('in the wind, wind level 2');
ok(w0.vol === 0 && Math.abs(w2.vol - 2 * on.vol) < 1e-9, 'the wind level multiplies the bed');
SS.setPrefs({ wind: 9, battle: -1 });
ok(P.wind === 2 && P.battle === 0, 'levels are kept within 0 and 2');
SS.setPrefs({ battle: .4 }); frame();
ok(Math.abs(player._battleLevel - .4) < 1e-9, 'the battle level is put on the bus');
SS.setPrefs({ micInWind: false, battle: 1, wind: 1, rain: 1 });

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);

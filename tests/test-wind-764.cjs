/* The wind 7.64: the wind heard, by the men and by the player alike. Shape and direction.
   - one law for the wind's noise at an ear (senses.js S.windNoise), read by the player's ear (soundscape.js) too
   - a man's hearing in the wind: a standing man in a 10 m/s wind hears footsteps to about half the calm's distance, less
     by night; down in the grass a little more; no wind, no change; switched off, the old law
   - the wind bed carries none of its own gusts (the battle's drive it): its loudness over 14 s varies a few dB, not nine
   - what the wind moves has its own voice: the needles' sough lowest, the bare twigs' hiss highest
   node tests/test-wind-764.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);

test('One law for the wind\'s noise at an ear, the men\'s and the player\'s', () => {
  /* (At the ear) the law is the port's now (senses.ts S.windNoise.spec: a level and a shape), and the player's ear reads it */
  const WN = S.windNoise; assert(WN && typeof WN.spec === 'function' && typeof WN.at === 'function', 'no shared law');
  const src = fs.readFileSync(path.join(TREE, 'soundscape.js'), 'utf8');
  assert(/N\.spec\(Math\.max\(0,v\),above\)/.test(src) && /N\.at\(Math\.max\(0,v\),z\|\|1\.6\)/.test(src), 'the player\'s ear does not read the battle\'s law');
  assert(/sim\.windAt\(L\.x,L\.y,above\)/.test(src), 'the player\'s ear does not hear the battle\'s gusts');
});

test('A man\'s hearing in the wind: about half a calm day\'s reach standing in 10 m/s, less by night, more lying; switched off, the old law', () => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', environment: 'woodland', mode: 'skirmish', mapSize: 360, squads: 2, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, scenario: 'none', country: 'HEDGEROWS' };
  const s = new S(2), u = s.units.find((q) => q.alive && !q.vehicle);
  const at = (v, night, post) => { s.timeOfDay = night ? 'night' : 'day'; const a = Math.atan2(s.wind.y || 0, s.wind.x || 1); s.wind.x = v * Math.cos(a); s.wind.y = v * Math.sin(a); s.wind.speed = v; u.posture = post;
    let m = 0, n = 0; for (let t = 0; t < 60; t += 1.5) { s.time = t; m += s.soundCarry(u) / (night ? 1.12 : 1); n++; } return m / n; };
  const calm = at(0, false, 'stand'), day = at(10, false, 'stand'), night = at(10, true, 'stand'), lying = at(10, false, 'prone');
  console.log('  a 10 m/s wind: standing by day ' + day.toFixed(2) + ', by night ' + night.toFixed(2) + ', lying by day ' + lying.toFixed(2) + ' of the calm\'s reach (calm ' + calm.toFixed(3) + ')');
  assert(Math.abs(calm - 1) < 1e-9, 'no wind changes hearing: ' + calm);
  assert(day > .45 && day < .8, 'standing in 10 m/s by day: ' + day.toFixed(2));
  assert(night < day - .15, 'by night the wind does not mask more: ' + night.toFixed(2));
  assert(lying >= day, 'lying hears less than standing: ' + lying.toFixed(2));
  S.windNoise.on = false; let old; try { old = at(10, false, 'stand'); } finally { S.windNoise.on = true; }
  assert(Math.abs(old - .78) < 1e-9, 'switched off, not the old law: ' + old);
});

/* the sounds themselves, made as the page makes them */
globalThis.window = globalThis; globalThis.self = globalThis;
const G = (require(path.join(TREE, 'gunaudio.js')), globalThis.CinderGunAudio);
const loud = (x, sr, step) => { const out = []; for (let i = 0; i + step <= x.length; i += step) { let e = 0; for (let j = i; j < i + step; j++) e += x[j] * x[j]; out.push(10 * Math.log10(e / step + 1e-12)); } return out; };
/* the centre of a sound's spectrum: its mean frequency by a few hundred band-pass readings (a zero-crossing rate's
   frequency is plenty for the order) */
const centre = (x, sr) => { let z = 0; for (let i = 1; i < x.length; i++) if ((x[i - 1] < 0) !== (x[i] < 0)) z++; return z / 2 / (x.length / sr); };

test('The wind bed carries none of its own gusts: the battle\'s drive it', () => {
  const sr = 24000, w = G.renderWind({ sampleRate: sr, seconds: 14, strength: .75, seed: 73 }), L = loud(w.L, sr, sr / 4).sort((a, b) => a - b);
  const spread = L[Math.floor(.9 * L.length)] - L[Math.floor(.1 * L.length)];
  console.log('  the bed\'s loudness over 14 s, quarter seconds, tenth to ninetieth: ' + spread.toFixed(1) + ' dB (it was 9.1 with gusts of its own)');
  assert(spread < 4.5, 'the bed swells by itself ' + spread.toFixed(1) + ' dB');
});

test('What the wind moves has its own voice: the needles\' sough lowest, the bare twigs\' hiss highest', () => {
  const sr = 24000, c = {};
  for (const k of ['pines', 'grass', 'leaves', 'twigs']) c[k] = centre(G.renderRustle({ sampleRate: sr, kind: k, seconds: 4 }), sr);
  console.log('  each one\'s middle frequency (Hz): ' + Object.entries(c).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', '));
  assert(c.pines < c.grass && c.grass < c.leaves && c.leaves < c.twigs, 'the voices are out of order: ' + JSON.stringify(c));
});

let ok = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); ok++; } catch (e) { console.log('FAIL ' + n + '\n  ' + e.message); } }
console.log(ok + ' wind checks passed' + (ok < tests.length ? ', ' + (tests.length - ok) + ' failed' : ''));
process.exitCode = ok < tests.length ? 1 : 0;

/* Both ears 7.300: shapes and directions. The head's cues are the sphere's (the far ear later, up to 0.66 ms, and
   shaded); the pan keeps the power and grows with the angle, so a side is heard on its own side from loudspeakers too;
   every station is in its own side's half (blue's the left unless set the other way), farther out the farther off the
   middle it stands, quieter the farther away; the SOUND panel's settings are kept only as what they may be; in a
   headless battle every transmission lands in its side's half and each side's stations spread over it; the page's
   radio has a speaker a side, each given the route.
   node tests/test-bothears-7300.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
const RE = require(base + 'radio-ears.js');
let pass = 0; const ok = (name, fn) => { fn(); pass++; console.log('ok  ', name); };
const DEG = Math.PI / 180, prefs = (p) => { globalThis.CinderSoundscape = { prefs: Object.assign({ radioSplit: true, radioLeft: 'blue', radioPlace: 'placed', radioFar: 6 }, p || {}) }; };

ok('the head: the far ear later, up to 0.66 ms at the ear, and shaded; the near ear lifted', () => {
  assert.ok(Math.abs(RE.itd(90 * DEG) * 1e3 - 0.656) < .005, 'Woodworth at 90 degrees: ' + RE.itd(90 * DEG) * 1e3);
  assert.ok(Math.abs(RE.alpha(0) - 2) < 1e-9 && Math.abs(RE.alpha(150 * DEG) - .1) < 1e-9, 'Brown and Duda: 2 facing, 0.1 at 150');
  const c = RE.cues(-40 * DEG);   // a station off to the left
  assert.ok(c.dR > 0 && c.dL === 0, 'the right ear hears it later');
  assert.ok(c.gL > 0 && c.gR < 0, 'the left ear lifted, the right shaded: ' + c.gL.toFixed(1) + ' / ' + c.gR.toFixed(1));
});

ok('the pan keeps the power and grows with the angle; one earphone is silent in the other', () => {
  let last = 0;
  for (const a of [15, 30, 45, 60, 75]) {
    const c = RE.cues(-a * DEG), ild = 20 * Math.log10(c.wL / c.wR);
    assert.ok(Math.abs(c.wL * c.wL + c.wR * c.wR - 2) < 1e-9, 'power kept at ' + a);
    assert.ok(ild > last, 'louder in the near ear the farther out: ' + a + ' degrees, ' + ild.toFixed(1) + ' dB'); last = ild;
  }
  assert.ok(20 * Math.log10(RE.cues(-15 * DEG).wL / RE.cues(-15 * DEG).wR) > 3, 'even the innermost station is plainly on its side');
  const cup = RE.cup(1);
  assert.equal(cup.wL, 0); assert.ok(cup.wR > 1, 'all of it in the right earphone');
});

ok('every station in its side\'s half, farther out the farther off the middle, quieter the farther away; as set', () => {
  prefs();
  const L = { x: 0, y: 0, z: 0, right: { x: 1, y: 0 } };
  for (const [x, y] of [[300, 400], [-300, 400], [0, 500], [500, 0], [-500, -20]]) {
    assert.ok(RE.placeOf(L, { x, y }, 0).phi < 0, 'blue at the left wherever he stands: ' + x + ',' + y);
    assert.ok(RE.placeOf(L, { x, y }, 1).phi > 0, 'red at the right wherever he stands: ' + x + ',' + y);
  }
  const ahead = RE.placeOf(L, { x: 0, y: 500 }, 1).phi / DEG, abeam = RE.placeOf(L, { x: 500, y: 0 }, 1).phi / DEG;
  assert.ok(Math.abs(ahead - 15) < .5 && Math.abs(abeam - 89) < 1.5, 'ahead 15 degrees off the middle, abeam at the ear: ' + ahead.toFixed(1) + ', ' + abeam.toFixed(1));
  assert.ok(RE.rangeDb(250) === -6 && RE.rangeDb(2500) === -12 && RE.rangeDb(9000) === -12, '6 dB a tenfold from 25 m, never more than 12');
  assert.ok(RE.placeOf(L, null, 1).off && RE.placeOf(L, null, 1).phi / DEG === 90, 'a station with no place at its half\'s edge');
  prefs({ radioLeft: 'red' }); assert.ok(RE.placeOf(L, { x: 0, y: 500 }, 1).phi < 0 && RE.placeOf(L, { x: 0, y: 500 }, 0).phi > 0, 'swapped as set');
  prefs({ radioPlace: 'middle' }); assert.ok(Math.abs(RE.placeOf(L, { x: 500, y: 0 }, 0).phi / DEG + 52.5) < 1e-9, 'all from the half\'s middle, 52.5 degrees out');
  prefs({ radioPlace: 'cups' }); assert.ok(RE.placeOf(L, { x: 0, y: 500 }, 0).cups, 'in its one earphone');
  prefs({ radioFar: 0 }); assert.ok(RE.placeOf(L, { x: 0, y: 2500 }, 0).db === 0, 'distance off');
  prefs();
});

ok('the SOUND panel\'s radio settings are kept only as what they may be', () => {
  globalThis.window = globalThis;
  globalThis.document = { readyState: 'complete', querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({}) };
  Object.assign(globalThis, { playSound() {}, enableAudio() {}, updateVehicleAudio() {}, audio: null, audioOn: true, W: 1280, H: 800, rotation: 0, shotKey: () => 'm4a1_556' });
  const store = {}; globalThis.localStorage = { getItem: (k) => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  delete require.cache[require.resolve(base + 'soundscape.js')]; require(base + 'soundscape.js');
  const SS = globalThis.CinderSoundscape, P = SS.prefs;
  assert.equal(P.radioSplit, true); assert.equal(P.radioLeft, 'blue'); assert.equal(P.radioPlace, 'placed'); assert.equal(P.radioFar, 6); assert.equal(P.radioLevel, .85);
  SS.setPrefs({ radioSplit: 0, radioLeft: 'green', radioPlace: 'everywhere', radioFar: 40, radioLevel: -1 });
  assert.deepEqual([P.radioSplit, P.radioLeft, P.radioPlace, P.radioFar, P.radioLevel], [false, 'blue', 'placed', 12, 0]);
  SS.setPrefs({ radioFar: 0, radioPlace: 'cups', radioLeft: 'red' });
  assert.deepEqual([P.radioFar, P.radioPlace, P.radioLeft], [0, 'cups', 'red'], '0 dB is a choice, not a missing value');
  assert.equal(JSON.parse(store['cinderline.sound']).radioPlace, 'cups', 'kept in this browser');
  assert.equal(RE.prefs().place, 'cups', 'and read by the ears as each line is placed');
  prefs();
});

ok('a headless battle: every transmission in its side\'s half, and each side\'s stations spread over it', () => {
  prefs();
  const S = CinderSim.Simulation;
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', squads: 3, mapSize: 480, timeOfDay: 'day', weather: 'CLEAR', fireSupport: 'none', traffic: 'none', factions: ['federation', 'coalition'] };
  if (S.atlasModel) S.atlasModel.on = false;
  const s = new S(4242); s.setAutoplay(true);
  const seen = new Set(), phi = [[], []];
  let L = null, wrong = 0;
  const cam = () => { const up = s.units.filter((u) => u.alive && !u.editorRemoved);
    return { x: up.reduce((a, u) => a + u.x, 0) / up.length, y: up.reduce((a, u) => a + u.y, 0) / up.length, z: 200, right: { x: Math.SQRT1_2, y: -Math.SQRT1_2 } }; };
  for (let i = 1; i <= 400; i++) {
    s.step(.1); if (i % 50 === 1) L = cam();
    for (const r of s.radioLog || []) {
      if (seen.has(r.id)) continue; seen.add(r.id);
      const p = RE.placeOf(L, RE.whereOf(s, r.from), r.team), k = r.team === 1 ? 1 : 0;
      if (k ? p.phi <= 0 : p.phi >= 0) wrong++;
      if (!p.off) phi[k].push(Math.abs(p.phi / DEG));
    }
  }
  const spread = (a) => Math.max(...a) - Math.min(...a);
  assert.ok(seen.size >= 10, 'traffic in 40 s: ' + seen.size);
  assert.equal(wrong, 0, 'none in the wrong half');
  for (const k of [0, 1]) assert.ok(phi[k].length >= 3 && spread(phi[k]) >= 10, (k ? 'red' : 'blue') + '\'s stations spread: ' + phi[k].map((x) => x.toFixed(0)).join(' '));
  console.log('     ' + seen.size + ' lines; blue ' + Math.min(...phi[0]).toFixed(0) + '-' + Math.max(...phi[0]).toFixed(0) + ', red ' + Math.min(...phi[1]).toFixed(0) + '-' + Math.max(...phi[1]).toFixed(0) + ' degrees off the middle');
});

ok('the page\'s radio: a speaker a side, each given the route; the halves off, one speaker in both ears; the panel draws it', () => {
  const c = fs.readFileSync(base + 'comms-ui.js', 'utf8'), v = fs.readFileSync(base + 'radio-voice.js', 'utf8'), l = fs.readFileSync(base + 'voice-live.js', 'utf8');
  assert.match(c, /speakers=\[speaker,new CinderRadioVoice\.Speaker\(/, 'two speakers');
  assert.match(c, /for\(const sp of speakers\)sp\.route=RE\.route/, 'each given the route');
  assert.match(c, /const laneOf=\(team: any\)=>splitOn\(\)&&team===1\?1:0;|const laneOf=\(team\s*\)=>splitOn\(\)&&team===1\?1:0;/, 'a side\'s lane, one lane with the halves off');
  assert.match(c, /place:two\?\{team:pick\.team,from:pick\.from\}:undefined/, 'placed only with the halves on');
  for (const [name, src] of [['radio-voice', v], ['voice-live', l]]) assert.match(src, /route\?/, name + ' asks its route');
  const p = fs.readFileSync(base + 'sound-settings.js', 'utf8');
  for (const k of ['radioSplit', 'radioLeft', 'radioPlace', 'radioFar', 'radioLevel']) assert.match(p, new RegExp('data-k="' + k + '"'), 'the panel has ' + k);
  assert.match(fs.readFileSync(base + 'index.html', 'utf8'), /src="radio-ears\.js"><\/script><script src="comms-ui\.js"/, 'the ears load before the radio');
});

console.log(pass + ' checks passed');

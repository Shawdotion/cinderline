/* Its voice 7.333: the halter's rotors and what it does on a head, as sound. Shape and direction.
   node tests/test-voice-7333.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HL = S.halterModel, V = S.halterVoices, HV = HL.voice, KH = S.droneModel.kinds.halter, sr = 48000;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'rural', squads: 2, mapSize: 480,
  armour: 'full', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); return new S(seed || 7); };
const rms = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / (b - a)); };
const dB = (r) => 20 * Math.log10(r);
/* how much of x is at f (Goertzel), over [a, b) */
const lineAt = (x, a, b, f) => { const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = a; i < b; i++) { const s0 = x[i] * (.5 - .5 * Math.cos(2 * Math.PI * (i - a) / (b - a))) + c * s1 - s2; s2 = s1; s1 = s0; } return Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)) / (b - a); };
const strongest = (x, a, b, lo, hi, step) => { let best = lo, m = 0; for (let f = lo; f <= hi; f += step) { const v = lineAt(x, a, b, f); if (v > m) { m = v; best = f; } } return best; };
const fly = (K, secs, rpm, air) => { const out = new Float32Array(Math.round(sr * secs)); for (let i = 0; i < out.length; i += 128) K.run(out.subarray(i, i + 128), Math.min(128, out.length - i), rpm, air); return out; };

test('the rotors keep their own law: the cube of their speed, and the air over it under that', () => {
  const at = (rpm, air) => rms(fly(new V.Rotors(sr, 7), 2, rpm, air), sr, 2 * sr);
  const hover = at(11690, 0), twice = at(23380, 0), half = at(5845, 0), fall = at(2600, 26);
  console.log('  hover ' + hover.toFixed(3) + ' rms; at twice the speed ' + dB(twice / hover).toFixed(1) + ' dB (the law ' + dB(V.Rotors.rel(23380, 0)).toFixed(1) + '), at half ' + dB(half / hover).toFixed(1) +
    ' (' + dB(V.Rotors.rel(5845, 0)).toFixed(1) + '); falling at 26 m/s with its rotors at 2600: ' + dB(fall / hover).toFixed(1) + ' (' + dB(V.Rotors.rel(2600, 26)).toFixed(1) + ')');
  assert(Math.abs(dB(hover / .1)) < 2, 'the hover is the reference');
  assert(Math.abs(dB(twice / hover) - 18.06) < 2.5 && Math.abs(dB(half / hover) + 18.06) < 2.5, 'the cube of the speed');
  assert(dB(fall / hover) < -22 && Math.abs(dB(fall / hover) - dB(V.Rotors.rel(2600, 26))) < 4, 'falling: the air, far under the hover');
});

test('blade passing is where the flight puts it', () => {
  const a = fly(new V.Rotors(sr, 7), 2, 11690, 0), b = fly(new V.Rotors(sr, 7), 2, 17535, 0);
  const fa = strongest(a, sr, 2 * sr, 450, 1000, 2), fb = strongest(b, sr, 2 * sr, 450, 1000, 2);
  console.log('  blade passing at the hover ' + fa + ' Hz (3 x ' + (11690 / 60).toFixed(1) + '; this set of rotors is trimmed a little fast), half as fast again ' + fb + ' Hz');
  assert(Math.abs(fa - 584.5) < 14 && Math.abs(fb - 876.7) < 20, 'three blades a turn');
});

test('the class stands alone (its own text is the page\'s worklet), and a seed makes a take', () => {
  const Alone = new Function(V.Rotors.toString() + ';return HalterRotors;')();
  const x = fly(new Alone(sr, 5), .5, 14000, 12), y = fly(new V.Rotors(sr, 5), .5, 14000, 12), z = fly(new V.Rotors(sr, 6), .5, 14000, 12);
  let same = true, other = false; for (let i = 0; i < x.length; i++) { assert(Number.isFinite(x[i])); if (x[i] !== y[i]) same = false; if (y[i] !== z[i]) other = true; }
  assert(same && other, 'the same seed the same samples, another seed another rotor');
  /* stopped and still: nothing, and no work */
  const q = fly(new V.Rotors(sr, 5), 1, 0, 0); assert(rms(q, sr / 2, sr) === 0, 'silent when stopped');
});

test('the men hear it by the same law, and it keeps its thrust under what they would hear', () => {
  const d = (loud, v) => ({ loud, vx: 0, vy: 0, vz: -(v || 0) });
  const hover = KH.range(d(1)), flare = KH.range(d(4.5)), fall = KH.range(d(.05, 26));
  console.log('  heard to ' + hover.toFixed(0) + ' m in the hover, ' + flare.toFixed(0) + ' m stopping itself with 4.5 weights, ' + fall.toFixed(1) + ' m falling at 26 m/s; from 210 m it may use ' + HL.hushThrust(210).toFixed(2) + ' weights unheard');
  assert.equal(Math.round(hover), KH.hear);
  assert(flare > hover * 8 && flare < hover * 11, '30 dB for ten times the thrust');
  assert(fall < 12, 'falling, it is heard only from under it');
  assert(Math.abs(KH.range(d(HL.hushThrust(210))) - 210) < 1, 'its hush is the same law turned round');
  assert(Math.abs(S.halterLevel(d(1)) - KH.noise) < .01 && Math.abs(S.halterLevel(d(10)) - KH.noise - 30) < .2, 'its level at a metre');
});

test('what it does on a head: every sound is made, the same for a seed, and a burr sags where the bone is hard', () => {
  for (const k of Object.keys(V.MAKE)) {
    const a = V.MAKE[k](sr, 11, {}), b = V.MAKE[k](sr, 11, {}), c = V.MAKE[k](sr, 12, {});
    let same = true, other = false, pk = 0; for (let i = 0; i < a.length; i++) { assert(Number.isFinite(a[i]), k); if (a[i] !== b[i]) same = false; if (a[i] !== c[i]) other = true; pk = Math.max(pk, Math.abs(a[i])); }
    assert(same && other && pk > .5 && pk <= .91 && rms(a, 0, a.length) > .005, k);
    assert(HV.level[k] > 40 && HV.level[k] < 90, k + ' has its level');
  }
  /* the burr's flutes: six a turn. In the outer table, in the layer between, and free as it comes through */
  const dur = 11.7, x = V.MAKE.drill(sr, 11, { dur }), tA = .9, tC = dur * .62, w = (t0, t1) => strongest(x, Math.round(t0 * sr), Math.round(t1 * sr), 2200, 4300, 20);
  const hard = w(tA + .5, tA + tC * .4), mid = w(tA + .12 + tC * .44, tA + .12 + tC * .6), hard2 = w(tA + .12 + tC * .66, tA + tC - .1);
  console.log('  the burr\'s flutes pass at ' + hard + ' Hz in the outer table, ' + mid + ' Hz in the layer between, ' + hard2 + ' Hz in the inner (4000 Hz free)');
  assert(mid > hard + 250 && mid > hard2 + 250 && hard < 3300 && mid < 4000, 'it sags by its load');
});

test('the seating has its timetable, and the men near enough hear it: a mate looks, and the drill wears on him', () => {
  const N = HL.install, plan = S.halterSeatPlan(['crown', 'templeL', 'nape']);
  assert.equal(plan.length, 3); assert.deepEqual(plan.map((p) => p.bone), [true, true, false]);
  assert(Math.abs(plan.reduce((a, p) => a + p.dur, 0) - N.seat * (1 + N.seatMore * 2)) < 1e-9, 'the install\'s own time, shared');
  const s = battle({}, 7); s.step(1 / 30);
  const men = s.units.filter((u) => u.team === 0 && u.alive && !u.vehicle);
  const u = men[0], near = men[1], far = men[2];
  near.x = u.x + 9; near.y = u.y; far.x = u.x; far.y = u.y + (u.y < s.map.h / 2 ? 260 : -260);
  const d = s.halterLaunch(1, { x: u.x, y: u.y }); d.state = 'ON'; d.on = u.id; u.halter = d.id; d.quiet = true;
  d.inst = { phase: 'SEAT', t: 2, held: true, sites: ['templeL', 'templeR', 'nape'], most: .8, seat: 1, shake: 0, helmet: null };
  d.bare = true;
  const snd = S.halterSounding(d); assert.equal(snd.kind, 'drill'); assert.equal(snd.level, HV.level.drill);
  const pn = s.ensurePerson(near), pf = s.ensurePerson(far), n0 = pn.stress || 0, f0 = pf.stress || 0;
  for (let k = 0; k < 12; k++) s.halterHeardStep();
  console.log('  the burr at ' + snd.level + ' dB at a metre: the mate 9 m off has heard it (' + JSON.stringify(near.halterHeard && near.halterHeard.kind) + '), his stress ' + n0.toFixed(3) + ' -> ' + pn.stress.toFixed(3) + ' in 6 s; the man 260 m off has not');
  assert(near.halterHeard && near.halterHeard.of === d.id && near._stim && near._stim.kind === 'halter', 'heard, and his eyes go there');
  assert(pn.stress > n0 + .005, 'it wears on him');
  assert(!far.halterHeard && (pf.stress || 0) === f0, 'out of its range it is nothing');
  /* under a helmet it is quieter; the screw at the nape is quieter than the burr */
  d.inst.helmet = 'highcut'; d.bare = false; assert.equal(S.halterSounding(d).level, HV.level.drill - HV.under);
  d.inst.t = S.halterSeatPlan(d.inst.sites)[2].t0 + 1; assert.equal(S.halterSounding(d).kind, 'drive');
});

test('the works knows its own: the side whose halter is on a man does not choose him to fire at; his own side sees him as before', () => {
  const s = battle({}, 7); s.step(1 / 30);
  const u = s.units.find((m) => m.team === 0 && m.alive && !m.vehicle), mate = s.units.find((m) => m.team === 0 && m.alive && !m.vehicle && m !== u), foe = s.units.find((m) => m.team === 1 && m.alive && !m.vehicle);
  assert.equal(S.halterOwn(s, foe, u), false, 'no halter on him: a target like any other');
  const d = s.halterLaunch(1, { x: u.x, y: u.y }); d.state = 'ON'; d.on = u.id; u.halter = d.id; s.drones.halterStats = s.drones.halterStats || {};
  assert.equal(S.halterOwn(s, foe, u), true); assert.equal(S.halterOwn(s, mate, u), false);
  const chosen = s.selectTarget(foe, [u]);
  console.log('  a halter of side 1 on him: to side 1 he is its own (' + S.halterOwn(s, foe, u) + '), and shown him alone it chooses ' + (chosen ? 'man ' + chosen.id : 'nobody'));
  assert(chosen !== u, 'not chosen');
  u.halter = null; u.haltered = { by: 1, outcome: 'dud' }; assert.equal(S.halterOwn(s, foe, u), true, 'held for the works: still its own');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' of ' + tests.length + ' FAILED' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

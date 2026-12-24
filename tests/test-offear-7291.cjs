/* Off his ears 7.291: a crewman's helmet off his head, and on again, by his hands; its earphones heard from his lap.
   Shape and direction:
   - his hands take it off (headset.js S.helmetAct): it is on his ears until the end of the lift and off from then, its
     cups with it (the world open to him: no protector), and he is off his crew's intercom: no fire command is given
     (the gunner's own), until it is on again; a word while his hands are at it stops them and leaves it as it was
   - his own call is to wear it: given back his own call, he puts it on when his hands are free; never a driver's hands
     off his controls while the hull moves
   - from his lap its earphones give k^2 V / (4 pi r): 12 dB an octave below f0, a big cup more than an earphone on the
     ear, and the hull's diffuse field over the direct only in a closed hull
   - the page: the seat's intercom and the net's voice go into his earphones (seat-intercom.js SI.earIn), the leak made as
     an IIR filter, the line over the view and 3 in the seat, his head drawn bare
   node tests/test-offear-7291.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, CIx = CinderCrewIntercom, HS = S.headsetModel;
const tests = []; const test = (n, f) => tests.push([n, f]);

S.settings = { mode: 'battle', mapSize: 240, biome: 'summer', seed: 5, factions: ['federation', 'coalition'], armour: 'full' };
const sim = new S(5);
for (let i = 0; i < 20; i++) sim.step(.1);
const v = sim.vehicles.find((x) => x.team === 0 && CIx.hasIntercom(sim, x) && sim.vehicleClass(x).key === 'tank');
const manOf = (st) => sim.unitById(sim.stationCrew(v, st).unitId);
const step = (secs) => { const t = sim.time + secs; while (sim.time < t - 1e-9) sim.step(.1); };
const freeHands = (u) => { for (let k = 0; k < 400 && u.hands; k++) sim.step(.1); };

test('his hands take it off: on his ears to the end of the lift, then off, its cups with it, and he is off the loop', () => {
  const g = manOf('Gunner'); freeHands(g);
  assert.ok(!S.headsetOff(g, sim.time) && S.earProtectorSpec(g, sim), 'on, with cups, to begin with');
  const r = sim.playerHelmet(g, 'off');
  assert.ok(r.ok && g.hands && g.hands.act === 'doff', 'his hands at it: ' + JSON.stringify(r));
  const lift = g.hands.steps.find((s) => s.ph === 'lift');
  assert.ok(Math.abs(g.helm.t - lift.t1) < 1e-9, 'off from the end of the lift');
  while (sim.time + .1 < g.helm.t) { sim.step(.1); assert.ok(!S.headsetOff(g, sim.time), 'still on his ears at ' + sim.time.toFixed(1)); }
  step(.3);
  assert.ok(S.headsetOff(g, sim.time) && !S.earProtectorSpec(g, sim), 'off his ears, and his cups with it');
  assert.equal(CIx.man(sim, v, 'Gunner'), null, 'off the loop');
  const T = sim.units.find((x) => x.team === 1 && x.alive); v.ic.fc = null;
  assert.equal(sim.crewFireHold(v, T), false, 'no fire command to wait for: the gunner\'s own');
  assert.equal(v.ic.fc.state, 'open');
  v.ic.fc = null;
});

test('a word while his hands are at it leaves it as it was; his own call puts it back on', () => {
  const g = manOf('Gunner'); freeHands(g);
  assert.ok(sim.playerHelmet(g, 'on').ok && g.hands && g.hands.act === 'don');
  step(.3);
  const r = sim.playerHelmet(g, 'toggle');
  assert.ok(r.ok && !g.hands && S.headsetOff(g, sim.time) && g.helm.told, 'stopped, and still off: ' + JSON.stringify(r));
  step(3); assert.ok(S.headsetOff(g, sim.time), 'kept off, as told');
  sim.playerHelmet(g, 'own');
  for (let k = 0; k < 600 && S.headsetOff(g, sim.time); k++) sim.step(.1);
  assert.ok(!S.headsetOff(g, sim.time) && S.earProtectorSpec(g, sim) && CIx.man(sim, v, 'Gunner'), 'on again by his own call, on the loop');
  const d = manOf('Driver'), was = v.speedNow; v.speedNow = 3; freeHands(d);
  assert.equal(sim.playerHelmet(d, 'off').ok, false, 'not a driver\'s hands off his controls while the hull moves');
  v.speedNow = was;
});

test('from his lap: k^2 V / 4 pi r, 12 dB an octave below f0, a big cup more than an earphone, the hull\'s field inside only', () => {
  const c1 = HS.leakDb('crewhelm', true, 1000), c2 = HS.leakDb('crewhelm', true, 2000), p1 = HS.leakDb('padded', true, 1000);
  assert.ok(Math.abs(c2 - c1 - 12) < 1, 'an octave up: +' + (c2 - c1).toFixed(1) + ' dB');
  assert.ok(c1 < -20 && p1 < c1 - 10, 'faint, and fainter from a small earphone: ' + c1.toFixed(1) + ', ' + p1.toFixed(1));
  const L = HS.leakOf('padded', true), O = HS.leakOf('padded', false);
  assert.ok(L.f0 > 15000 && O.wet === 0 && L.wet > 1, 'f0 ' + L.f0.toFixed(0) + ' Hz; the hull\'s field ' + L.wet.toFixed(2) + ' inside, none outside');
});

test('the page: earphones the seat\'s lines go into, the leak an IIR filter, 3 in the seat, his head bare', () => {
  const rd = (f) => fs.readFileSync(path.join(TREE, f), 'utf8');
  const si = rd('seat-intercom.js'), cu = rd('comms-ui.js'), pv = rd('pov.js'), gw = rd('gl-world.js'), ss = rd('soundscape.js');
  assert.ok(/bus\.connect\(SI\.earIn\(A\.ac\)\)/.test(si) && /createIIRFilter/.test(si) && /createConvolver/.test(si), 'the seat\'s speaker into the earphones; the leak');
  assert.ok(/'Digit' \+ earKey\(\)/.test(si) && /playerHelmet\(u, 'toggle'\)/.test(si) && /playerHelmet\(lastMan, 'own'\)/.test(si), 'its key in the seat; his own call when the view leaves');
  assert.ok(/SIx\.earIn\(ac\)/.test(cu), 'the net\'s voice into his earphones');
  /* his head bare where it is decided: a crewman's crew dress sets his head after the dress does (a check on the first
     alone passed while every crewman was still drawn in his helmet) */
  assert.ok(/helmLine/.test(pv) && /d\.head=helmOff\(u\)\?'bare'/.test(gw) && /SI\.man\(sim\)/.test(ss), 'the line over the view, his head bare, the world under his cups');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(tests.length - failed + '/' + tests.length);
process.exit(failed ? 1 : 0);

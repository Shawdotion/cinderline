/* The panel (7.149): the 172's instruments read what their own machines make of the aeroplane. Shapes and directions:
   the air round the fuselage is the panel method's (checked on a sphere against the exact answer), and beside the nose
   it is faster than the free air; the airspeed indicator reads its calibrated airspeed from the pressures its tubes
   meet, low where the wing's lift is high; over a flight from the ramp the attitude gyro comes up tumbled and erects,
   the VSI follows the climb a few seconds late, the alternator cannot carry the load at an idle taxi (the handbook's own
   note) and the oil warms; the drawn panel is the handbook's (every instrument, its needles posed from the readings).
   node tests/test-panel-7149.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const W = CinderWings, IN = CinderPlaneInstruments, AIR = CinderAir, DEG = Math.PI / 180, KT = 0.514444, FT = 0.3048;
const f0 = (v, n) => Number(v).toFixed(n == null ? 0 : n);
const casOf = (b) => { const a = AIR.at(0, 0), M = b.tas / a.a, qc = a.p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)); };

test('the air round the shape: the panel method within 1 % of a sphere\'s exact answer; beside the 172\'s nose the air is faster than the free air', () => {
  const P = IN.panel, surf = (x, th) => { const r = Math.sqrt(Math.max(1e-6, 1 - x * x)); return [x, r * Math.sin(th), r * Math.cos(th)]; };
  const xs = []; for (let i = 0; i <= 30; i++) xs.push(Math.cos(i / 30 * Math.PI) * 0.9999);
  const pans = P.panelsOf(surf, xs, 14), [sig] = P.solvePanels(pans, [[-1, 0, 0]], 1);
  const eq = pans.map((p, i) => ({ i, d: Math.abs(p.c[0]) + Math.abs(p.c[1]) })).sort((a, b) => a.d - b.d)[0].i;
  const v = P.skinSpeed(pans, sig, [-1, 0, 0], 1, eq), cp = 1 - (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
  const g = IN.geoOf({ mark: 'c172rg' });
  say('sphere at its equator: Cp', f0(cp, 3), '(exact -1.25);', g.panels, 'panels on the 172: at its static ports Cp', f0(g.cpNose, 3), 'in the air from ahead');
  assert.ok(Math.abs(cp + 1.25) < 0.0125, 'the sphere');
  assert.ok(g.cpNose < 0 && g.cpNose > -0.5, 'the air beside the nose is faster than the free air, not wildly');
});

test('the airspeed indicator: its calibrated airspeed from its own tubes, low at a high lift and nearer at a low one', () => {
  const sim = { time: 0, map: { w: 2000, h: 2000 }, heightAt: () => 0 }, rows = [];
  for (const [kt, al] of [[52, 13 * DEG], [70, 6 * DEG], [100, 1.5 * DEG]]) {
    const V = kt * KT, b = W.body('c172rg', { x: 1000, y: 1000, z: 300, angle: 0, pitch: al, vx: V * Math.cos(al) * 0 + V, vy: 0, vz: 0 });
    CinderC172.loadout(b, { front: 170, gal: 40 });
    b.ctl[W.CH.gear] = 1; b.ctl[W.CH.throttle] = 0.2;
    W.step(b, { sim, controls: {} }, 1 / 120);
    const rec = { mark: 'c172rg', b, hands: { master: 1, mags: 0, cowl: 1, throttle: 0, flap: 0, gear: 1, trim: 0 }, p: {} };
    IN.make(sim, rec);
    const CL = b.ring[2 * ((b.ringI - 1 + W.RING) % W.RING) + 1];
    rows.push({ kt, CL, cas: casOf(b) / KT, ias: rec.ins.cas / KT, cp: rec.ins.cpS, loss: rec.ins.pitLoss, ang: rec.ins.pitAng / DEG });
  }
  for (const r of rows) say('CAS', f0(r.cas, 1), 'kt at C_L', f0(r.CL, 2), ': reads', f0(r.ias, 1), 'kt (port Cp', f0(r.cp, 3) + '; the pitot meets the air at', f0(r.ang, 1), 'deg, loses', f0(r.loss * 100, 1) + ' %)');
  assert.ok(rows[0].ias < rows[0].cas, 'near the stall it reads low (the wing slows the air at its ports)');
  assert.ok(rows[0].ias - rows[0].cas < rows[2].ias - rows[2].cas, 'and the error rises with the speed as the lift falls');
  assert.ok(rows.every((r) => Math.abs(r.ias - r.cas) < 8), 'within a few knots everywhere');
});

test('over a flight from the ramp: the gyro erects, the VSI lags the climb, the alternator cannot carry an idle taxi, the oil warms', () => {
  const S = CinderSim.Simulation;
  S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}));
  const sim = new S(4), rec = sim.planes[0];
  let tumble = 0, upright = null, lowV = false, oil0 = null, oil1 = 0, vsiErr = [], rotate = null, lastIas = 0;
  for (let i = 0; i < 330 * 30 && !rec.crashed; i++) {
    sim.step(1 / 30);
    const ins = rec.ins, st = rec.pilot; if (!ins || !st) continue;
    const d = IN.dial(rec), E = W.eulerOf(rec.b);
    if (st.phase === 'start' && ins.ai.w < 0.1) tumble = Math.max(tumble, Math.abs(d.bank));
    if (st.phase === 'takeoff' && upright == null) upright = Math.hypot(d.bank - E.phi, d.pitch - E.theta) / DEG;
    if (ins.lowV && st.phase === 'taxi') lowV = true;
    if (oil0 == null && d.rpm > 400) oil0 = d.oilF;
    oil1 = d.oilF;
    if (st.phase === 'takeoff' && rec.p.onGround && rotate == null && rec.b.q > 0.05) rotate = lastIas;
    lastIas = d.kias;
    /* (in the steady climb: the true rate settled for ten seconds) */
    if (st.phase === 'circuit' && st.legName === 'upwind' && sim.time - st.since > 10) vsiErr.push(Math.abs(d.vsiFpm - rec.p.vz / FT * 60) / Math.max(200, Math.abs(rec.p.vz / FT * 60)));
  }
  const ve = vsiErr.length ? vsiErr.reduce((a, b) => a + b, 0) / vsiErr.length : 1;
  say('gyro at rest leans', f0(tumble / DEG, 1), 'deg; by the take-off', f0(upright, 1), 'deg from the true attitude; VSI in the steady climb off by', f0(ve * 100, 1), '% on average;');
  say('LOW VOLTAGE at an idle taxi:', lowV, '; oil', f0(oil0), 'F at the start,', f0(oil1), 'F after the climb; rotated at', rotate == null ? '-' : f0(rotate, 1), 'KIAS by its indicator');
  assert.ok(tumble > 10 * DEG && upright != null && upright < 4, 'tumbled at rest, erect by the take-off');
  assert.ok(ve < 0.15, 'the VSI within 15 % in a settled climb');
  assert.ok(lowV && oil1 > oil0 + 15, 'the alternator short at an idle taxi; the oil warming');
});

test('the drawn panel: every instrument of the handbook\'s figure built, its needles posed from the readings', () => {
  for (const f of ['air-models.js', 'c172-model.js']) vm.runInThisContext(fs.readFileSync(path.join(GAME, f), 'utf8'), { filename: f });
  globalThis.document = globalThis.document || {};
  vm.runInThisContext(fs.readFileSync(path.join(GAME, 'c172-cockpit.js'), 'utf8'), { filename: 'c172-cockpit.js' });
  const CK = CinderC172Cockpit, md = CK.build(), names = md.parts.map((p) => p.name);
  const want = ['asiNeedle', 'aiCard', 'altLong', 'altShort', 'alt10k', 'tcPlane', 'tcBall', 'dgCard', 'vsiNeedle', 'mpNeedle', 'tachNeedle', 'fuelPNeedle', 'suctionNeedle', 'egtNeedle',
    'fuelLNeedle', 'fuelRNeedle', 'ampsNeedle', 'oilPNeedle', 'oilTNeedle', 'chtNeedle', 'yokeL', 'yokeR', 'throttle', 'flapLever', 'gearLever', 'trimWheel', 'pedLL', 'pedRR'];
  const missing = want.filter((n) => !names.includes(n));
  say(md.body.i.length / 3, 'triangles in the panel itself,', md.parts.length, 'moving parts;', Object.keys(CK.INS).length, 'round instruments');
  assert.deepEqual(missing, []);
  /* the airspeed needle: at 0 kt straight up, at 100 kt past half way round, at 164 the red line, clockwise */
  const L = CK.LAW;
  assert.ok(L.asi(0) === 0 && L.asi(100) > Math.PI * 0.8 && L.asi(164) > L.asi(145) && L.vsi(0) < 0 && L.vsi(1000) > L.vsi(0));
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;

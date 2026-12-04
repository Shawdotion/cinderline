/* Flown in 7.107: every aircraft of parts flown by its forces through the whole of its flight, its pilot's hands on the
   approach, the landing, the take-off and the hover. Shape and direction, not particular numbers:
   - the ground's cushion: an H-60 hovering on its wheels needs less power than a metre up, and that less than at 30 m
   - a transport in a battle is flown down by its pilot: a hover over the spot, then down onto its wheels at a sink its
     gear takes routinely, near the spot; and up again by hand onto its way out
   - the hands are the man's: the best pilot holds his hover tighter and puts down nearer his spot than an untrained one
   - one rule judges every touchdown: the wheels take a firm one and give way under a heavy one; rolled past its angle
     it rolls over; nose high and fast, its tail strikes first and it flies again
   - switched off, every aircraft flies as it did in 7.101
   node tests/test-flown-7107.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, FL = CinderFlight, RP = CinderRotorPilot, FM = S.rotorFlownModel, RT = S.rotorModel, TY = CinderRotors.TYPES;
const tests = []; const test = (n, f) => tests.push([n, f]);
const DEG = Math.PI / 180;

/* a battle cheap to step: the barge's town with its night left out (as test-pristan-710) */
function battle(seed) {
  const was = S.lifeModel.on; S.lifeModel.on = false;
  try { S.settings = JSON.parse(JSON.stringify(S.pristanSettings({ mission: 'barge', trade: 'seal', seed }))); const s = new S(seed); s.setAutoplay(true); return s; }
  finally { S.lifeModel.on = was; }
}
/* TEST BED (no player sees it): flat open ground, nothing standing, no air moving, for the pilots' spread */
const bed = seed => ({ map: { w: 4000, h: 4000 }, heightAt: () => 0, rotorTopNear: () => 0, weather: 'CLEAR', operationSeed: seed, time: 0, tick: 0,
  constructor: { rotorModel: RT }, timeOfDay: 'day', ambientLight: () => 1, wind: null, rotorSay() {}, rotorGround(h) { h.state = 'DOWN'; }, waterDepth: () => 0 });
function bedLanding(skill, k) {
  const sim = bed(500 + k), T = TY.h60, spot = { x: 2000, y: 2000 }, dt = 1 / 30;
  const h = { id: 'rotor-' + (k + 1), kind: 'h60', type: T, team: 0, x: 1100, y: 2000, h: 25, angle: 0, speed: 50, vz: 0, pitch: 0, roll: 0, skill, power: 1,
    state: 'ENROUTE', then: 'land', lz: spot, route: [{ x: 1500, y: 2000, h: 25 }], task: 'insert', log: [], hand: null, ap: null, apRounds: 0, takeoff: null, men: [], crew: [] };
  const drift = [];
  for (let i = 0; i < 9000; i++) {
    sim.time = i * dt;
    if (h.route.length) { const wp = h.route[0], d = RP.fly(sim, h, wp, T.cruise, dt, wp.h); if (d < Math.max(30, h.speed * 1.4)) h.route.shift(); continue; }
    const r = RP.land(sim, h, dt);
    if (h.ap && (h.ap.phase === 'SET' || h.ap.phase === 'DOWN')) drift.push([h.x, h.y]);
    if (r === 'down' || r === 'crash') break;
  }
  const mx = drift.reduce((a, p) => a + p[0], 0) / drift.length, my = drift.reduce((a, p) => a + p[1], 0) / drift.length;
  return { miss: Math.hypot(h.x - spot.x, h.y - spot.y), drift: Math.sqrt(drift.reduce((a, p) => a + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / drift.length), down: h.state !== 'DOWN' };
}
/* a hover held over a point at 10 m for 40 s on the same bed: its drift over the last 25 s (m, the spread of where it was) */
function bedHover(skill, k) {
  const sim = bed(900 + k), T = TY.h60, at = { x: 2000, y: 2000 }, dt = 1 / 30;
  const h = { id: 'rotor-' + (k + 1), kind: 'h60', type: T, team: 0, x: 1700, y: 2000, h: 20, angle: 0, speed: 20, vz: 0, pitch: 0, roll: 0, skill, power: 1,
    state: 'HOVER', route: [], task: 'hover', log: [], hand: null, ap: null, apRounds: 0, takeoff: null, men: [], crew: [] };
  const P = [];
  for (let i = 0; i < 70 * 30; i++) { sim.time = i * dt; const held = RP.hoverAt(sim, h, at, 10, 0, dt); if (held && sim.time > 45) P.push([h.x, h.y, h.h]); }
  const mx = P.reduce((a, p) => a + p[0], 0) / P.length, my = P.reduce((a, p) => a + p[1], 0) / P.length;
  return Math.sqrt(P.reduce((a, p) => a + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / P.length);
}
const median = a => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };

test('the ground\'s cushion: an H-60 hovers on its wheels on less power than a metre up, and that on less than at 30 m', () => {
  const Sp = FL.ROTOR.h60, T = Sp.mass * 9.81, U = [0, 0, 1], v = [0, 0, 0], hub = TY.h60.rotorZ[0];
  const P = h => FL.powerFor(Sp, T, U, v, 1.225, h + hub), clear = FL.powerFor(Sp, T, U, v, 1.225);
  console.log('  hover power: wheels ' + (P(0) / 1e3).toFixed(0) + ' kW, 1 m ' + (P(1) / 1e3).toFixed(0) + ', 30 m ' + (P(30) / 1e3).toFixed(0) + ', clear ' + (clear / 1e3).toFixed(0));
  assert(P(0) < P(1) && P(1) < P(30) && P(30) <= clear, 'the cushion grows toward the ground');
  assert(P(0) / clear > .6 && P(0) / clear < .8, 'on its wheels a fifth to two fifths less: ' + (P(0) / clear).toFixed(2));
  assert(P(30) / clear > .99, 'at 30 m all but clear of it');
});

test('a transport in a battle is flown down by its pilot, onto its wheels near the spot, and up again by hand', () => {
  const s = battle(12), spot = s.rotorSpot({ x: 964, y: 632 }, TY.h60, 150);
  assert(spot, 'a spot clear for the rotor');
  const h = s.rotorMake('h60', 0, { x: 1700, y: spot.y, h: 25, angle: Math.PI, speed: 45, state: 'WAITING', callsign: 'SUPER 61', skill: .8 });
  s.rotorFly(h, [{ x: spot.x + 400, y: spot.y }], 'land', { lz: spot, task: 'insert' });
  const phases = new Set(), n0 = FM.stats.list.length;
  for (let i = 0; i < 150 * 30 && h.state !== 'LANDED'; i++) { s.step(1 / 30); if (h.ap) phases.add(h.ap.phase); if (h.state === 'DOWN') break; }
  assert.equal(h.state, 'LANDED', 'on the ground by ' + s.time.toFixed(0) + ' s: ' + h.state);
  assert(h.fm && h.fm.owner === h && h.fm.landed, 'flown by its forces and standing on its wheels');
  assert(phases.has('IN') && phases.has('SET') && phases.has('DOWN'), 'the approach, the hover over the spot, the descent: ' + [...phases].join(' '));
  const td = FM.stats.list.slice(n0).pop();
  console.log('  touchdown ' + td.vz + ' m/s down, ' + td.vh + ' along, ' + td.miss + ' m from the spot');
  assert(td && td.vz < FM.gear.h60[0] && td.how === 'ok', 'a sink its wheels take routinely: ' + JSON.stringify(td));
  assert(Math.hypot(h.x - spot.x, h.y - spot.y) < 1.5, 'near the spot');
  s.rotorLift(h, [{ x: spot.x + 600, y: spot.y }], 'out', { task: 'out' });
  const h0 = h.h;
  for (let i = 0; i < 40 * 30 && h.state === 'LIFTING'; i++) s.step(1 / 30);
  assert(h.state === 'ENROUTE' && h.h > h0 + 10 && h.speed > 8, 'up and away by hand: ' + h.state + ' at ' + h.h.toFixed(1) + ' m, ' + h.speed.toFixed(1) + ' m/s');
});

test('the hands are the man\'s: the best hold the hover tighter and put down nearer the spot than the untrained', () => {
  const run = sk => { const R = []; for (let k = 0; k < 8; k++) R.push({ ...bedLanding(sk, Math.round(sk * 100) + k), drift: bedHover(sk, Math.round(sk * 100) + k) }); return R; };
  const raw = run(.05), best = run(.95);
  const m = R => ({ miss: median(R.map(r => r.miss)), drift: median(R.map(r => r.drift)) });
  const a = m(raw), b = m(best);
  console.log('  untrained: ' + a.miss.toFixed(2) + ' m off the spot, a held hover wandering ' + a.drift.toFixed(2) + ' m; the best: ' + b.miss.toFixed(2) + ' m, ' + b.drift.toFixed(2) + ' m');
  assert(raw.concat(best).every(r => r.down), 'every one of them got down');
  assert(b.miss < a.miss && b.drift < a.drift, 'nearer, and steadier over the spot');
});

test('one rule judges every touchdown: the wheels take a firm one, give way under a heavy one; rolled, it goes over; nose high, the tail first', () => {
  const s = battle(13), spot = { x: 964, y: 632 };
  const judge = (touch) => {
    const h = s.rotorMake('h60', 0, { x: spot.x, y: spot.y, h: 0, speed: 0, state: 'LANDED', callsign: 'T' });
    const F = FL.rotorState(s, h); F.touch = { vz: 0, vh: 0, side: 0, roll: 0, pitch: 0, tilt: 0, t: s.time, ...touch };
    return { r: RP.touchdown(s, h, F), state: h.state, hard: h.hardLandings || 0 };
  };
  assert.equal(judge({ vz: .4 }).r, 'ok', 'a gentle one');
  const firm = judge({ vz: 4 });
  assert(firm.r === 'hard' && firm.state === 'LANDED' && firm.hard === 1, 'over its routine sink and under its limit: a hard landing it flies away from');
  assert.equal(judge({ vz: 7 }).state, 'DOWN', 'past its gear\'s limit: a wreck');
  assert.equal(judge({ vz: .5, roll: 16 * DEG }).state, 'DOWN', 'rolled past its angle: over');
  assert.equal(judge({ vz: .5, vh: 4, side: 3.5 }).state, 'DOWN', 'sliding across its nose: a tyre digs in');
  const tail = judge({ vz: .6, vh: 9, side: .2, pitch: 18 * DEG });
  assert(tail.r === 'hard' && tail.state === 'LANDED', 'nose high and fast: the tail strikes first, and it flies again');
});

test('switched off, every aircraft flies as it did in 7.101: no transport flown by the forces, its landing timed by the old law', () => {
  const was = FM.on; FM.on = false;
  try {
    const s = battle(12), spot = { x: 964, y: 632 };
    const h = s.rotorMake('h60', 0, { x: 1700, y: 632, h: 25, angle: Math.PI, speed: 45, state: 'WAITING', callsign: 'SUPER 61', skill: .8 });
    s.rotorFly(h, [{ x: spot.x + 400, y: 632 }], 'land', { lz: spot, task: 'insert' });
    for (let i = 0; i < 60 * 30 && h.state !== 'LANDED'; i++) s.step(1 / 30);
    assert(!h.fm && !h.ap && !h.hand, 'flown as before, with no flight state');
    assert.equal(h.state, 'LANDED');
  } finally { FM.on = was; }
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

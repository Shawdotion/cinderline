/* One fleet 7.194: every helicopter in a battle is one of the battle's own aircraft of parts, and the tilt-rotor is one of
   them. Shape and direction, not numbers.
   - the tilt-rotor's two hubs stand off its centre line: the look, the blade strikes and the swept radius all take them
     from its type; every other type keeps its hub over the middle and its rotor's radius as its sweep
   - a round through the plane of its discs meets a blade by its distance from its own hub: as often as the blades' share
     of that ring (N c / 2 pi r, the look's own number), and never in the gap between the two discs
   - its two discs carry the weight together: twice one disc's area, so less wash and less power to hover than one disc
     of the same size would need; its downwash comes down as two columns, one under each hub, each with half the thrust
   - a landing of the present day sends tilt-rotors, not its side's helicopters: aircraft of parts with their sections in
     their seats, flown in and down, the men out at the door and the ramp
   node tests/test-onefleet-7194.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
require(path.join(TREE, 'rotor-look.js'));
const S = CinderSim.Simulation, RS = globalThis.CinderRotors, RL = globalThis.CinderRotorLook, FL = globalThis.CinderFlight, TAU = Math.PI * 2;
const tests = []; const test = (n, f) => tests.push([n, f]);
const run = (s, t, stop) => { const n = Math.round(t * 30); for (let i = 0; i < n && !s.result; i++) { s.step(1 / 30); if (stop && stop(s)) return true; } return false; };

test('the tilt-rotor\'s hubs stand off its centre line, and everything that places a rotor takes them from its type', () => {
  const V = RS.TYPES.v22;
  assert(V && V.hubs && V.hubs.length === 2, 'a type of its own with two hubs');
  const L = RL.rotorsOf(V).filter(r => !r.tail);
  assert.equal(L.length, 2, 'two proprotors drawn');
  for (let k = 0; k < 2; k++) assert.deepEqual(L[k].hub, RS.hubOf(V, k), 'the drawing\'s hub is the type\'s');
  assert(L[0].hub[1] < -6 && L[1].hub[1] > 6, 'one at each wing tip: ' + L.map(r => r.hub[1]).join(', '));
  assert.equal(L[0].hand, -L[1].hand, 'turning against each other');
  const sw = RS.sweepOf(V);
  console.log('  swept radius ' + sw.toFixed(2) + ' m (rotor ' + V.rotorR + ' m)');
  assert(sw > 12 && sw < 14, 'its blades reach 12.9 m from its middle');
  for (const k of ['h60', 'mi8', 'ka52']) assert.equal(RS.sweepOf(RS.TYPES[k]), RS.TYPES[k].rotorR, k + ' keeps its hub over the middle');
});

test('a round meets a blade by its distance from its own hub, never in the gap between the discs', () => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', fires: 'off', squads: 2,
    scenario: 'none', compactLayout: '', mapSize: 140, armour: 'none', fireSupport: 'none' };
  const s = new S(71940);
  const h = s.rotorMake('v22', 0, { x: 70, y: 70, h: 40, angle: 0, speed: 0, state: 'ENROUTE' });
  const gz = s.rotorBase(h), hb = RS.hubOf(h.type, 1), V = h.type;
  /* a vertical run through the plane at a point in its own frame (x forward, y starboard; the aircraft heads along +x) */
  const share = (lx, ly) => {
    let hit = 0;
    for (let i = 0; i < 720; i++) {
      h.rotorPhase = i / 720 * TAU;
      const a = { x: h.x + lx, y: h.y + ly, z: gz + 20 }, b = { x: h.x + lx, y: h.y + ly, z: gz + 4.5 };
      if (RS.strikes(s, h, a, b).some(q => q.part === 'blade')) hit++;
    }
    return hit / 720;
  };
  const r = 3, got = share(hb[0], hb[1] + r), want = V.blades * V.chord / (TAU * r);
  console.log('  3 m from the starboard hub: a blade there ' + (got * 100).toFixed(1) + ' % of the time (the ring\'s share ' + (want * 100).toFixed(1) + ' %)');
  assert(Math.abs(got - want) < .02, 'as often as the blades\' share of the ring');
  assert.equal(share(0, 0), 0, 'over the cabin roof, between the discs: no blade at any phase');
  assert(share(hb[0], -hb[1] - r) > 0, 'the port disc is struck at its own hub too');
});

test('two discs carry the weight together: less wash and less power to hover than one disc of the same size', () => {
  const S2 = FL.ROTOR.v22, one = { ...S2, discs: 1 };
  const A2 = FL.derived(S2).A, A1 = FL.derived(one).A, T = S2.mass * 9.81;
  assert(Math.abs(A2 / A1 - 2) < 1e-9, 'twice the area');
  const P2 = FL.powerFor(S2, T, [0, 0, 1], [0, 0, 0], 1.225), P1 = FL.powerFor(one, T, [0, 0, 1], [0, 0, 0], 1.225);
  const vh = Math.sqrt(T / (2 * 1.225 * A2));
  console.log('  hover: ' + (P2 / 1e6).toFixed(2) + ' MW on two discs, ' + (P1 / 1e6).toFixed(2) + ' MW on one; wash ' + vh.toFixed(1) + ' m/s; engines ' + (S2.power / 1e6).toFixed(2) + ' MW');
  assert(P2 < P1, 'less power on two discs');
  assert(P2 < S2.power, 'its engines hold it in a hover');
});

test('a landing of the present day sends tilt-rotors, flown in and down, their men out at the door and the ramp', () => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach',
    mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'mortars', fires: 'off', drones: 1, factions: ['coalition', 'federation'], squads: 6, landingScale: 'company',
    landingPrep: { recon: true }, coast: 'marsh', landingDoctrine: 'horizon', landingDefence: 'period', landingWeight: 'followon' };
  const s = new S(4); s.setAutoplay(true);
  const Lg = s.landing;
  assert(Lg.heliLifts && Lg.heliLifts.length, 'the doctrine lifts men behind the beach');
  /* the gap between the columns read in the hover: moving, each column is set back by its airspeed over its own fall,
     and the ground under one hub can stand higher than under the other, so in motion the gap is not the hubs' */
  let washes = 0, landed = null; const gaps = [];
  run(s, 240, x => {
    for (const R of x.rotors || []) if (R.kind === 'v22') {
      const W = (x.rotorWash && x.rotorWash.list || []).filter(w => w.id === R.id);
      if (W.length !== 2) continue;
      washes++;
      const F = R.fm && R.fm.owner === R ? R.fm : null;
      if (F && Math.hypot(F.vx, F.vy) < 1) gaps.push(Math.hypot(W[0].x - W[1].x, W[0].y - W[1].y));
    }
    const h = (x.landing.helis || []).find(q => q.state === 'LANDED' || q.state === 'DEPARTING');
    if (h && landed == null) landed = x.time;
    return landed != null && x.time > landed + 12;
  });
  gaps.sort((a, b) => a - b);
  const gap = gaps.length ? gaps[gaps.length >> 1] : NaN;
  assert(Lg.helis.length && Lg.helis.every(h => h.rotor != null), 'every lift an aircraft of parts');
  const kinds = Lg.helis.map(h => s.rotorById(h.rotor).kind);
  assert(kinds.every(k => k === 'v22'), 'every lift a tilt-rotor: ' + kinds.join(', '));
  assert(landed != null, 'one came down');
  const men = Lg.helis.flatMap(h => h.men).map(id => s.unitById(id)).filter(Boolean), out = men.filter(u => !u.aboardHost && u.heliborne);
  console.log('  ' + Lg.helis.length + ' tilt-rotors; the first down at ' + landed.toFixed(1) + ' s, ' + out.length + ' of ' + men.length + ' men out; two washes under one ' + washes + ' steps, ' + gap.toFixed(1) + ' m apart in the hover (' + gaps.length + ' steps)');
  assert(out.length >= 4, 'men out at its door and ramp: ' + out.length);
  assert(washes > 0 && gaps.length > 0 && Math.abs(gap - 2 * 7.09) < 1.5, 'its wash comes down under each hub: ' + gap.toFixed(2) + ' m');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);

/* In hot 7.12: the attack aircraft flown by the forces on them, their rounds by theirs, and a man's hands on a gunship.

   Shape and direction, not particular numbers: a helicopter's hover costs what momentum theory says and one engine
   cannot hold it; a banked turn is as wide as its speed and bank make it; the fire control's answer puts a rocket on
   the target; a jet's pass is flown from far out and lets go high, or goes off dry; a gunship flown by hand hovers at
   half its collective, sits when it is put down gently and is wrecked when it is dropped; and with the switch off every
   aircraft flies as it did in 7.10. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, FL = CinderFlight, FC = CinderFireControl, M = S.airAttackModel;
const DEG = Math.PI / 180, G = 9.81, dt = 1 / 30;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

/* flat ground, nothing standing: the airframe alone */
const flat = { map: { w: 5000, h: 5000 }, heightAt: () => 0, weather: 'CLEAR', operationSeed: 1, rotorTopNear: () => 0, time: 0, tick: 0, constructor: { rotorModel: { clear: 9, ahead: 90 } } };
const heli = (kind, power) => ({ id: 'rotor-1', kind, type: { low: 30, sink: 7, climb: 10, max: 83 }, x: 2500, y: 2500, h: 100, angle: 0, speed: 0, vz: 0, skill: .8, power: power ?? 1 });

test('A Ka-52 hovers on what momentum theory says (2.44 MW), and on one engine it cannot', () => {
  let h = heli('ka52'), P = 0, k = 0;
  for (let t = 0; t < 12; t += dt) { const F = FL.rotorStep(flat, h, { vx: 0, vy: 0, vz: 0 }, dt); if (t > 10) { P += F.P; k++; } }
  P /= k;
  assert(Math.abs(P - 2.44e6) / 2.44e6 < .05, 'hover power ' + (P / 1e3).toFixed(0) + ' kW');
  assert(Math.abs(h.h - 100) < 2, 'the hover held its height: ' + h.h.toFixed(1));
  h = heli('ka52', .5);
  for (let t = 0; t < 10; t += dt) FL.rotorStep(flat, h, { vx: 0, vy: 0, vz: 0 }, dt);
  assert(h.vz < -.3 && h.h < 99, 'on one engine it sinks: vz ' + h.vz.toFixed(2));
});

test('Under a man\'s hand a held collective settles to a steady climb or sink: climbing, the rotor lifts less (the heave damping)', () => {
  const settle = (col) => {
    const h = heli('ka52'); h.h = 300; const v = [];
    for (let t = 0; t < 40; t += dt) { FL.rotorStep(flat, h, { vx: 0, vy: 0, vz: 0, direct: { pitch: 0, roll: 0, pedal: 0, collective: col } }, dt); v.push(h.fm.vz); }
    return { end: v[v.length - 1], drift: Math.abs(v[v.length - 1] - v[v.length - 1 - 150]) };
  };
  const up = settle(.6), down = settle(.45);
  assert(up.end > .5 && up.drift < .25, 'a little more collective: a steady climb, ' + up.end.toFixed(2) + ' m/s (still changing ' + up.drift.toFixed(2) + ')');
  assert(down.end < -.5 && down.drift < .25, 'a little less: a steady sink, ' + down.end.toFixed(2) + ' m/s (still changing ' + down.drift.toFixed(2) + ')');
});

test('A banked turn is as wide as its speed and its bank make it: r = V^2 / (g tan bank)', () => {
  const h = heli('ka52');
  for (let t = 0; t < 30; t += dt) FL.rotorStep(flat, h, { vx: 45, vy: 0, vz: 0 }, dt);
  const pts = [];
  for (let t = 0; t < 16; t += dt) {
    const F = h.fm, fwd = F.vx * Math.cos(h.angle) + F.vy * Math.sin(h.angle);
    FL.rotorStep(flat, h, { vx: 0, vy: 0, vz: 0, direct: { pitch: Math.max(-.8, Math.min(.8, (45 - fwd) * .06)), roll: .5, pedal: 0, collective: Math.min(1, .5 / Math.cos(h.roll) - F.vz * .03) } }, dt);
    pts.push([h.x, h.y, h.roll, h.speed]);
  }
  const L = pts.slice(-240), a = L[0], b = L[120], c = L[239];
  const D = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / D;
  const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / D;
  const r = Math.hypot(a[0] - ux, a[1] - uy), want = b[3] * b[3] / (G * Math.tan(b[2]));
  assert(Math.abs(b[2] - 30 * DEG) < 2 * DEG, 'half the stick holds half its bank: ' + (b[2] / DEG).toFixed(1) + ' deg');
  assert(Math.abs(r - want) / want < .05, 'radius ' + r.toFixed(0) + ' m against ' + want.toFixed(0));
});

test('The fire control solves where to point: a rocket at 2 km lands within a metre of the target', () => {
  const g = { key: 'hydra', speed: 600, mass: 10.4, drag: .0005, rocket: true }, B = FC.ballisticOf(g), from = [0, 0, 100], aim = [2000, 0, 0], vAir = [55, 0, 0];
  const s = FC.solve(flat, from, aim, vAir, B, null, []);
  const hit = FC.impact(flat, from, s.line, vAir, B);
  assert(Math.hypot(hit.x - aim[0], hit.y - aim[1]) < 1, 'the solution lands ' + Math.hypot(hit.x - aim[0], hit.y - aim[1]).toFixed(2) + ' m off');
  /* and pointed straight at the target it falls short: the solution holds the line above the sight's */
  const los = [aim[0] - from[0], 0, aim[2] - from[2]], l = Math.hypot(...los), straight = FC.impact(flat, from, los.map(v => v / l), vAir, B);
  assert(straight.x < aim[0] - 20, 'aimed straight at it, it lands ' + (aim[0] - straight.x).toFixed(0) + ' m short');
});

/* a small skirmish with an air strike called at 2 s on the enemy's thickest knot (the bench of the edition) */
/* (the chassis 7.27) on the ground as this was written: with the made roads graded (S.roadBeds), seed 5's observer has
   another line to the target, and in the dive the pilot has no word from him and goes off dry, as he should
   (design-work/chassis/main/strike.cjs); the pass itself is what is tested */
function strike(seed, friendlyOnIt) {
  const RB = S.roadBeds, rbWas = RB && RB.on; if (RB) RB.on = false;
  try { return strikeOn(seed, friendlyOnIt); } finally { if (RB) RB.on = rbWas; }
}
function strikeOn(seed, friendlyOnIt) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'full' };
  const s = new S(seed); s.setAutoplay(true);
  while (s.time < 2) s.step(dt);
  const en = s.units.filter(u => u.alive && u.team === 1);
  let best = en[0], bn = 0;
  for (const u of en) { const k = en.filter(v => Math.hypot(v.x - u.x, v.y - u.y) < 25).length; if (k > bn) { bn = k; best = u; } }
  const at = { x: best.x, y: best.y };
  s.callForFire(0, 'air', at, null, { force: true });
  const out = { s, at, release: null, first: null, phases: [] };
  for (let i = 0; s.time < 200 && !s.result; i++) {
    /* (one of ours walks onto the target after the call: called on top of him, the strike is refused outright) */
    /* (three of ours, not one (The ride 7.86): the one put there was now and then killed inside a step, and at that moment
       the line was clear and the pilot rolled in, on 7.85 as well, where only the aircraft not getting as far as letting
       go kept anything from falling; 7.86's eye moved this battle's chaos and a bomb fell. Three are not all killed in a
       thirtieth of a second.) */
    if (friendlyOnIt && (s.aircraft || []).length) { const O = s.units.filter(u => u.alive && u.team === 0).slice(0, 3); O.forEach((o, k) => { o.x = at.x + 8; o.y = at.y + (k - 1) * 3; }); }
    s.step(dt);
    const p = (s.aircraft || [])[0];
    if (p && p.run && out.phases[out.phases.length - 1] !== p.run.phase) out.phases.push(p.run.phase);
    if (!out.first && p) out.first = { x: p.x, y: p.y, z: p.z };
    if (p && p.run && p.run.phase === 'RELEASE' && !out.release) out.release = { z: p.z - FL.ground(s, p.aim.x, p.aim.y), t: s.time };
    if (out.release || (friendlyOnIt && out.phases.includes('OFF'))) break;
  }
  return out;
}

test('A jet\'s pass is flown from far out and lets go high over the target; with ours on it, nothing falls', () => {
  /* (Overhead 7.29: the A-10 now flies low, test-overhead-729.cjs; the dive is the fighter-bombers', tested here with the
     low pass off) */
  const LP = S.lowPassModel, was = LP && LP.on; if (LP) LP.on = false;
  try { diveChecks(); } finally { if (LP) LP.on = was; }
});
function diveChecks() {
  const A = strike(5, false);
  assert(A.first && Math.hypot(A.first.x - A.at.x, A.first.y - A.at.y) > 7000, 'it checks in far out');
  assert(A.phases.includes('WHEEL') && A.phases.includes('DIVE'), 'it wheels and dives: ' + A.phases.join(' '));
  assert(A.release && A.release.z >= 1000, 'it lets go above 1,000 m: ' + (A.release ? A.release.z.toFixed(0) : 'never'));
  /* (with one of ours on the target every heading in has him under its line: the pilot never rolls in, and waits on the
     wheel for the target to be clear; or, rolled in, goes off dry) */
  const B = strike(5, true);
  assert(B.phases.includes('WHEEL') && !B.release && B.s.descending.length === 0, 'with one of ours by the target, nothing falls: ' + B.phases.join(' '));
}

test('A war battle\'s pass is the war\'s own aircraft: a jet flown under its own name and taken off its stores, a helicopter as before', () => {
  /* (Overhead 7.29.1: the war's helicopter is now a flown gunship, test-overhead-729.cjs; 7.10's pass is tested here with
     that off) */
  const WH = S.warHeloModel; if (WH) WH.on = false;
  try { warPass(); } finally { if (WH) WH.on = true; }
});
function warPass() {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'air' };
  const s = new S(5); s.setAutoplay(true);
  s.warAir = [[{ id: 'w1', name: 'VIPER 1', type: 'fighter', model: 'viper', passes: 1 }, { id: 'w2', name: 'REAPER 2', type: 'helo', model: 'apache', passes: 1 }], []];
  while (s.time < 2) s.step(dt);
  const en = s.units.filter(u => u.alive && u.team === 1);
  const mission = (at) => { const m = { id: 900 + s.support[0].missions.length, kind: 'air', team: 0, observer: s.bestObserver(0, at).id, aim: at, target: at, opened: s.time, dangerClose: true }; s.support[0].missions.push(m); s.launchAircraft(m); return s.aircraft[s.aircraft.length - 1]; };
  const jet = mission({ x: en[0].x, y: en[0].y });
  assert(jet.run && jet.model === 'viper' && jet.callsign === 'VIPER 1' && s.warAirUsed[0] === 1, 'the fighter flies as itself: ' + jet.model + ' ' + jet.callsign);
  const helo = mission({ x: en[1].x, y: en[1].y });
  assert(!helo.run && helo.model === 'apache' && helo.callsign === 'REAPER 2' && s.warAirUsed[0] === 2, 'the helicopter is 7.10\'s pass: ' + helo.model + ' ' + helo.callsign);
  const x0 = helo.x;
  for (let t = 0; t < 20 && s.aircraft.includes(helo); t += dt) s.step(dt);
  assert(Math.abs(helo.x - x0) > 300, 'and it is flown: ' + Math.abs(helo.x - x0).toFixed(0) + ' m');
}

/* the river raid's Ka-52s */
function river(seed) {
  S.settings = JSON.parse(JSON.stringify(S.riverSettings({ seed })));
  const s = new S(seed); s.setAutoplay(true);
  let h = null;
  for (let i = 0; i < 30 * 240 && !h; i++) { s.step(dt); h = (s.rotors || []).find(r => r.kind === 'ka52' && (r.state === 'ORBIT' || r.state === 'ATTACK')); }
  return { s, h };
}
/* the test pilot: the collective on a height or a sink, the cyclic on a speed, wings level */
function hold(s, h, secs, want) {
  const H = h.hands; let iz = 0;
  for (let t = 0; t < secs && h.hands; t += dt) {
    const F = h.fm, fwd = F.vx * Math.cos(h.angle) + F.vy * Math.sin(h.angle);
    if (want.sink != null) H.collective = Math.max(0, Math.min(1, H.collective + (-want.sink - F.vz) * .6 * dt));
    else { const e = want.h - h.h; iz += e * dt; H.collective = Math.max(0, Math.min(1, .5 + e * .012 - F.vz * .03 + iz * .0008)); }
    H.pitch = Math.max(-.8, Math.min(.8, (want.v - fwd) * .06)); H.roll = Math.max(-.5, Math.min(.5, -h.roll * 1.2)); H.pedal = 0;
    s.step(dt);
  }
}

test('By hand: a gunship hovers at half its collective, sits when put down gently, is wrecked when dropped; given back, its crew fly it', () => {
  const { s, h } = river(11);
  assert(h && s.takeStick(h) && h.state === 'FLOWN', 'the player takes the Ka-52');
  hold(s, h, 25, { h: h.h, v: 0 });
  const x0 = h.x, y0 = h.y, z0 = h.h;
  for (let t = 0; t < 8; t += dt) { Object.assign(h.hands, { pitch: 0, roll: 0, pedal: 0, collective: .5 }); s.step(dt); }
  assert(Math.hypot(h.x - x0, h.y - y0) < 6 && Math.abs(h.h - z0) < 3, 'hands off at half collective it holds: drift ' + Math.hypot(h.x - x0, h.y - y0).toFixed(1) + ' m, height ' + (h.h - z0).toFixed(1));
  hold(s, h, 15, { h: 30, v: 0 });
  for (let t = 0; t < 60 && !h.fm.landed; t += dt) hold(s, h, dt, { sink: h.h > 8 ? 2 : .8, v: 0 });
  assert(h.fm.landed && h.state === 'FLOWN', 'put down gently it sits on its wheels: ' + h.state);
  s.leaveStick(h);
  for (let t = 0; t < 15; t += dt) s.step(dt);
  assert(!h.hands && h.state !== 'FLOWN' && h.h > 10, 'given back, the crew take it up: ' + h.state + ' at ' + h.h.toFixed(0) + ' m');
  const B = river(11);
  B.s.takeStick(B.h); hold(B.s, B.h, 15, { h: 60, v: 0 });
  for (let t = 0; t < 20 && B.h.state === 'FLOWN'; t += dt) { Object.assign(B.h.hands, { pitch: 0, roll: 0, collective: .15 }); B.s.step(dt); }
  assert(B.h.state === 'DOWN' && B.h.impactV > 11 && !B.h.hands, 'dropped from 60 m it is wrecked: ' + B.h.state + ' at ' + (B.h.impactV || 0).toFixed(1) + ' m/s');
});

test('Switched off, every aircraft flies as it did in 7.10: no gunship is flown by the forces', () => {
  /* (Flown in 7.107: every aircraft of parts is flown by the forces under its own switch too; as in 7.10 is both off) */
  const was = M.on, FMwas = S.rotorFlownModel && S.rotorFlownModel.on; M.on = false; if (S.rotorFlownModel) S.rotorFlownModel.on = false;
  try {
    S.settings = JSON.parse(JSON.stringify(S.riverSettings({ seed: 11 })));
    const s = new S(11); s.setAutoplay(true);
    for (let t = 0; t < 40; t += dt) s.step(dt);
    assert((s.rotors || []).length > 0 && (s.rotors || []).every(h => !h.fm), 'a gunship had a flight state');
    assert(!s.stickable((s.rotors || []).find(h => h.kind === 'ka52')), 'and none can be taken by hand');
  } finally { M.on = was; if (S.rotorFlownModel) S.rotorFlownModel.on = FMwas; }
});

console.log(n + ' In hot checks passed');

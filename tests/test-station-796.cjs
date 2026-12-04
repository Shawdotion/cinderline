/* On station 7.96: the airborne early warning aircraft (src/aew.ts), its airframe (src/wings-lift.ts stork-aew3) and its
   radar looking down (src/radar.ts kind 'aew', lookAir).

   Shape and direction, not golden numbers.

   THE AIRCRAFT: the dome costs drag (the AEW.3's lift over drag is under the C.1's at the same mass, its fuel flow over),
   and its radar's power is drawn through the engines (switched off, the fuel flow falls).
   ON STATION: flown by its forces and its crew, it holds its height and speed, follows its racetrack's leg and turns at
   no more than its crew's bank.
   LOOKING DOWN: a fighter low over the ground far past a ground set's horizon is seen; the same fighter crossing square
   to the line is lost in the notch, and a hovering helicopter with it, while one moving is seen; banked hard, the dome
   loses low targets near its horizon that it sees level. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, RD = CinderRadar, AF = S.airframeModel, L = CinderWingsLift, W = CinderWings, C = globalThis.CinderCampaign;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
const DEG = Math.PI / 180;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const say = (...a) => console.log('     ' + a.join(' '));
const skirmish = (seed) => { S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 400, squads: 2, fireSupport: 'none' }; const s = new S(seed); s.setAutoplay(true); for (let i = 0; i < 3; i++) s.step(1 / 30); return s; };

test('the aircraft: the dome costs drag and the radar\'s power is drawn through the engines', () => {
  const F = L.figures('stork-aew3'), m = F.empty + 14000, o = { mass: m, h: 7600, V: 130 };
  const c1 = L.level('stork', o), a3 = L.level('stork-aew3', o);
  say('7,600 m, 130 m/s, ' + m + ' kg: C.1 L/D ' + c1.LD.toFixed(2) + ', ' + (c1.ff * 3600).toFixed(0) + ' kg/h; AEW.3 L/D ' + a3.LD.toFixed(2) + ', ' + (a3.ff * 3600).toFixed(0) + ' kg/h');
  assert.ok(a3.ok && c1.ok && a3.LD < c1.LD && a3.ff > c1.ff, 'the dome costs lift over drag and fuel');
  /* the mission system switched off on a body of the mark: its engines' shafts give the propellers more at the same throttle */
  const b = L.body('stork-aew3', { fuel: 14000, payload: 0, n: 0, e: 0, d: -7600, psi: 0, theta: 0.04, phi: 0, vn: 130, ve: 0, vd: 0 });
  const on = L.elecOf(b), P = b.af.parts.find((q) => q.id === 'mission'), fx = P.fx.find((e) => e.def.name === 'mission');
  b.s[fx.off] = 0; const off = L.elecOf(b);
  say('the generators take ' + (on / 1000).toFixed(0) + ' kW of shaft switched on, ' + (off / 1000).toFixed(0) + ' switched off');
  assert.ok(on > 100e3 && off === 0, 'the mission\'s load is on the engines while it is switched on');
});

test('on station: flown by its forces, it holds its height and speed, follows its leg and turns within its bank', () => {
  const s = skirmish(2), w = s.aewStation({ x: -150000, y: 0, axis: 0, legs: 40000, at: 0.2 });
  /* a marked test bed: only the aircraft stepped, as the battle's own system steps it (the men held) */
  for (let t = 0; t < 240; t += 1 / 30) { s.time += 1 / 30; CinderAEW.fly(s, 1 / 30); }
  const lg = w.log;
  say('4 minutes: height off by ' + lg.hErr.toFixed(1) + ' m at most, speed by ' + lg.vErr.toFixed(2) + ' m/s, bank ' + (lg.maxBank / DEG).toFixed(1) + ' deg at most, off the track ' + lg.xErr.toFixed(0) + ' m at most, fuel ' + w.p.fuel.toFixed(0) + ' kg');
  assert.ok(lg.hErr < 30 && lg.vErr < 3, 'height and speed held');
  assert.ok(lg.maxBank < w.bank + 2 * DEG && lg.maxBank > 10 * DEG, 'it turned, and no harder than its crew\'s bank');
  assert.ok(lg.xErr < 600, 'it kept to its racetrack');
  assert.ok(w.p.fuel < 16000, 'it burnt fuel');
});

test('looking down: past a ground set\'s horizon a low fighter is seen; crossing the line it is lost in the notch; a bank loses the horizon', () => {
  const s = skirmish(3); s.groundKindAt = () => 'loam';
  const w = s.aewStation({ x: 0, y: 0, axis: 0, legs: 60000, at: 0.1 }), set = w.set, E = AF.echo.viper;
  let k = 0;
  const T = (D, z, hd, sp, echo) => ({ id: 't' + (++k), kind: 'jet', x: set.x + D, y: set.y, z, yaw: hd, pitch: 0, roll: 0, v: [Math.cos(hd) * sp, Math.sin(hd) * sp, 0], echo: echo || E, hub: 0, squawk: null, em: false });
  /* the chance over a band of ranges (each look's own, worked), so no one range's eclipse or lobe decides */
  const band = (lo, hi, mk) => { let a = 0, c = 0; for (let D = lo; D <= hi; D += 3) { const r = RD.look(s, s.radar, set, mk(D * 1000), s.time, []); a += r.pd; c++; } return a / c; };
  const close = band(180, 240, (D) => T(D, 30, Math.PI, 250)), beam = band(180, 240, (D) => T(D, 30, -Math.PI / 2, 250));
  const hover = band(100, 160, (D) => T(D, 30, Math.PI, 0, RD.ECHO.helo)), moving = band(100, 160, (D) => T(D, 30, Math.PI, 40, RD.ECHO.helo));
  say('a fighter at 30 m, 180-240 km: closing Pd ' + close.toFixed(2) + ', crossing ' + beam.toFixed(2) + '; a helicopter at 30 m, 100-160 km: hovering ' + hover.toFixed(2) + ', at 40 m/s ' + moving.toFixed(2));
  assert.ok(close > .5 && beam < .05, 'seen closing, lost crossing the line');
  assert.ok(moving > .5 && hover < .05, 'a moving helicopter seen, a hovering one not');
  /* a ground set on its 17 m tower cannot see the same low fighter even at 60 km (inside the 111 km it is made to see
     to): it is under that set's horizon, some 40 km off */
  const asr = s.radarPlace('asr', set.x, set.y + 1000, { id: 'asrBed' }), r0 = RD.look(s, s.radar, asr, T(60000, 30, Math.PI, 250), s.time, []);
  assert.equal(r0.cause, 'horizon', 'a ground set cannot see it');
  /* banked 20 degrees (10 of it steered out by the array), the low wing toward the fighter: lost near the horizon */
  const level = band(180, 240, (D) => T(D, 30, Math.PI, 250));
  set.roll = 20 * DEG; const banked = band(180, 240, (D) => T(D, 30, Math.PI, 250)); const r1 = RD.look(s, s.radar, set, T(210000, 30, Math.PI, 250), s.time, []); set.roll = 0;
  say('the same fighter level ' + level.toFixed(2) + ', banked 20 deg ' + banked.toFixed(2) + ' (' + r1.cause + ')');
  assert.ok(banked < level / 2 && r1.cause === 'tilt', 'the bank tilts the dome off the horizon');
});
console.log(n + ' passed');

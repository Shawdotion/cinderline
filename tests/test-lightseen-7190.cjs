/* A light seen through the air (Towers 7.190, piece A2: light-seen.ts). Shapes and directions: Allard's law gives the worked
   example (2,000 cd in the battle's 1 km fog seen to about 2 km at night, on a clear night of 20 km to some 15 km) within
   15 %; a light behind thicker air is dimmer (clear, rain, fog), and the fog has a top; at night a light is seen further
   than by day, and none past the horizon; a light inside a cloud deck is seen from below through the deck between, and is
   lost where the deck's extinction says; the pilot's PAPI is out of sight in thick fog at 3 km and in sight in clear air
   at 5 km, and the pilot flying the lesson's final loses it when the fog comes down. node tests/test-lightseen-7190.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, LS = CinderLightSeen, PP = CinderPlanePilot, T = S.atlasTime;
const DEG = Math.PI / 180, f1 = (v, n) => Number(v).toFixed(n == null ? 1 : n), km = (m) => (m / 1000).toFixed(2) + ' km';
function battle(weather) {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 4000, timeOfDay: 'day', weather: weather || 'CLEAR', lighting: 'natural', environment: 'woodland',
    fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', atlas: null, power: 0 };
  const s = new S(7);
  s.units.length = 0; if (s.squads) s.squads.length = 0; s.vehicles.length = 0;
  s.heightAt = () => 0; s.resolveObjectives = () => {}; s.checkBreakOff = () => {};
  return s;
}
const lesson = (start, weather) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: weather || 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({ start })); return new S(4); };

test('Allard\'s law: 2,000 cd in the battle\'s 1 km fog is seen to about 2 km at night, through a clear 20 km night to some 15 km', () => {
  const n = LS.ICAO.night, b1 = LS.betaOfVis(1000), b20 = LS.betaOfVis(20000), r1 = LS.rangeOf(2000, b1, n), r20 = LS.rangeOf(2000, b20, n);
  const E1 = LS.illuminance(2000, r1, Math.exp(-b1 * r1));
  say('at night (' + n + ' lux): in 1 km fog (beta', b1.toExponential(3), '/m, the battle\'s 3.912 / V)', km(r1), '; on a 20 km night', km(r20),
    '; with ICAO\'s own 3.0 / V', km(LS.rangeOf(2000, 3 / 1000, n)), 'and', km(LS.rangeOf(2000, 3 / 20000, n)));
  assert.ok(Math.abs(r1 / 2000 - 1) < 0.15 && Math.abs(r20 / 15000 - 1) < 0.15, 'the worked example');
  assert.ok(Math.abs(E1 / n - 1) < 1e-6, 'the range is where the light at the eye meets the threshold');
});

test('a light behind thicker air is dimmer: clear, rain, fog; and the fog has a top', () => {
  const s = battle('CLEAR'), eye = { x: 1000, y: 2000, z: 1.7 }, lamp = { x: 2000, y: 2000, z: 7 }, out = [];
  let last = Infinity;
  for (const w of ['CLEAR', 'RAIN', 'FOG']) {
    s.weather = w;
    const Tr = LS.transmittance(s, eye, lamp), E = LS.illuminance(2000, 1000, Tr), V = LS.visKm(s);
    out.push(w + ' T ' + Tr.toExponential(2) + ' (' + f1(V, 2) + ' km: e^-' + f1(LS.betaOfVis(V * 1000) * 1000, 2) + ')');
    assert.ok(E < last, w + ' is dimmer than the air before it');
    assert.ok(Math.abs(Math.log(Tr) / (-LS.betaOfVis(V * 1000) * 1000) - 1) < 0.02, w + ': along the ground the air keeps e^(-beta d)');
    last = E;
  }
  /* (the fog off the atlas is a layer 120 m deep: from a tower over it, a light over it is seen through the clear air above) */
  const over = LS.transmittance(s, { x: 1000, y: 2000, z: 150 }, { x: 2000, y: 2000, z: 150 }), through = LS.transmittance(s, eye, lamp);
  say(out.join('; ') + '; in the fog from 150 m, over its top,', over.toFixed(3));
  assert.ok(over > 0.8 && through < 1e-6, 'over the fog\'s top the air is clear');
});

test('at night a light is seen further than by day; past the horizon it is not seen however bright', () => {
  const s = battle('CLEAR'), eye = { x: 2000, y: 2000, z: 1.7 }, far = { x: 2000 + 12000, y: 2000, z: 7 }, beta = LS.betaOfVis(LS.visKm(s) * 1000);
  const row = (tod) => { s.timeOfDay = tod; const ET = LS.threshold(s); return { lux: s.ambientLux(), ET, d: LS.rangeOf(2000, beta, ET), at: LS.seen(s, eye, far, 2000) }; };
  const day = row('day'), dusk = row('dusk'), night = row('night'), dDay = day.d, dDusk = dusk.d, dNight = night.d, aDay = day.at, aNight = night.at;
  const past = LS.seen(s, eye, { x: 2000 + 40000, y: 2000, z: 50 }, 1e7);
  say('a 2,000 cd street lamp in the battle\'s clear air (' + f1(LS.visKm(s)) + ' km): ' + [['day', day], ['dusk', dusk], ['night', night]].map(([n, r]) => 'by ' + n + ' (' + f1(r.lux, 2) + ' lux, E_T ' + r.ET.toExponential(2) + ') to ' + km(r.d)).join('; '),
    '; at 12 km by day', f1(aDay.margin, 2), 'and at night', f1(aNight.margin, 2), 'decades over the threshold');
  say('a light of ten million candela 50 m up, 40 km from an eye 1.7 m up: E', past.E.toExponential(2), 'lux, under the horizon (' + km(LS.horizon(1.7, 50)) + '):', past.below);
  assert.ok(dNight > dDay && dDusk >= dDay && dNight >= dDusk && !aDay.seen && aNight.seen, 'further at night');
  assert.ok(past.E > past.ET && past.below && !past.seen, 'the horizon hides it');
});

test('a light inside a cloud deck is seen from below through the deck between, and lost where its extinction says', () => {
  const s = battle('CLEAR'), K = CinderSky, keep = K.field;
  /* (at night by its own clock: a placed battle's sky is its place's at its hour, the eye's threshold too) */
  s.atlas = { where: { lat: 39.0784, lon: -84.2102, elev: 257 }, when: { t: T.t(2026, 7, 15, 23, 30, -4) } }; s.datumASL = 257;
  /* the test's own deck (a stand-in for the sky's field, here only): stratus 400 to 700 m over the ground, of the sky's own
     stratus water (sky.ts: 0.25 g/m3 of 8 micron drops, beta = 3 LWC / (2 rho r_e) = 0.047 per m) */
  const D = { lo: 257 + 400, hi: 257 + 700, beta: 1.5 * 2.5e-4 / (1000 * 8e-6) };
  K.field = (lat, lon, t) => ({ lat, lon, t, clouds: { layers: [{ kind: 'st', base: D.lo, top: D.hi, cover: 1 }] }, band: () => [D.lo, D.hi],
    atXY: (x, y, h, tt, o) => { o.cloud = h >= D.lo && h <= D.hi ? 1 : 0; o.beta = o.cloud ? D.beta : 0; o.lwc = 0; o.kind = o.cloud ? 'st' : null; return o; } });
  try {
    s.timeOfDay = 'night';
    const eye = { x: 2000, y: 2000, z: 1.7 }, I = 2000, ET = LS.threshold(s), rows = [];
    let lost = null, worst = 0;
    for (let k = 0; k <= 60; k++) {
      const at = { x: 2000, y: 2000, z: 400 + 5 * k }, P = LS.depth(s, eye, at), A = LS.seen(s, eye, at, I);
      worst = Math.max(worst, Math.abs(P.cloud - D.beta * 5 * k));
      if (k % 10 === 0) rows.push(f1(5 * k, 0) + ' m in: tau ' + f1(P.cloud, 2) + ', ' + (A.seen ? 'seen' : 'not seen'));
      if (lost == null && !A.seen) lost = 5 * k;
    }
    /* where the law says: I T_clear e^(-beta x) / d^2 = E_T, d the eye's distance to it */
    let x = 0; for (let i = 0; i < 50; i++) { const at = { x: 2000, y: 2000, z: 400 + x }, P = LS.depth(s, eye, at); x = Math.log(I * Math.exp(-(P.tau - P.cloud)) / (ET * (at.z - eye.z) ** 2)) / D.beta; }
    say('a 2,000 cd light in the deck over an eye on the ground, at night:', rows.join('; '), '; lost', lost, 'm in, the deck\'s beta says', f1(x, 1), 'm; the walk', f1(worst, 6), 'off beta times the depth');
    assert.ok(worst < 1e-6, 'the cloud\'s part is the deck\'s beta times the depth inside it');
    assert.ok(lost != null && lost >= x - 1e-6 && lost - 5 < x + 1e-6, 'lost where the deck\'s extinction says');
  } finally { K.field = keep; }
});

test('the pilot\'s PAPI: out of sight in thick fog at 3 km, in sight in clear air at 5 km; flying the final he loses it as the fog comes down', () => {
  const s = lesson('final', 'CLEAR'), F = s.airstrip, rec = s.planes[0], Fl = rec.field, Pa = Fl.papi;
  F.lit = { level: 3, until: 1e9, clicks: [], last: -9 };
  assert.ok(Pa && Pa.cd, 'the field\'s PAPI with its photometry');
  /* an eye on its path, D metres out along the approach */
  const at = (D) => ({ x: Pa.x - Fl.u.x * D, y: Pa.y - Fl.u.y * D, z: Pa.z + D * Math.tan(Pa.gp) });
  const eDeg = Pa.gp / DEG, has = (D) => PP.papiSeen(s, Pa, at(D), eDeg);
  const gain = () => { let D = 60000; while (D > 100 && !has(D)) D -= 100; return D; };
  const rows = [];
  for (const [w, tod] of [['CLEAR', 'day'], ['CLEAR', 'night'], ['RAIN', 'day'], ['FOG', 'day'], ['FOG', 'night']]) { s.weather = w; s.timeOfDay = tod; rows.push(w + ' by ' + tod + ' ' + km(gain())); }
  s.weather = 'FOG'; s.timeOfDay = 'day'; const fog3 = has(3000);
  s.weather = 'CLEAR'; const clear5 = has(5000);
  say('on the path, both units in sight from:', rows.join('; '), '(the stand-in it replaced: 9.30 km by day, 37.00 by night, whatever the air)');
  assert.ok(!fog3 && clear5, 'out of sight in fog at 3 km, in sight in clear air at 5 km');
  /* the lesson flown: in clear air he flies its lights; the fog down, he has them no more and flies his own picture */
  s.timeOfDay = 'day'; s.weather = 'CLEAR';
  for (let i = 0; i < 60; i++) s.step(1 / 60);
  const before = rec.pilot.papi, D0 = Math.hypot(rec.p.x - Pa.x, rec.p.y - Pa.y);
  s.weather = 'FOG';
  for (let i = 0; i < 60; i++) s.step(1 / 60);
  const after = rec.pilot.papi, D1 = Math.hypot(rec.p.x - Pa.x, rec.p.y - Pa.y);
  /* the cost: the pilot's question each step (both units), the cloud's part not walked (no cloud off the atlas) */
  const N = 20000, e = at(2500), t0 = process.hrtime.bigint(); for (let i = 0; i < N; i++) PP.papiSeen(s, Pa, e, eDeg); const us = Number(process.hrtime.bigint() - t0) / 1e3 / N;
  say('flying the final: at', km(D0), 'in clear air', before ? 'on its lights (' + f1(before.whites, 2) + ' white)' : 'without them', '; the fog down, at', km(D1), after ? 'still on them' : 'his own picture', '; the question costs', f1(us, 2), 'us a step');
  assert.ok(before && !after, 'he flies the lights in clear air and loses them in the fog');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.stack ? e.stack.split('\n').slice(0, 5).join('\n     ') : e)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;

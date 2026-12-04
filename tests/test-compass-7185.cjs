/* The compass (7.185): the Earth's field as a layer of the world (wmm.ts, NOAA's WMM2025) and the 172's wet compass as a
   pendulous card in fluid. Shapes and directions: the field matches NOAA's own test values; a battle placed at I69 reads
   I69's field; in steady flight the compass reads the magnetic heading; turning from north it first swings the other way
   and lags, from south it leads (the northerly turning error); speeding up on an east heading it swings north, on north
   it does not (the acceleration error); the pilot sets his directional gyro to it. node tests/test-compass-7185.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, W = CinderWings, PL = CinderPlanes, MAG = CinderMagnetic, IN = CinderPlaneInstruments, PP = CinderPlanePilot, T = S.atlasTime;
const KT = 0.514444, DEG = Math.PI / 180;
const f1 = (v, n) => Number(v).toFixed(n == null ? 1 : n);
const wrap = (a) => { let x = a % 360; if (x > 180) x -= 360; if (x < -180) x += 360; return x; };
function battle() {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 4000, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland',
    fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', atlas: null };
  const s = new S(7);
  s.units.length = 0; if (s.squads) s.squads.length = 0; s.vehicles.length = 0;
  s.heightAt = () => 0; if (s.wind) { s.wind.x = 0; s.wind.y = 0; }
  s.resolveObjectives = () => {}; s.checkBreakOff = () => {};
  /* placed where the 172's battles are, I69, on a summer noon */
  s.atlas = { where: { lat: 39.0783961, lon: -84.2102078, elev: 257.1 }, when: { t: T.t(2026, 7, 15, 12, 0, -4) } };
  return s;
}
let nPlanes = 0;
function inAir(s, hdgTrue, kt) {
  const angle = (hdgTrue - 90) * DEG, k = nPlanes++, x = 1200 + 400 * (k % 4), y = 1200 + 400 * Math.floor(k / 4) % 4;
  const rec = s.planePark({ x, y, angle, id: 'C' + k, load: { front: 80 }, gal: 40 });
  const b = W.body('c172rg', { x, y, z: 900, angle, pitch: 0.02, roll: 0, speed: kt * KT });
  CinderC172.loadout(b, { front: 80, gal: 40 });
  b.ctl[W.CH.gear] = b.cmd[W.CH.gear] = 0; b.ctl[W.CH.valve] = b.cmd[W.CH.valve] = 1;
  for (const Pt of b.af.parts) for (const e of Pt.fx) if (e.def.name === 'propeller') b.s[e.off] = -1;
  rec.b = b; rec.hard = CinderWingsFly.hardPoints(b.af);
  Object.assign(rec.hands, { gear: 0, brake: 0, throttle: 0.7, key: 3, mags: 1, master: 1, mix: 1, prop: 0.85, carb: 0, fuel: 3 });
  const c0 = PL.commandsOf(rec, s, 0); b.ctl[W.CH.throttle] = b.cmd[W.CH.throttle] = c0.throttle;
  W.write(b, rec.p); PL.fieldsOf(s, rec); rec.state = 'flying';
  return rec;
}
/* the field's own pilot's hands on the wheel: the bank asked, the height held */
const STS = new Map();
let STEADY = null;
const flyAll = (s, recs, secs, bank, each) => { for (let i = 0; i < secs * 30; i++) { for (const rec of recs) { let st = STS.get(rec); if (!st) STS.set(rec, st = {}); PP.attitude(rec, st, PP.pitchForHeight(rec, 900, 2 * DEG), bank, 1 / 30); } s.step(1 / 30); if (each) each(i); } };
const fly = (s, rec, secs, bank, each) => { let st = STS.get(rec); if (!st) STS.set(rec, st = {}); for (let i = 0; i < secs * 30; i++) { PP.attitude(rec, st, PP.pitchForHeight(rec, 900, 2 * DEG), bank, 1 / 30); s.step(1 / 30); if (each) each(i); } };
const magOf = (rec) => { const E = W.eulerOf(rec.b), tru = ((E.psi / DEG) % 360 + 360) % 360; return ((tru - rec.ins.cmp.dec / DEG) % 360 + 360) % 360; };
const cmpOf = (rec) => rec.ins.cmp.read / DEG;

test('the field: NOAA\'s twelve test values for WMM2025, to their printed 0.1 nT and 0.01 deg', () => {
  /* WMM2025testvalues.pdf (NOAA NCEI, 2025-01-14): date, height km over the ellipsoid, lat, lon; X Y Z F nT; I D deg */
  const V = [[2025.0, 0, 80, 0, 6521.6, 145.9, 54791.5, 55178.5, 83.21, 1.28], [2025.0, 0, 0, 120, 39677.8, -109.6, -10580.2, 41064.3, -14.93, -0.16],
    [2025.0, 0, -80, 240, 6117.5, 15751.9, -52022.5, 54698.2, -72, 68.78], [2025.0, 100, 80, 0, 6216, 92.4, 52598.8, 52964.9, 83.26, 0.85],
    [2025.0, 100, 0, 120, 37688.6, -96.2, -10152.1, 39032.1, -15.08, -0.15], [2025.0, 100, -80, 240, 5907.6, 14780.3, -49540.7, 52035, -72.19, 68.21],
    [2027.5, 0, 80, 0, 6500.8, 294.5, 54869.4, 55253.9, 83.24, 2.59], [2027.5, 0, 0, 120, 39701.6, -167.4, -10381.8, 41036.9, -14.65, -0.24],
    [2027.5, 0, -80, 240, 6200.7, 15730.3, -51783.7, 54474.2, -71.92, 68.49], [2027.5, 100, 80, 0, 6196.7, 233.8, 52670.5, 53034.3, 83.29, 2.16],
    [2027.5, 100, 0, 120, 37711.5, -148.7, -9969.8, 39007.4, -14.81, -0.23], [2027.5, 100, -80, 240, 5984, 14760.1, -49317.7, 51825.7, -72.1, 67.93]];
  let wn = 0, wa = 0;
  for (const v of V) {
    const r = MAG.at(v[2], v[3], v[1] * 1000, v[0]);
    wn = Math.max(wn, Math.abs(r.X - v[4]), Math.abs(r.Y - v[5]), Math.abs(r.Z - v[6]), Math.abs(r.F - v[7]));
    wa = Math.max(wa, Math.abs(r.I / DEG - v[8]), Math.abs(r.D / DEG - v[9]));
  }
  say(MAG.model.name, 'released', MAG.model.released, ': worst', f1(wn, 3), 'nT and', f1(wa, 4), 'deg off NOAA\'s twelve');
  assert.ok(wn <= 0.06 && wa <= 0.006);
});

test('a battle placed at I69 reads I69\'s field, cached; one with no place reads the stated default', () => {
  const s = battle(), F = MAG.fieldOf(s, 2000, 2000, 300), G = MAG.fieldOf(s, 2010, 1990, 305);
  say('I69, July 2026:', 'declination', f1(F.D / DEG, 2), 'deg, dip', f1(F.I / DEG, 2), 'deg,', f1(F.F, 0), 'nT; the year', f1(F.year, 3), '; the same reading within a few metres:', F === G);
  assert.ok(Math.abs(F.D / DEG + 6.3) < 0.3 && Math.abs(F.I / DEG - 66.0) < 0.3 && Math.abs(F.F - 51100) < 300 && F === G && F.placed);
  const u = battle(); u.atlas = null;
  const N = MAG.fieldOf(u, 0, 0, 0);
  assert.ok(!N.placed && Math.abs(N.year - MAG.model.nowhere.year) < 0.01);
});

test('steady: the compass reads the magnetic heading, the true one less the declination', () => {
  let worst = 0; const out = [], s = battle(), recs = [0, 90, 180, 270].map((h) => inAir(s, h, 100));
  /* (each flown level until its speed has settled: speeding up or slowing, the card swings, as the next check shows) */
  flyAll(s, recs, 90, 0);
  for (const rec of recs) { const e = wrap(cmpOf(rec) - magOf(rec)); worst = Math.max(worst, Math.abs(e)); out.push(f1(cmpOf(rec)) + ' for ' + f1(magOf(rec))); }
  STEADY = recs[0]; STEADY.s = s;
  say('the compass for the magnetic heading,', out.join('; '));
  assert.ok(worst < 3);
});

test('turning: from north it first swings the other way and lags, from south it leads; rolled out it settles', () => {
  const s = battle(), recs = [inAir(s, 0, 95), inAir(s, 180, 95)];
  flyAll(s, recs, 20, 0);
  const m0 = recs.map(magOf), c0 = recs.map(cmpOf), low = [0, 0];
  flyAll(s, recs, 8, 15 * DEG, () => recs.forEach((r, i) => { low[i] = Math.min(low[i], wrap(cmpOf(r) - c0[i])); }));
  const lag = recs.map((r) => wrap(cmpOf(r) - magOf(r))), turned = recs.map((r, i) => wrap(magOf(r) - m0[i]));
  flyAll(s, recs, 20, 0); const settled = recs.map((r) => wrap(cmpOf(r) - magOf(r)));
  const N = { low: low[0], lag: lag[0], turned: turned[0], settled: settled[0] }, Sx = { low: low[1], lag: lag[1], turned: turned[1], settled: settled[1] };
  say('right from north: the aeroplane turned', f1(N.turned), 'deg, the compass first went', f1(N.low), 'and stands', f1(N.lag), 'off; from south it turned', f1(Sx.turned), 'and the compass', f1(Sx.lag), 'ahead; rolled out', f1(N.settled), 'and', f1(Sx.settled));
  assert.ok(N.turned > 5 && N.low < -3, 'from north the card first swings the other way');
  assert.ok(N.lag < -10 && Sx.lag > 10, 'it lags on the north side and leads on the south');
  assert.ok(Math.abs(N.settled) < 3 && Math.abs(Sx.settled) < 3, 'level again, it settles');
});

test('accelerating: on east the card swings north, slowing it swings south; on north it does not', () => {
  const s = battle(), recs = [inAir(s, 90, 75), inAir(s, 0, 75)];
  for (const r of recs) r.hands.throttle = 0.25;
  flyAll(s, recs, 25, 0);
  const e0 = recs.map((r) => wrap(cmpOf(r) - magOf(r))), most = [0, 0];
  for (const r of recs) { r.hands.throttle = 1; r.hands.prop = 1; }
  flyAll(s, recs, 15, 0, () => recs.forEach((r, i) => { const e = wrap(cmpOf(r) - magOf(r)) - e0[i]; if (Math.abs(e) > Math.abs(most[i])) most[i] = e; }));
  const E = most[0], Nn = most[1];
  say('full throttle on east: the card', f1(E), 'deg (toward north is less); on north', f1(Nn));
  assert.ok(E < -5 && Math.abs(Nn) < Math.abs(E) / 3);
});

test('the pilot sets his directional gyro to the compass, magnetic', () => {
  const rec = STEADY, s = rec.s;
  rec.ins.dg.w = 1; IN.setDG(rec);
  const dg = rec.ins.dgHdg / DEG, c = cmpOf(rec), tru = ((W.eulerOf(rec.b).psi / DEG) % 360 + 360) % 360;
  say('true', f1(tru), 'deg, the compass', f1(c), ', the directional gyro set to', f1(dg));
  assert.ok(Math.abs(wrap(dg - c)) < 0.5 && Math.abs(wrap(dg - tru) - 6.3) < 3);
});

let failed = 0;
(async () => {
  for (const [n, f] of tests) {
    try { await f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n   ' + (e && e.stack ? e.stack.split('\n').slice(0, 6).join('\n   ') : e)); }
  }
  console.log(failed ? failed + ' failed' : 'all passed');
  process.exitCode = failed ? 1 : 0;
})();

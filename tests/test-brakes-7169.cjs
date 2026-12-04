/* Brakes (7.169): the 172's wheel brakes as torques and its nose wheel on its bungee. Shapes and directions: a disc
   brake holds its torque over the tyre's radius whatever the wheel carries, so at full power on dry asphalt the 172 at
   gross stands on its toes, at half push as well, where the old law (a share of the wheel's load) let it slide away; a
   pivot on one toe swings the nose wheel past the pedals' 15 degrees toward its 30-degree stop, the outer wing tip coming
   round near the handbook's 27 ft; with a light toe the pedals' own steering holds.
   node tests/test-brakes-7169.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const W = CinderWings, C = CinderC172, CH = W.CH, DEG = Math.PI / 180, LB = 0.45359237, FT = 0.3048;
const GROSS = { front: 340 * LB, rear: 180 * LB, bagA: 200 * LB, bagB: 0, gal: 62 };
/* (the old law, for the direction: the mains braking by a share of their load) */
W.mark({ name: 'c172-loadshare', parent: 'c172rg', why: 'a check bed: the brakes as a share of the wheel\'s load (7.167)', changes: [
  { op: 'set', part: 'mainL', path: 'wheel.Tb', to: 0 }, { op: 'set', part: 'mainR', path: 'wheel.Tb', to: 0 }] });
function park(mark) {
  const af = W.resolve(mark); let zc = 0;
  for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'wheel') zc = Math.max(zc, P.at[2] + e.fig.L - af.cg[2]);
  const b = W.body(mark, { x: 0, y: 0, z: zc + 0.01, angle: 90, pitch: 0, roll: 0, speed: 0 }); C.loadout(b, GROSS);
  b.ctl[CH.gear] = b.cmd[CH.gear] = 1; b.ctl[CH.valve] = b.cmd[CH.valve] = 1;
  for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'propeller') { b.s[e.off] = 0; b.s[e.off + 1] = e.fig.fine; }
  if (!b.toe) b.toe = new Float64Array(2);
  return b;
}
const world = { datum: 0, ground: 0, t: 0 };
const run = (b, secs, each) => { for (let i = 0; i < secs * 120; i++) { if (each) each(i / 120); world.t = i / 120; W.step(b, world, 1 / 120); } };
function runup(mark, push) {
  const b = park(mark); b.toe[0] = b.toe[1] = push; run(b, 3);
  const n0 = b.n, e0 = b.e; b.cmd[CH.throttle] = 1; run(b, 15);
  return Math.hypot(b.n - n0, b.e - e0);
}
test('on its toes the 172 at gross stands at full power: the brake a torque, whatever the wheel carries', () => {
  const full = runup('c172rg', 1), half = runup('c172rg', 0.5), old = runup('c172-loadshare', 0.5);
  say('15 s at full power at gross: full push', full.toFixed(2), 'm, half push', half.toFixed(2), 'm; the old law at half push', old.toFixed(1), 'm');
  assert.ok(full < 0.5 && half < 1.5 && old > 10 * half);
});

/* a turn at a taxi's 3 m/s, full left rudder and the left toe at `toe`: the nose wheel's angle and the outer wing tip's radius */
function turn(toe) {
  const b = park('c172rg'); run(b, 3);
  let nose = null; for (const P of b.af.parts) if (P.id === 'nose') for (const e of P.fx) if (e.def.name === 'wheel') nose = e;
  b.cmd[CH.rudder] = -(17 + 44 / 60) * DEG; b.toe[0] = toe; b.toe[1] = 0;
  const pts = [];
  run(b, 30, (t) => { const V = Math.hypot(b.vn, b.ve); b.cmd[CH.throttle] = Math.max(0, Math.min(0.6, 0.3 + 0.2 * (3 - V))); if (t > 15) pts.push([b.n, b.e]); });
  const ang = (b.ctl[CH.rudder] * nose.fig.steer + b.s[nose.off + 7]) / DEG;
  /* (the circle through the centre of gravity's track, least squares) */
  let mx = 0, my = 0; for (const p of pts) { mx += p[0] / pts.length; my += p[1] / pts.length; }
  let Suu = 0, Svv = 0, Suv = 0, A = 0, B = 0;
  for (const p of pts) { const u = p[0] - mx, v = p[1] - my, q = u * u + v * v; Suu += u * u; Svv += v * v; Suv += u * v; A += u * q / 2; B += v * q / 2; }
  const det = Suu * Svv - Suv * Suv, uc = (A * Svv - B * Suv) / det, vc = (B * Suu - A * Suv) / det, R = Math.hypot(pts[0][0] - mx - uc, pts[0][1] - my - vc);
  return { ang, tip: (R + C.PLAN.span / 2) / FT };
}
test('a pivot on one toe swings the nose wheel past the pedals\' 15 degrees toward its stop; a light toe leaves the pedals\' steering', () => {
  const light = turn(0.3), hard = turn(1);
  say('the left toe at 0.3: the nose wheel at', light.ang.toFixed(1), 'deg, the outer wing tip on', light.tip.toFixed(1), 'ft; full toe:', hard.ang.toFixed(1), 'deg,', hard.tip.toFixed(1), 'ft (handbook: 15 degrees by the pedals, 30 with a brake, 27 ft)');
  assert.ok(Math.abs(light.ang + 15) < 3, 'the pedals\' steering holds');
  assert.ok(hard.ang < -18 && hard.ang >= -30.01, 'the toe castors it on');
  assert.ok(hard.tip < light.tip && Math.abs(hard.tip - 27) < 27 * 0.15);
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' failed' : 'all passed');
process.exitCode = failed ? 1 : 0;

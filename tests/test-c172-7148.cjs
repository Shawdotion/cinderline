/* The 172 (7.148): the Cessna 172RG as a Wings type built from its shape, refereed by its handbook. Shapes and
   directions: its planform and mass are the handbook's; a loading moves its centre of gravity as the loading sheet says;
   it stalls where the handbook says, slower with flap and faster with the centre of gravity forward; it climbs less as
   the air thins, and the gear down costs it speed. Its drawing is the flying body's (each surface follows its own), it
   stands on its legs where the handbook stands it, its pilot flies a circuit by its controls and lands on the runway,
   and FLY THE 172 lays its field in a window of the country with its pilot walking out to it.
   node tests/test-c172-7148.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const W = CinderWings, C = CinderC172, DEG = Math.PI / 180, KT = 0.514444, LB = 0.45359237, FPM = 0.00508, FT = 0.3048;
const f0 = (v, n) => Number(v).toFixed(n == null ? 0 : n);
const AFT = { front: 340 * LB, rear: 180 * LB, bagA: 200 * LB, gal: 62 }, FWD = { front: 661 * LB, rear: 59 * LB, gal: 62 };

test('the airframe: the handbook\'s span, area and empty weight, its empty centre of gravity at 38.5 in, every load at its station', () => {
  const af = W.resolve('c172rg');
  say('span', f0(af.span, 3), 'm, area', f0(af.S, 3), 'm2, empty', f0(af.m / LB), 'lb at', f0(-af.cg[0] / 0.0254, 2), 'in; Ixx', f0(af.Ixx), 'Iyy', f0(af.Iyy), 'Izz', f0(af.Izz), 'kg m2');
  assert.ok(Math.abs(af.S - 16.165) < 0.01 && Math.abs(af.span - 10.922) < 0.01 && Math.abs(af.m / LB - 1558) < 0.5 && Math.abs(-af.cg[0] / 0.0254 - 38.5) < 0.05);
  assert.ok(af.Ixx > 900 && af.Ixx < 1800 && af.Iyy > af.Ixx && af.Izz > af.Iyy, 'an inertia from where its masses sit');
  const a = C.loadout(W.body('c172rg', { psi: 0 }), AFT), b = C.loadout(W.body('c172rg', { psi: 0 }), FWD);
  /* ((Finals) a loading sheet's centre of gravity is the gear's down: the body counts its legs where they are, and a new
     body's levers stand at nought, its gear up) */
  a.ctl[W.CH.gear] = b.ctl[W.CH.gear] = 1;
  say('loaded to', f0(a.m / LB), 'lb: aft at', f0(C.arm(a), 2), 'in, forward at', f0(C.arm(b), 2), 'in (limits 39.5 and 46.5)');
  assert.ok(Math.abs(a.m / LB - 2650) < 1 && Math.abs(b.m / LB - 2650) < 1 && C.arm(a) > 45 && C.arm(a) < 46.5 && C.arm(b) > 39.5 && C.arm(b) < 41);
});

/* the stall: at each angle of attack the elevator that balances it, and the most lift so held; power off, gear down */
function stall(load, flap) {
  const af = W.resolve('c172rg'), ctl = af.parts.find((p) => p.kind === 'controls').fx[0].fig;
  const b = C.loadout(W.body('c172rg', { psi: 0 }), load), world = { datum: 0, dT: 0, steady: true }, V = 30, q = 0.5 * 1.225 * V * V;
  b.ctl[W.CH.flap] = flap * DEG; b.ctl[W.CH.gear] = 1; b.ctl[W.CH.throttle] = 0;
  const at = (al, de) => { b.ctl[W.CH.elevator] = de; b.vn = V * Math.cos(al); b.ve = 0; b.vd = V * Math.sin(al); return W.wrench(b, world); };
  let best = { CL: 0, de: 0 };
  for (let al = 0.15; al < 0.40; al += 0.005) {
    let lo = ctl.eLo, hi = ctl.eHi; const m0 = at(al, lo).my;
    if ((m0 > 0) === (at(al, hi).my > 0)) continue;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if ((at(al, mid).my > 0) === (m0 > 0)) lo = mid; else hi = mid; }
    const w = at(al, lo), CL = (w.fx * Math.sin(al) - w.fz * Math.cos(al)) / (q * af.S);
    if (CL > best.CL) best = { CL, de: lo };
  }
  return { kt: Math.sqrt(2 * b.m * 9.80665 / (1.225 * af.S * best.CL)) / KT, de: best.de / DEG, stop: ctl.eHi / DEG };
}
test('the stall: within 2 kt of the handbook clean, slower with flap, faster forward where the elevator runs out first', () => {
  const a0 = stall(AFT, 0), a30 = stall(AFT, 30), f0_ = stall(FWD, 0), f30 = stall(FWD, 30);
  say('aft:', f0(a0.kt, 1), 'and', f0(a30.kt, 1), 'KCAS clean and flaps 30 (handbook 54, 50); forward:', f0(f0_.kt, 1), 'and', f0(f30.kt, 1), '(57, 51); elevator forward clean', f0(f0_.de, 1), 'of', f0(f0_.stop, 1), 'deg');
  assert.ok(Math.abs(a0.kt - 54) < 2 && Math.abs(f0_.kt - 57) < 2.5, 'the clean stall where the handbook has it');
  assert.ok(a30.kt < a0.kt - 3 && f30.kt < f0_.kt - 3 && f0_.kt > a0.kt && f30.kt > a30.kt);
  assert.ok(f0_.de > a0.de && f0_.de > f0_.stop - 2, 'forward, the elevator is near its stop at the stall');
});

test('the climb falls as the air thins; the gear down costs speed; more throttle, more speed', () => {
  const set = (b) => C.loadout(b, AFT);
  const roc = (hft, kcas) => { const h = hft * FT, s = Math.sqrt(CinderAir.at(h, 0).rho / 1.225), V = kcas * KT / s;
    const r = W.trim('c172rg', { h, V, ctl: { throttle: 1, flap: 0, gear: 0 }, set }); return V * Math.sin(r.gamma) / FPM; };
  const r0 = roc(0, 84), r8 = roc(8000, 78);
  say('full throttle, 2,700 rpm:', f0(r0), 'fpm at sea level,', f0(r8), 'fpm at 8,000 ft (handbook ~800 and ~420: the gap is open, see the UPDATE)');
  assert.ok(r0 > 600 && r8 > 200 && r8 < r0 * 0.75);
  const level = (thr, gear) => { let lo = 30, hi = 90; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2;
    const r = W.trim('c172rg', { h: 6000 * FT, V: mid, ctl: { throttle: thr, flap: 0, gear }, set }); if (Number.isFinite(r.gamma) && r.gamma > 0) lo = mid; else hi = mid; } return lo / KT; };
  const up = level(0.85, 0), down = level(0.85, 1), less = level(0.7, 0);
  say('level at 6,000 ft:', f0(up, 1), 'KTAS gear up,', f0(down, 1), 'gear down,', f0(less, 1), 'with less throttle');
  assert.ok(down < up - 5 && less < up - 3);
});

/* ---- (pieces 2b and 3) the drawn 172, its legs, its pilot, its field ---- */
const S = CinderSim.Simulation, PL = CinderPlanes, vm = require('node:vm');
for (const f of ['air-models.js', 'c172-model.js']) vm.runInThisContext(fs.readFileSync(path.join(GAME, f), 'utf8'), { filename: f });
const flatBattle = () => {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 800, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland',
    fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', atlas: null };
  const s = new S(7);
  s.units.length = 0; if (s.squads) s.squads.length = 0; s.vehicles.length = 0;
  s.heightAt = () => 0; if (s.wind) { s.wind.x = 0; s.wind.y = 0; }
  s.resolveObjectives = () => {}; s.checkBreakOff = () => {};
  return s;
};
test('the drawn 172 is the flying one: each surface follows its body\'s, the legs fold away, and it stands on its legs where the handbook stands it', () => {
  const md = CinderC172Model.build(), surf = md.parts.filter((q) => q.surf), legs = md.parts.filter((q) => q.gear);
  const s = flatBattle(), rec = s.planePark({ x: 300, y: 400, angle: 0, load: { front: 80 }, gal: 40 }), b = rec.b;
  assert.equal(surf.length, 7, 'flaps, ailerons, elevators and the rudder each a part');
  for (const q of surf) assert.ok(b.af.parts.some((P) => P.id === q.follows && P.fx.some((e) => e.def.name === 'surface')), q.name + ' follows no surface');
  /* flaps down: both flap parts' trailing edges go down (a positive turn), and by the flap's own angle */
  b.ctl[W.CH.flap] = 20 * DEG; const fl = surf.filter((q) => q.surf === 'flap').map((q) => q.sense * W.deflectionOf(b, q.follows) / DEG);
  /* the stick right: the right aileron up, the left down */
  b.ctl[W.CH.aileron] = 10 * DEG; const aR = W.deflectionOf(b, surf.find((q) => q.name === 'aileronR').follows), aL = W.deflectionOf(b, surf.find((q) => q.name === 'aileronL').follows);
  b.ctl[W.CH.flap] = 0; b.ctl[W.CH.aileron] = 0;
  say('flaps 20:', fl.map((v) => f0(v, 1)).join(' and '), 'deg down; stick right: right aileron', f0(aR / DEG, 1), 'left', f0(aL / DEG, 1), '(+ down); legs fold', legs.map((q) => f0(q.foldAng / DEG)).join(', '), 'deg');
  assert.ok(fl.every((v) => Math.abs(v - 20) < 0.01) && aR < 0 && aL > 0);
  assert.ok(legs.length === 3 && legs.every((q) => q.foldAng > 60 * DEG && q.foldAng < 120 * DEG));
  const q = PL.poseOf(rec), lineUp = q.z, nose = rec.b.s[rec.b.af.parts.find((P) => P.id === 'nose').fx.find((e) => e.def.name === 'wheel').off + 2] / (rec.b.m * 9.80665);
  for (let i = 0; i < 150; i++) s.step(1 / 30);
  say('parked: the propeller\'s axis', f0(lineUp, 3), 'm over the runway (the handbook\'s 10 in under a 76 in disc: 1.219), the nose wheel', f0(nose * 100), '% of the weight; 5 s later moved', f0(Math.hypot(rec.p.x - 300, rec.p.y - 400), 3), 'm');
  assert.ok(Math.abs(lineUp - 1.219) < 0.03 && nose > 0.2 && nose < 0.45 && Math.hypot(rec.p.x - 300, rec.p.y - 400) < 0.05);
});
test('its pilot flies it by its controls alone: off the runway, round the circuit, and down on the runway again', () => {
  const s = flatBattle(), A = { x: 300, y: 400 }, B = { x: 300 + 1087, y: 400 };
  CinderPlanePilot.model.warm = 10;
  const rec = s.planePark({ x: A.x - 60, y: A.y, angle: 0, load: { front: 80 }, gal: 40 });
  s.planeFly(rec, { A, B, z: 0, w: 23, side: -1, hold: { x: A.x - 25, y: A.y } });
  let up = null, top = 0, down = null;
  const legs = [];
  for (let i = 0; i < 520 * 30 && !rec.crashed && !down; i++) {
    s.step(1 / 30);
    if (!up && !rec.p.onGround && rec.p.agl > 10) up = { t: s.time, x: rec.p.x };
    top = Math.max(top, rec.p.z);
    if (up && rec.pilot.phase === 'circuit') legs.push(rec.pilot.legName);
    if (up && rec.pilot.phase === 'rollout' && !down) down = { t: s.time, x: rec.p.x, y: rec.p.y, kt: rec.p.ias / KT };
  }
  const seen = [...new Set(legs.filter(Boolean))];
  say('airborne at', up ? f0(up.t) + ' s, ' + f0(up.x - A.x) + ' m from the threshold' : 'never', '; highest', f0(top / FT), 'ft; legs', seen.join(' > '),
    '; down', down ? f0(down.x - A.x) + ' m past the threshold, ' + f0(Math.abs(down.y - A.y), 1) + ' m off the centre line at ' + f0(down.kt) + ' kt' : 'never', '; peak on the legs', f0(rec.peakN / (rec.b.m * 9.80665), 2), 'g', rec.crashed ? '; CRASHED ' + rec.crashed : '');
  assert.ok(up && !rec.crashed && down, 'it took off and came down on its wheels');
  assert.deepEqual(seen.slice(0, 5), ['upwind', 'crosswind', 'downwind', 'base', 'final']);
  assert.ok(top > 900 * FT && top < 1150 * FT, 'the circuit at its height');
  assert.ok(down.x > A.x && down.x < A.x + 600 && Math.abs(down.y - A.y) < 8 && down.kt < 65 && rec.peakN < 2.5 * rec.b.m * 9.80665, 'on the runway, slow, gently');
});
test('FLY THE 172: the field laid in a window of the country, its runway on its levels, nothing on its strip; its pilot walks out and climbs in', () => {
  S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({}));
  const s = new S(4), Fd = s.airstrip;
  assert.ok(Fd && s.map.w === 4000, 'no field');
  const rw = s.roads.find((r) => r.runway);
  let off = 0; for (let i = 0; i < rw.points.length; i++) off = Math.max(off, Math.abs(s.heightAt(rw.points[i][0], rw.points[i][1]) - rw.zs[i]));
  const onStrip = (o) => { const dx = o.x - Fd.cx, dy = o.y - Fd.cy, along = dx * Fd.u.x + dy * Fd.u.y, across = dx * Fd.n.x + dy * Fd.n.y; return Math.abs(along) < Fd.half && Math.abs(across) < Fd.w / 2 + 10; };
  const blocking = (s.objects || []).filter((o) => o && !o.fieldBuilding && onStrip(o)).length, marks = (s.dressing || []).filter((d) => d.k === 'marking').length;
  const C = s.airstripCrew; let seatedAt = null;
  for (let i = 0; i < 200 * 30 && !seatedAt; i++) { s.step(1 / 30); if (C.phase === 'seated') seatedAt = s.time; }
  say('runway', f0(Fd.len), 'm falling', f0(Math.abs(Fd.fall), 1), 'm, its ground on its levels to', f0(off * 100, 1), 'cm;', marks, 'strips of paint; things on the runway', blocking, '; the pilot seated at', seatedAt == null ? 'never' : f0(seatedAt) + ' s', '; woods cleared', Fd.removed.groves);
  assert.ok(off < 0.05 && blocking === 0 && marks > 40 && seatedAt != null && s.units.length === 1 && s.planes.length === 1);
});

let failed = 0;
(async () => {
  for (const [n, f] of tests) { try { await f(); console.log('PASS', n); } catch (e) { failed++; console.log('FAIL', n, '\n    ', e && e.message); } }
  console.log(failed ? failed + ' failed' : 'all passed');
  process.exitCode = failed ? 1 : 0;
})();

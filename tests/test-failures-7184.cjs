/* Failures (7.184): each failure is a state of its part, and what the panel shows comes from that part's own machine.
   Shapes and directions, not outcomes: a gyro's axis is carried by a turning case once its rotor has run down, and holds
   while it spins; the battery carries the loads when the alternator stops, and its control unit trips and resets as the
   handbook says; a pitot blocked at its mouth and drain keeps its air (the airspeed rises in a climb), blocked at the mouth
   alone bleeds to nothing; blocked static ports stop the altimeter and the alternate source brings it back; a dead
   magneto stops the engine on its own position, a fouled plug kills one cylinder on its magneto; water in the selected
   tank stops the engine and it runs again behind it; a door unlatched trails only when the cabin is above the air on it.
   node tests/test-failures-7184.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, W = CinderWings, PL = CinderPlanes, FL = CinderPlaneFailures, IN = CinderPlaneInstruments;
const KT = 0.514444, FT = 0.3048, DEG = Math.PI / 180, INHG = 3386.389;
const f1 = (v, n) => Number(v).toFixed(n == null ? 1 : n);
const flat = () => {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 4000, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland',
    fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', atlas: null };
  const s = new S(7);
  s.units.length = 0; if (s.squads) s.squads.length = 0; s.vehicles.length = 0;
  s.heightAt = () => 0; if (s.wind) { s.wind.x = 0; s.wind.y = 0; }
  s.resolveObjectives = () => {}; s.checkBreakOff = () => {};
  return s;
};
/* a 172 in the air, its engine running, flown by nobody (as airrace.ts starts a racer) */
function inAir(s, id, x, y, z, angle, kt, hands) {
  const rec = s.planePark({ x, y, angle, id, load: { front: 80 }, gal: 40 });
  const b = W.body('c172rg', { x, y, z, angle, pitch: 0, roll: 0, speed: kt * KT });
  CinderC172.loadout(b, { front: 80, gal: 40 });
  b.ctl[W.CH.gear] = b.cmd[W.CH.gear] = 0; b.ctl[W.CH.valve] = b.cmd[W.CH.valve] = 1;
  for (const Pt of b.af.parts) for (const e of Pt.fx) if (e.def.name === 'propeller') b.s[e.off] = -1;
  rec.b = b; rec.hard = CinderWingsFly.hardPoints(b.af);
  Object.assign(rec.hands, { gear: 0, brake: 0, throttle: 0.75, key: 3, mags: 1, master: 1, mix: 1, prop: 0.85, carb: 0, fuel: 3, avionics: 1, beacon: 1 }, hands || {});
  const c0 = PL.commandsOf(rec, s, 0); if (c0 && c0.throttle != null) b.ctl[W.CH.throttle] = b.cmd[W.CH.throttle] = c0.throttle;
  W.write(b, rec.p); PL.fieldsOf(s, rec); rec.state = 'flying';
  return rec;
}
const run = (s, secs, each) => { for (let i = 0; i < secs * 30; i++) { s.step(1 / 30); if (each) each(i); } };
const aiErr = (rec) => Math.acos(Math.max(-1, Math.min(1, -rec.ins.ai.g[2]))) / DEG;

test('the list: ten failures, each its part, what it breaks, what each instrument shows; set and clear booked', () => {
  const ids = FL.list.map((F) => F.id);
  say('failures:', ids.join(', '));
  assert.deepEqual(ids, ['vacuum', 'alternator', 'pitot', 'static', 'mag', 'plug', 'fuel', 'water', 'carbice', 'door']);
  for (const F of FL.list) assert.ok(F.name && F.part && F.breaks && F.shows && Object.keys(F.shows).length >= 2 && typeof F.set === 'function' && typeof F.clear === 'function' && typeof F.live === 'function', F.id);
  const s = flat(), rec = inAir(s, 'L', 1000, 1000, 600, 0, 100);
  run(s, 1);
  FL.byId.vacuum.set(rec, { how: 'worn', share: 0.4 });
  const a = FL.active(rec);
  assert.ok(a.length === 1 && a[0].id === 'vacuum' && a[0].opts.share === 0.4 && rec.book.some((e) => e.what === 'failure' && e.failure === 'vacuum'));
  assert.ok(FL.clear(rec, 'vacuum') && !rec.fail.vacuum && rec.book.some((e) => e.what === 'failure cleared' && e.failure === 'vacuum'));
});

test('the vacuum pump: sheared, the suction falls at once and the rotors run down; a rotor run down turns with the case, a spun one holds', () => {
  const s = flat(), A = inAir(s, 'A', 1000, 1000, 800, 0, 100), B = inAir(s, 'B', 1000, 2500, 800, 0, 100);
  /* both gyros up to speed first (a minute and a half of their own spin-up, the battle's clock not needed for it) */
  run(s, 2);
  /* (spun up and erected: the gyro's axis on the true up, as an erected gyro's is) */
  for (const r of [A, B]) { r.ins.ai.w = r.ins.dg.w = 1; r.ins.ai.g = [0, 0, -1]; }
  FL.set(B, 'vacuum', { how: 'sheared' });
  run(s, 3);
  const suc = B.ins.suction / INHG;
  /* B's rotors as they are some twenty minutes on (the spin-down's own law, e^(-t/400)): r = 300 w */
  B.ins.ai.w = B.ins.dg.w = Math.exp(-1200 / 400);
  const e0 = [aiErr(A), aiErr(B)];
  /* a roll to the left and back, in both (within the gyro's 110 deg of bank: past it, it tumbles on its stops) */
  let maxBank = 0;
  run(s, 6, (i) => { for (const r of [A, B]) r.hands.roll = i < 30 ? -0.4 : i < 60 ? 0.4 : 0; maxBank = Math.max(maxBank, Math.abs(W.eulerOf(A.b).phi) / DEG); });
  const e1 = [aiErr(A), aiErr(B)];
  say('suction 3 s after the shear', f1(suc, 2), 'inHg; after a roll left and back (to', f1(maxBank, 0), 'deg): the spun gyro', f1(e0[0], 2), '->', f1(e1[0], 2), 'deg; the one run down to', f1(B.ins.ai.w, 3), 'of its speed', f1(e0[1], 2), '->', f1(e1[1], 2), 'deg');
  assert.ok(suc < 0.2, 'the suction gone');
  assert.ok(e1[0] < 2, 'a spun rotor holds its axis through the roll');
  assert.ok(e1[1] - e0[1] > 3 * Math.max(0.2, e1[0] - e0[0]), 'a rotor run down is carried by its gimbals much further');
});

test('the alternator: its belt broken, the battery carries the loads and its volts fall; a nuisance trip resets on the master, a runaway regulator trips again', () => {
  const s = flat(), r = inAir(s, 'E', 1000, 1000, 800, 0, 100, { nav: 1, strobe: 1 });
  run(s, 3);
  const v0 = r.ins.volts, q0 = r.b.loadQ;
  FL.set(r, 'alternator', { how: 'belt' });
  run(s, 2); const a1 = r.ins.amps, v1 = r.ins.volts, low1 = r.ins.lowV, q1 = r.b.loadQ;
  run(s, 60); const v2 = r.ins.volts;
  say('charging at', f1(v0, 2), 'V; belt gone: ammeter', f1(a1), 'A, bus', f1(v1, 2), 'V, LOW VOLTAGE', low1, '; a minute on', f1(v2, 2), 'V; the alternator\'s drag on the engine', f1(q0, 2), '->', f1(q1, 2), 'N m');
  assert.ok(v0 > 28 && a1 < -8 && v1 < 25.5 && low1 && v2 < v1 && q1 < q0 * 0.8);
  FL.clear(r, 'alternator'); run(s, 2);
  FL.set(r, 'alternator', { how: 'trip' }); run(s, 1);
  const tripped = r.ins.el.tripped;
  r.hands.alt = 0; run(s, 0.5); r.hands.alt = 1; run(s, 2);
  const reset = !r.ins.el.tripped && r.ins.volts > 28;
  FL.clear(r, 'alternator'); FL.set(r, 'alternator', { how: 'regulator' }); run(s, 1);
  const t1 = r.ins.el.tripped; r.hands.alt = 0; run(s, 0.5); r.hands.alt = 1; run(s, 1);
  say('a nuisance trip:', tripped, 'then reset by ALT off and on:', reset, '; a runaway regulator trips', t1, 'and again after its reset', r.ins.el.tripped);
  assert.ok(tripped && reset && t1 && r.ins.el.tripped);
});

/* the instruments alone, read as the aeroplane stands, lifted by hand to a new height with its speed through the air kept:
   what the lines make of the new air there, with no pilot's climb between */
const lift = (s, r, dz, secs) => { r.b.d -= dz; for (let i = 0; i < secs * 30; i++) IN.read(s, r, 1 / 30); };
test('the pitot: blocked at its mouth and drain it keeps its air and reads more higher up; at its mouth alone it bleeds to nothing; its ice melts with heat', () => {
  const s = flat(), A = inAir(s, 'P1', 1000, 1000, 300, 0, 85), B = inAir(s, 'P2', 1000, 2500, 300, 0, 85);
  const C = inAir(s, 'P3', 1000, 3500, 300, 0, 85, { pitotHeat: 1 });
  run(s, 5);
  FL.set(A, 'pitot', { ram: true, drain: true, by: 'insect' }); FL.set(B, 'pitot', { ram: true, drain: false, by: 'insect' });
  lift(s, A, 0, 1); const k0 = A.ins.asi / KT;
  lift(s, A, 300, 3); lift(s, B, 0, 10);
  const trueA = A.b.tas * Math.sqrt(CinderAir.airOf(s, -A.b.d).rho / 1.225) / KT, readA = A.ins.asi / KT, readB = B.ins.asi / KT;
  /* (ice in a heated tube in air above freezing: it melts in the element's heat and the air's) */
  FL.set(C, 'pitot', { ram: true, drain: true, by: 'ice' }); const ice0 = C.fail.pitot.ice; run(s, 30); const ice1 = C.fail.pitot.ice;
  say('mouth and drain: lifted 984 ft, the needle', f1(k0), '->', f1(readA), 'kt against', f1(trueA), 'kt now; mouth alone:', f1(readB), 'kt; ice', f1(ice0 * 1000, 2), '->', f1(ice1 * 1000, 2), 'g in 30 s with the heat on');
  assert.ok(readA - k0 > 10 && readA - trueA > 10, 'the trapped line reads high as the static falls under it');
  assert.ok(readB < 30, 'the drain bleeds the line to the air (to the ports\' own suction: below the dial\'s first mark)');
  assert.ok(ice1 < ice0, 'the heat melts the ice');
});

test('the static ports: blocked, the altimeter stops and the VSI falls to nought; the alternate source brings them back', () => {
  const s = flat(), r = inAir(s, 'S', 1000, 1000, 300, 0, 85);
  run(s, 5);
  FL.set(r, 'static', { by: 'tape' });
  lift(s, r, 0, 2);
  const alt0 = r.ins.alt;
  lift(s, r, 100, 20);
  const held = r.ins.alt - alt0, vsi = r.ins.vsi / FT * 60;
  r.hands.altStatic = 1; lift(s, r, 0, 3);
  const moved = (r.ins.alt - alt0) / FT;
  say('lifted 328 ft with the ports taped: the altimeter moved', f1(held / FT, 1), 'ft, the VSI', f1(vsi, 0), 'fpm; on the cabin\'s air it has moved', f1(moved, 0), 'ft');
  assert.ok(Math.abs(held) < 0.5 && Math.abs(vsi) < 30);
  assert.ok(Math.abs(moved - 328) < 60, 'the alternate source reads the cabin, near the air');
});

test('the ignition: a dead magneto stops the engine on its own position, a fouled plug kills its cylinder on its magneto, an ungrounded one runs with the key off', () => {
  const s = flat(), r = inAir(s, 'M', 1000, 1000, 800, 0, 100);
  run(s, 2);
  FL.set(r, 'mag', { side: 'L', how: 'dead' });
  r.hands.key = 2; run(s, 0.2); const onDead = r.eng.firing;
  r.hands.key = 3; run(s, 0.5); const onBoth = r.eng.firing, spark = r.eng.cyl.reduce((a, v) => a + v, 0) / 4;
  FL.clear(r, 'mag'); FL.set(r, 'plug', { cyl: 2, pos: 'bottom' }); run(s, 0.2);
  const roughBoth = r.eng.rough; r.hands.key = 2; run(s, 0.2); const roughL = r.eng.rough, dead = Array.from(r.eng.cyl).filter((v) => v === 0).length;
  r.hands.key = 3; FL.clear(r, 'plug'); FL.set(r, 'mag', { side: 'R', how: 'ungrounded' }); r.hands.key = 0; run(s, 0.2); const hot = r.eng.firing;
  say('left magneto dead: on L firing', onDead, ', on BOTH', onBoth, 'at', f1(spark * 100), '% spark; a fouled plug: rough', f1(roughBoth, 3), 'on BOTH,', f1(roughL, 3), 'on its magneto with', dead, 'cylinder dead; an ungrounded right magneto, key OFF: firing', hot);
  assert.ok(!onDead && onBoth && spark > 0.9 && spark < 1);
  assert.ok(roughBoth > 0 && roughBoth < 0.05 && roughL > 0.3 && dead === 1 && hot);
});

test('the fuel: water in the selected tank stops the engine while it goes through the jet, and it runs again behind it; a blocked vent draws the air over the fuel down', () => {
  const s = flat(), r = inAir(s, 'F', 1000, 1000, 900, 0, 100, { fuel: 1 }), v = inAir(s, 'V', 1000, 2500, 900, 0, 100);
  run(s, 2);
  FL.set(r, 'water', { side: -1, kg: 0.06 }); FL.set(v, 'fuel', { how: 'vent' });
  let stopped = null, again = null;
  run(s, 120, () => { const t = s.time; if (!stopped && !r.eng.firing) stopped = t; if (stopped && !again && r.eng.firing) again = t; });
  const air = CinderAir.airOf(s, -v.b.d).p;
  say('water: the engine stopped', stopped ? f1(stopped - 2, 0) + ' s on' : 'never', ', firing again', again ? f1(again - stopped, 0) + ' s later' : 'not yet', '; vent blocked: the air over the fuel', f1(v.eng.ull / 1000, 2), 'kPa against the air\'s', f1(air / 1000, 2));
  assert.ok(stopped && again, 'stops on the water and runs again behind it');
  assert.ok(v.eng.ull < air - 200, 'the sealed air over the fuel expands as the fuel leaves');
});

test('the door: unlatched with the cabin fed by its vents it trails a few degrees and drags; with the cabin shut the air under the wing holds it', () => {
  const s = flat(), A = inAir(s, 'D1', 1000, 1000, 800, 0, 100, { vents: 1, cabinAir: 1 }), B = inAir(s, 'D2', 1000, 2500, 800, 0, 100);
  run(s, 2);
  FL.set(A, 'door', { side: -1 }); FL.set(B, 'door', { side: -1 });
  run(s, 3);
  const dA = A.ins.cab.door[0] / DEG, dB = B.ins.cab.door[0] / DEG, gap = A.ins.cab.gap;
  const w0 = W.wrench(A.b, A.world, s.time).fx; const keep = A.b.door[0]; A.b.door[0] = 0; const w1 = W.wrench(A.b, A.world, s.time).fx; A.b.door[0] = keep;
  say('vents open: the door trails', f1(dA, 1), 'deg (its aft edge', f1(0.84 * Math.sin(dA * DEG) / 0.0254, 1), 'in out), the gap', f1(gap * 1e4, 0), 'cm2, the cabin cp', f1(A.ins.cab.cp, 3), 'over the door\'s', f1(A.ins.cab.out, 3), '; its drag', f1(w1 - w0, 0), 'N; the cabin shut: the door', f1(dB, 1), 'deg');
  assert.ok(dA > 0.3 && dA < 25 && gap > 0 && w1 - w0 > 0, 'it trails and drags');
  assert.ok(dB < dA, 'shut, the cabin is not above the air on its face');
});

test('its cost: a 172 with failures set reads its panel in a few microseconds more', () => {
  const s = flat(), r = inAir(s, 'C', 1000, 1000, 800, 0, 100);
  run(s, 2);
  const t = (n) => { const a = process.hrtime.bigint(); for (let i = 0; i < n; i++) IN.read(s, r, 1 / 30); return Number(process.hrtime.bigint() - a) / n / 1000; };
  t(300); const plain = t(2000);
  FL.set(r, 'pitot', {}); FL.set(r, 'static', {}); FL.set(r, 'door', {}); r.hands.altStatic = 1; r.hands.vents = 1;
  t(300); const failed = t(2000);
  say('the panel\'s read:', f1(plain, 1), 'us a step as built,', f1(failed, 1), 'us with the pitot, the ports and a door failed and the cabin read');
  assert.ok(failed < plain + 60);
});

let failed = 0;
(async () => {
  for (const [n, f] of tests) {
    try { await f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n   ' + (e && e.stack ? e.stack.split('\n').slice(0, 6).join('\n   ') : e)); }
  }
  console.log(failed ? failed + ' failed' : 'all passed');
  process.exitCode = failed ? 1 : 0;
})();

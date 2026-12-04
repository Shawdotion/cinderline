/* Lessons (7.171): the 172's lessons as the battle starts them and books them. Shapes and directions: each start seats
   the battle's own pilot with his own weight; cold and dark is the ramp with nothing running; at the hold the aeroplane
   stands at the end in use's bars, nose to the runway, its engine idling and its gyros spun; in the air it starts on the
   pilot's downwind or the field's PAPI path at the handbook's speed as its own airspeed indicator reads it, trimmed, so
   that left alone it holds its path; the same seed starts the same lesson; and a landing is booked from what the battle
   measured: the runway it rolled in from, past its threshold, near its centre line, mains first, gently, its approach at
   200 ft against the PAPI, its end (stopped, or off again with its lift-off not counted a bounce).
   node tests/test-lessons-7171.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const S = CinderSim.Simulation, W = CinderWings, DEG = Math.PI / 180, KT = 0.514444, FT = 0.3048;
const make = (start, seed) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', fires: 'off' }, S.c172Settings({ start })); return new S(seed || 4); };
const run = (sim, secs, stop) => { for (let k = 0; k < secs * 60 && !(stop && stop()); k++) sim.step(1 / 60); };
const asi = (r) => r.ins.asi / KT, f1 = (v) => (+v).toFixed(1);

test('on the ground: cold and dark on the ramp, nothing running; at the hold its engine idling, nose to the runway at the bars', () => {
  const c = make('cold'), rc = c.planes[0], u = c.unitById(rc.seats[0]);
  say('cold: the pilot', u && u.person && u.person.name, 'seated', !!(u && u.planeSeated), 'key', rc.hands.key, 'master', rc.hands.master, 'rpm', Math.round(rc.p.rpm), 'mass', f1(rc.b.m), 'kg');
  assert.ok(u && u.planeSeated === rc.id && rc.hands.key === 0 && rc.hands.master === 0 && rc.p.rpm < 1 && rc.b.m > 700 + 50);
  const h = make('hold'), rh = h.planes[0], F = h.airstrip, a = F.active, link = a.s > 0 ? F.links[0] : F.links[2], bars = F.at(link, F.w / 2 + 31.7);
  const toRw = Math.atan2(-F.n.y, -F.n.x), off = Math.hypot(rh.p.x - bars.x, rh.p.y - bars.y), turn = Math.abs(Math.atan2(Math.sin(rh.p.angle - toRw), Math.cos(rh.p.angle - toRw))) / DEG;
  run(h, 5);
  say('hold:', f1(off), 'm from its place behind the bars, nose', f1(turn), 'deg off the runway\'s way; after 5 s', Math.round(rh.p.rpm), 'rpm, suction', f1(rh.ins.suction / 3386.39), 'inHg, oil', Math.round((rh.ins.oilT - 273.15) * 1.8 + 32), 'F, the pilot', rh.pilot.phase);
  assert.ok(off < 1.5 && turn < 3 && rh.p.rpm > 600 && rh.ins.suction / 3386.39 > 4 && rh.pilot.phase === 'runup');
});

test('in the air: trimmed where it starts, on the downwind and on final; left alone it holds its path', () => {
  for (const start of ['circuit', 'final']) {
    const sim = make(start), r = sim.planes[0], F = sim.airstrip, a = F.active, PP = CinderPlanePilot.model.fly, ux = (a.B.x - a.A.x) / F.len, uy = (a.B.y - a.A.y) / F.len;
    r.player = true;
    const z0 = r.p.z, th0 = W.eulerOf(r.b).theta, s0 = asi(r), wantV = start === 'circuit' ? 95 : 65;
    let where = '';
    if (start === 'circuit') {
      const m = { x: (a.A.x + a.B.x) / 2 + uy * PP.offset, y: (a.A.y + a.B.y) / 2 - ux * PP.offset };
      where = f1(Math.hypot(r.p.x - m.x, r.p.y - m.y)) + ' m from abeam the middle, ' + f1((r.p.z - a.z - PP.height) / FT) + ' ft off the circuit height';
      assert.ok(Math.hypot(r.p.x - m.x, r.p.y - m.y) < 5 && Math.abs(r.p.z - a.z - PP.height) < 3);
    } else {
      const E = F.ends.find((e) => e.end === -a.s), P = F.papi.find((q) => q.end === E.name), U = P.units, cx = (U[0].x + U[1].x) / 2, cy = (U[0].y + U[1].y) / 2;
      const e = Math.atan2(r.p.z - (F.zAt(P.s) + 0.9), Math.hypot(r.p.x - cx, r.p.y - cy)) / DEG;
      where = 'on ' + E.name + '\'s PAPI at ' + f1(e) + ' deg (its path ' + P.gp + '), gear ' + r.b.ctl[W.CH.gear] + ' flaps ' + Math.round(r.b.ctl[W.CH.flap] / DEG);
      assert.ok(Math.abs(e - P.gp) < 0.15 && r.b.ctl[W.CH.gear] > 0.99 && Math.abs(r.b.ctl[W.CH.flap] / DEG - 30) < 0.5);
    }
    run(sim, 10);
    const dth = (W.eulerOf(r.b).theta - th0) / DEG, dz = (r.p.z - z0) / FT, path = start === 'final' ? -(r.p.z - z0) / 10 / 0.00508 : 0;
    say(start + ':', where + '; its ASI', f1(s0), 'kt (the lesson\'s', wantV + ');', 'hands off for 10 s: pitch', f1(dth), 'deg,', start === 'final' ? 'down ' + Math.round(path) + ' ft/min' : 'height ' + f1(dz) + ' ft', ', ASI', f1(asi(r)));
    assert.ok(Math.abs(s0 - wantV) < 2, 'the handbook\'s speed on its own indicator');
    assert.ok(Math.abs(dth) < 4, 'no pitching away');
    if (start === 'circuit') assert.ok(Math.abs(dz) < 120); else assert.ok(path > 250 && path < 1000);
  }
});

test('the book: a landing measured as the wheels meet, from the runway it rolls in from; a touch-and-go\'s lift-off is no bounce', () => {
  const sim = make('final'), r = sim.planes[0], F = sim.airstrip, a = F.active;
  run(sim, 140, () => F.landings.some((c) => c.done));
  const c = F.landings.find((q) => q.done), E = F.ends.find((e) => e.end === -a.s);
  assert.ok(c, 'a landing booked');
  say('touch-and-go: on', c.end, f1(c.past), 'm past its threshold,', f1(c.off), 'm left; sink', Math.round(c.sink / 0.00508), 'ft/min at', f1(c.ias), 'KIAS; first on', c.first.join('+'), '; at 200 ft', c.at200 ? f1(c.at200.ias) + ' KIAS, the PAPI ' + f1(c.at200.papi) + ' deg' : '-', '; then', c.how, ', bounces', c.bounces);
  assert.equal(c.end, E.name); assert.ok(c.onRunway && c.past > 0 && Math.abs(c.off) < 6 && c.sink < 2.5 && c.first.every((k) => /^main/.test(k)));
  assert.ok(c.at200 && c.at200.papi > 1 && c.at200.papi < 7 && c.how === 'off again' && c.bounces === 0);
  const s2 = make('final'), r2 = s2.planes[0];
  r2.circuits = 99;
  run(s2, 150, () => s2.airstrip.landings.some((q) => q.done));
  const d = s2.airstrip.landings.find((q) => q.done);
  say('a full stop:', d.how, 'in', Math.round(d.roll), 'm, most off the centre line', f1(Math.abs(d.wander)), 'm, the legs\' hardest', f1(d.peakG), 'g; the book:', JSON.stringify(r2.book.find((b) => b.what === 'landing')));
  assert.ok(d.how === 'stopped' && d.roll > 50 && d.roll < 900 && !d.offPaved);
  assert.ok(r2.book.some((b) => b.what === 'landing' && b.how === 'stopped'));
  void r;
});

test('again: the same seed starts the same lesson (its place, its trim, its wind)', () => {
  const A = make('final', 7), B = make('final', 7), a = A.planes[0], b = B.planes[0];
  say('two starts of seed 7:', f1(a.p.x), f1(a.p.y), f1(a.p.z), 'and', f1(b.p.x), f1(b.p.y), f1(b.p.z), '; trim', f1(a.hands.trim / DEG), f1(b.hands.trim / DEG), '; wind', JSON.stringify(A.wind) === JSON.stringify(B.wind) ? 'the same' : 'different');
  assert.ok(a.p.x === b.p.x && a.p.y === b.p.y && a.p.z === b.p.z && a.hands.trim === b.hands.trim && a.hands.throttle === b.hands.throttle && JSON.stringify(A.wind) === JSON.stringify(B.wind));
});

let fails = 0;
for (const [n, f] of tests) { try { f(); console.log('  ok   ' + n); } catch (e) { fails++; console.log('  FAIL ' + n + '\n       ' + (e && e.message)); } }
console.log(fails ? fails + ' failed' : 'all ' + tests.length + ' pass');
process.exitCode = fails ? 1 : 0;

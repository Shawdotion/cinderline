/* The motorway 7.83 (The open road, piece 1): the world's road built for speed (motorway.ts), laid in a window with its
   cutting, its bridge and its slips, and the battle's decks (decks.ts). Shape and direction, not numbers.
   node tests/test-motorway-783.cjs   (TREE=<dir> for another tree; about 40 s) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, W = CinderWar, MW = W.motorwayModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const base = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 2000,
  armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 6, groundPlace: 'motorway' };
const make = (extra) => { S.settings = { ...base, ...(extra || {}) }; return new S(2); };

test('The world has a motorway laid out for its speed: edge to edge, no bend under the least radius, no grade over 4 per cent', () => {
  for (const seed of [2, 42]) {
    const map = W.mapOf(W.skirmishWorld(seed)), M = W.motorwayOf(map);
    assert(M, 'no motorway in world ' + seed);
    assert(M.line[0][0] < 1 && M.line[M.line.length - 1][0] > map.w - 1, 'it does not run edge to edge');
    let kmax = 0, gmax = 0;
    for (let i = 1; i + 1 < M.line.length; i++) { kmax = Math.max(kmax, Math.abs(M.kappa[i])); gmax = Math.max(gmax, Math.abs(M.z[i] - M.z[i - 1]) / (M.s[i] - M.s[i - 1])); }
    assert(1 / kmax > 0.95 * MW.Rmin(), 'a bend of ' + (1 / kmax).toFixed(0) + ' m (least for its speed ' + MW.Rmin().toFixed(0) + ')');
    assert(gmax <= MW.grade + 1e-3, 'a grade of ' + (100 * gmax).toFixed(2) + '%');
    assert(M.junctions.length >= 2, 'only ' + M.junctions.length + ' junctions');
    assert(M.crossings.every((c) => c.kind === 'over' || c.kind === 'junction' || c.kind === 'cut'), 'a crossing on the level');
  }
});

const s = make(), M = s.motorway, d = s.decks && s.decks[0];
test('Through a window it is the ground: its line on its design, a bridge over its cutting, nothing of the country on its land', () => {
  assert(M && d, 'no motorway or bridge in the window');
  let worst = 0;
  for (const st of M.stretches) st.points.forEach((p, i) => { if (p[0] > 5 && p[1] > 5 && p[0] < s.map.w - 5 && p[1] < s.map.h - 5) worst = Math.max(worst, Math.abs(s.heightAt(p[0], p[1]) - st.zs[i])); });
  assert(worst < 0.05, 'its centre line stands ' + worst.toFixed(3) + ' m off its design');
  assert(Math.abs(s.heightAt(d.ax, d.ay) - d.top0) < 0.3 && Math.abs(s.heightAt(d.bx, d.by) - d.top1) < 0.3, 'the bridge\'s ends do not meet the road');
  /* the headroom over the paving under the deck */
  const paved = M.section.paved, mw = s.roads.find((r) => r.cls === 'motorway');
  let least = Infinity;
  for (let u = 0; u <= d.L; u += 0.5) {
    const x = d.ax + d.ux * u, y = d.ay + d.uy * u, top = d.top0 + (d.top1 - d.top0) * u / d.L;
    const on = mw.points.some((p, k) => { if (!k) return false; const a = mw.points[k - 1], dx = p[0] - a[0], dy = p[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)); return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < paved; });
    if (on) least = Math.min(least, top - d.depth - s.heightAt(x, y));
  }
  assert(least >= MW.headroom - 0.05, 'only ' + least.toFixed(2) + ' m under the bridge');
  const on = s.objects.filter((o) => o && !['barrier', 'deck', 'parapet', 'pier', 'lamp'].includes(o.fixture) && s.onMotorwayLand(o.x, o.y, 0));
  assert(on.length === 0, on.length + ' things of the country stand on its land (' + on.slice(0, 3).map((o) => o.fixture || o.material).join(', ') + ')');
  assert(s.roads.filter((r) => r.slip).length >= 4, 'no slip roads at the junction');
  assert(!(s.power && s.power.nodes.some((q) => q.kind === 'pole' && s.onMotorwayLand(q.x, q.y, 0))), 'a power pole stands on it');
});

test('Two levels: a car on the crossing road drives over the bridge on its deck while one on the motorway passes under it', () => {
  const P = S.prototype, bo = P.vehicleOrders, bd = P.driveVehicle;
  P.vehicleOrders = function (v) { if (v && v.testCar) return; return bo.apply(this, arguments); };
  P.driveVehicle = function (v, dt) { if (v && v.testCar) { v._driven = true; return; } return bd.apply(this, arguments); };
  let DRIVE = null;
  CinderEngine.system({ name: 'car.motorwaytest', reads: ['vehicles.pose'], writes: ['vehicles.controls'], phase: 'end', before: ['chassis'], when: () => !!DRIVE, run(sim, dt) { DRIVE(sim, dt); } });
  try {
    const t = make(), D = t.decks[0], st = t.motorway.stretches[0];
    const along = (q, off) => { const Q = st.points, SS = st.ss; let i = 0; while (i + 2 < SS.length && SS[i + 1] < q) i++; const f = (q - SS[i]) / ((SS[i + 1] - SS[i]) || 1);
      const x = Q[i][0] + (Q[i + 1][0] - Q[i][0]) * f, y = Q[i][1] + (Q[i + 1][1] - Q[i][1]) * f, ux = Q[i + 1][0] - Q[i][0], uy = Q[i + 1][1] - Q[i][1], l = Math.hypot(ux, uy) || 1;
      return { x: x + off * uy / l, y: y - off * ux / l, a: Math.atan2(uy, ux) }; };
    const a0 = along(D.sMw - 150, 8);
    const A = t.makeVehicle(0, 'patrolcar', { x: a0.x, y: a0.y, angle: a0.a }, 'A'); A.path = []; A.testCar = true;
    const B = t.makeVehicle(0, 'patrolcar', { x: D.ax - D.ux * 40, y: D.ay - D.uy * 40, angle: Math.atan2(D.uy, D.ux) }, 'B'); B.path = []; B.testCar = true;
    const RB = []; for (let u = -35; u <= D.L + 40; u += 4) RB.push({ x: D.ax + D.ux * u, y: D.ay + D.uy * u });
    let under = Infinity, onDeck = 0, off = 0;
    for (let i = 0; i < 30 * 22; i++) {
      let k = 0, best = Infinity; st.points.forEach((p, j) => { const e = Math.hypot(p[0] - A.x, p[1] - A.y); if (e < best) { best = e; k = j; } });
      const RA = []; for (let m = 8; m < 120; m += 6) { const p = along(st.ss[k] + m, 8); RA.push({ x: p.x, y: p.y }); }
      DRIVE = (sim, h) => { sim.chassisDrive(A, RA, { top: 25 }, h); sim.chassisDrive(B, RB, { top: 12 }, h); };
      t.step(1 / 30);
      for (const v of [A, B]) {
        const rx = v.x - D.ax, ry = v.y - D.ay, u = rx * D.ux + ry * D.uy, w = -rx * D.uy + ry * D.ux;
        if (!(u > 2 && u < D.L - 2 && Math.abs(w) < D.hw)) continue;
        const top = D.top0 + (D.top1 - D.top0) * u / D.L;
        if (v === A) under = Math.min(under, top - D.depth - v.z); else { onDeck++; off = Math.max(off, Math.abs(v.z - top)); }
      }
    }
    assert(under < Infinity && under > MW.headroom - 0.1, 'the car on the motorway did not pass under the bridge (' + under + ')');
    assert(onDeck > 30 && off < 0.05, 'the car on the crossing road was not on the deck (' + onDeck + ' steps, ' + off.toFixed(3) + ' m off it)');
  } finally { DRIVE = null; P.vehicleOrders = bo; P.driveVehicle = bd; }
});

test('Switched off, there is no motorway: a window is laid as it was', () => {
  MW.on = false;
  try { const t = make({ groundPlace: { x: s.countryWorld.x0 + 1000, y: s.countryWorld.y0 + 1000 } }); assert(!t.motorway && !t.decks && !t.roads.some((r) => r.cls === 'motorway' || r.slip || r.deck != null), 'something of it was laid'); }
  finally { MW.on = true; }
});
console.log(n + ' passed');

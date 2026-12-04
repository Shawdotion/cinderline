/* The way 7.287: shape and direction on the February pass (seed 61941968, the war map at -45, -427). A step on steep
   ground is priced by the way it goes; the long plan, priced by the man's own costs, is cheaper to walk than the plan of
   7.286; a held man marks the ways his feet refuse there, and his way and his section's are asked again; off, as it was.
   node tests/test-way-7287.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
for (const f of ['atlas-time.js', 'atlas-place.js']) require(base + f);
const S = CinderSim.Simulation, AP = S.atlasPlace, T = globalThis.CinderAtlasTime, WM = S.mountainWayModel;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };

ok(WM && WM.on === true && WM.edge === true && WM.plan === true && WM.held === true, 'the switch, on');
ok(['steepStepCost', 'wayPolar', 'wayGroundOf', 'wayNoGo', 'wayHeldWatch'].every(k => typeof S[k] === 'function'), 'the contract');

const rec = AP.record({ x: -45, y: -427, land: 'vir', name: 'the pass' }, T.t(2026, 2, 18, 13, 30, 2), { 0: { army: 'coalition' }, 1: { army: 'federation' } }, 'shaped', {});
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 3, mapSize: 2000, armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, atlas: rec };
const s = new S(61941968); s.setAutoplay(true);
for (let i = 0; i < 60; i++) s.step(1 / 30);   // the sections ask their ways at 1.1 s
const u = S.sectionWalker(s, 'ALPHA');
ok(u && u.alive, 'ALPHA has a man to walk for it');

/* 1. BY THE WAY IT GOES: on a crag cell by ALPHA, up the fall line takes longer a metre than along it, and the step
   prices differ by way; off, every way is the cell's one number */
const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
let cell = null;
for (let r = 4; r < 120 && !cell; r += 2) for (let a = 0; a < 24 && !cell; a++) {
  const x = Math.round(u.x + r * Math.cos(a * Math.PI / 12)), y = Math.round(u.y + r * Math.sin(a * Math.PI / 12));
  const p = S.wayPolar(s, u, x + 0.5, y + 0.5);
  if (p && p.fall.deg > 35 && p.fall.deg < 48) { const c = D.map(([dx, dy]) => S.steepStepCost(s, u, x, y, dx, dy)); if (Math.max(...c) > Math.min(...c) + 1) cell = { x, y, p, c }; }
}
ok(!!cell, 'a steep cell near ALPHA priced differently by way');
if (cell) {
  const { p } = cell, g = Math.hypot(p.fall.gx, p.fall.gy);
  /* the lattice way most up the fall line, and the one most across it */
  const along = D.map(([dx, dy]) => (dx * p.fall.gx + dy * p.fall.gy) / (Math.hypot(dx, dy) * g));
  const up = along.indexOf(Math.max(...along)), across = along.map(Math.abs).indexOf(Math.min(...along.map(Math.abs)));
  ok(p.t[up] > p.t[across], 'up the fall line takes longer a metre than across it (' + p.t[up].toFixed(2) + ' s against ' + p.t[across].toFixed(2) + ')');
  WM.on = false;
  const off = D.map(([dx, dy]) => S.steepStepCost(s, u, cell.x, cell.y, dx, dy));
  WM.on = true;
  ok(off.every(v => v === off[0]), 'off: one price for every way (7.286)');
}

/* 2. THE LONG WAY: ALPHA's plan priced by its man's own costs costs less to walk, by those costs, than the plan priced by
   what is seen alone */
const sec = s.sectionAI.ALPHA, men = s.sectionMembers('ALPHA').filter(m => m.alive);
const c = { x: men.reduce((a, m) => a + m.x, 0) / men.length, y: men.reduce((a, m) => a + m.y, 0) / men.length };
const proxy = () => ({ x: c.x, y: c.y, team: 0, memory: null, as: u });
const walked = (plan) => {
  const g = S.wayGroundOf(s, proxy()), F = plan.f; let cost = 0, prev = null;
  for (const k of plan.cells) { const I = k % F.nx, J = (k - I) / F.nx, q = { x: I * F.C, y: J * F.C };
    if (prev) cost += Math.hypot(q.x - prev.x, q.y - prev.y) + g.step(prev.x, prev.y, q.x, q.y, Math.sign(q.x - prev.x), Math.sign(q.y - prev.y)); prev = q; }
  return cost;
};
ok(sec && sec.routeTo, 'ALPHA has somewhere to go');
if (sec && sec.routeTo) {
  WM.plan = false; const p0 = s.waysPlan(0, proxy(), sec.routeTo, 0, 'sec:ALPHA', false); WM.plan = true;
  const p1 = s.waysPlan(0, proxy(), sec.routeTo, 0, 'sec:ALPHA', false);
  ok(p0 && p1, 'both plans found');
  if (p0 && p1) { const a = walked(p0), b = walked(p1); ok(b < a / 2, 'the priced plan walks for under half the cost (' + Math.round(b) + ' against ' + Math.round(a) + ' m of flat)'); }
}

/* 3. A MAN WHO CANNOT GO ON: held four seconds, he marks the ways his feet refuse where he stands; a step near it going a
   shut way prices as beyond, the open ways as they were; his path is asked again, and his section's */
const m = men.find(v => v !== u) || u;
m.path = [{ x: m.x + 5, y: m.y }];
const F = m._foot || (m._foot = {});
const hold = () => { Object.assign(F, { held: true, t: s.time, hx: 1, hy: 0 }); };
hold(); S.wayHeldWatch(s);
ok(S.wayNoGo(s, m).length === 0, 'not marked at once');
s.time += 4.1; hold(); S.wayHeldWatch(s);
const marks = S.wayNoGo(s, m);
ok(marks.length === 1 && marks[0].id === m.id, 'held four seconds: one mark, his');
ok(marks.length === 1 && (marks[0].shut & 1) !== 0, 'the way he was going (east) is shut');
ok(m.path.length === 0 && sec.routeAt === -99, 'his way and his section\'s asked again');
ok(S.wayNoGo(s, s.units.find(v => v.team === 1 && v.alive)).length === 0, 'the enemy knows nothing of it');
if (marks.length) {
  const k = marks[0], x = Math.floor(k.x), y = Math.floor(k.y);
  const cost = (dx, dy) => s.routeCost(m, { x: x - dx, y: y - dy }, { x, y }, false);
  const east = cost(1, 0);
  WM.held = false; const east0 = cost(1, 0); WM.held = true;
  ok(east - east0 >= 199, 'a step east into the mark prices as beyond (' + (east - east0).toFixed(0) + ' more)');
  const open = [0, 1, 2, 3, 4, 5, 6, 7].find(d => (k.shut & (1 << d)) === 0);
  if (open != null) {
    const [dx, dy] = D[open];
    const o1 = cost(dx, dy); WM.held = false; const o0 = cost(dx, dy); WM.held = true;
    ok(o1 === o0, 'a way left open there is as it was');
  }
}
s.time -= 4.1;

console.log(`test-way-7287: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

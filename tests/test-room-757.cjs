/* Room: a step costs by what happens on the ground, not by how much ground there is. node tests/test-room-757.cjs

   Shape and direction: that on a 2.6 km map no step walks every object; that the grids for "which building is this point
   in" and "which crown is over it" answer as the walks did; that a sight batch reads the hit points of only the
   structures its lines meet; that a look never asks for a line the batch left out as beyond his reach, and a battle
   is the same with the reach on or off; and that the fixtures registry's lists are the objects' own through an
   economy battle that builds. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const order = [...fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of order) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, P = S.prototype, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
const battle = (size, seed, extra) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 6, mapSize: size,
    armour: 'none', transport: 'none', fireSupport: 'mortars', mode: 'skirmish', scenario: 'none', fires: 'off', ...(extra || {}) };
  const s = new S(seed); s.setAutoplay(true); return s;
};
const run = (s, secs) => { for (let i = 0; i < Math.round(secs * 30) && !s.result; i++) s.step(dt); };
const town = battle(2560, 11);
run(town, 1);

test('On a 2.6 km map with a town on it, no step walks every object', () => {
  const objs = town.objects, walks = new Map(), it = Array.prototype[Symbol.iterator];
  const note = (how) => { const k = how + ' ' + (new Error().stack.split('\n')[3] || '').trim().slice(0, 60); walks.set(k, (walks.get(k) || 0) + 1); };
  for (const m of ['filter', 'some', 'find', 'forEach', 'map', 'reduce', 'every', 'findIndex'])
    Object.defineProperty(objs, m, { configurable: true, writable: true, value: function (...a) { note(m); return Array.prototype[m].apply(this, a); } });
  Object.defineProperty(objs, Symbol.iterator, { configurable: true, writable: true, value: function () { note('for-of'); return it.call(this); } });
  run(town, 3);
  for (const m of ['filter', 'some', 'find', 'forEach', 'map', 'reduce', 'every', 'findIndex']) delete objs[m];
  delete objs[Symbol.iterator];
  const all = [...walks.values()].reduce((a, b) => a + b, 0);
  assert.ok(objs.length > 50000, objs.length + ' objects on the map');
  assert.ok(all <= 6, all + ' walks over ' + objs.length + ' objects in 90 steps (7.56: two every step): ' + JSON.stringify([...walks]));
});

test('The grids answer "which building is this point in" and "which crown is over it" as the walks over all of them did', () => {
  let seed = 7; const r = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  const pts = [];
  for (let i = 0; i < 20000; i++) {
    const b = r() < .5 ? town.buildings[(r() * town.buildings.length) | 0] : town.trees[(r() * town.trees.length) | 0];
    const half = b.w ? Math.max(b.w, b.d) / 2 + 1 : (b.crownR || 4) + 1;
    pts.push({ x: b.x + (r() * 2 - 1) * half, y: b.y + (r() * 2 - 1) * half });
  }
  const ask = () => pts.map((p) => [town.buildingAt(p.x, p.y), town.droneCover(p)]);
  const grid = ask();
  S.buildingAtModel.on = false; S.droneCoverModel.on = false;
  const walk = ask();
  S.buildingAtModel.on = true; S.droneCoverModel.on = true;
  let differ = 0, inside = 0, under = 0;
  for (let i = 0; i < pts.length; i++) { if (grid[i][0] !== walk[i][0] || grid[i][1] !== walk[i][1]) differ++; if (walk[i][0]) inside++; if (walk[i][1] === .75) under++; }
  assert.equal(differ, 0, differ + ' of ' + pts.length + ' points answered otherwise');
  assert.ok(inside > 3000 && under > 2000, inside + ' points inside buildings, ' + under + ' under crowns');
});

test('A sight batch reads the hit points of only the structures its lines meet', () => {
  const F = town._sightField;
  assert.ok(F && F.n > 50000, 'the sight field holds ' + (F && F.n) + ' structures');
  let read = 0; for (let k = 0; k < F.n; k++) if (F.as[k] === F.an) read++;
  assert.ok(F.an > 30 && read < F.n / 20, 'batch ' + F.an + ' read ' + read + ' of ' + F.n);
});

const digest = (s) => { const h = crypto.createHash('sha1'); for (const u of s.units) h.update([u.id, u.x, u.y, u.hp, u.alive, u.aimTarget, JSON.stringify(u.spotted || {})].join('|')); return h.digest('hex'); };
test('A look never asks for a line the batch left out as beyond his reach, and the battle is the same with the reach on or off', () => {
  const s = battle(960, 13);
  let left = 0, askedLeft = 0, seen = 0;
  const solve = P.solveSightBatch, sight = P.sight;
  P.solveSightBatch = function (B) { const out = solve.call(this, B); for (let k = 0; k < out.length; k++) if (out[k] === -1 && B.reach[(k / B.nT) | 0] < Infinity && B.lt[(k / B.nT) | 0] !== B.tt[k % B.nT]) left++; return out; };
  P.sight = function (u, v) {
    const L = this._sightLines;
    if (L && L.answers && this._perceiver === u) { const r = L.li.get(u); if (r !== undefined && S.sightRowAnswer(this, L, r * L.nT, v) === -1 && Math.hypot(u.x - v.x, u.y - v.y) > L.reach[r] - 5) askedLeft++; }
    const a = sight.apply(this, arguments); if (a) seen++; return a;
  };
  try { run(s, 120); } finally { P.solveSightBatch = solve; P.sight = sight; }
  assert.ok(left > 10000, left + ' lines left out as beyond reach');
  assert.equal(askedLeft, 0, askedLeft + ' of them asked for by a look');
  const on = digest(s);
  S.sightReachModel.on = false;
  const t = battle(960, 13);
  try { run(t, 120); } finally { S.sightReachModel.on = true; }
  assert.equal(digest(t), on, 'the battle with the reach off');
  assert.ok(seen > 20, seen + ' lines that a look asked for were clear: men saw each other in it');
});

test('The fixtures registry keeps the lists of the objects of a kind as they are, through an economy battle that builds', () => {
  const FX = S.fixtureModel; FX.check = true;
  const before = FX.checked;
  try { const s = battle(360, 4, { mode: 'economy', squads: 4 }); run(s, 120); } finally { FX.check = false; }
  assert.ok(FX.checked - before > 1000, (FX.checked - before) + ' lists checked against a fresh walk');
});

console.log(n + ' passed');

/* In strength 7.94: shape and direction.
   1. A line to a vehicle that passes over its hull (a motorbike looked at 1.7 m up: the look-at model off) is answered
      by the fast path (sim-fastpath.js vehicleLOS), with the original's answer (S.losFastModel.vehicleTargets off is the
      original, the oracle the fast path is held to).
   2. A car and a motorbike are looked at on themselves, the point inside the box (S.hullLook); a lorry where it was.
   3. A side can be raised past the old ceiling of 32 sections: 14 against 60 is a base of about a hundred against an
      invasion of about four hundred. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, P = S.prototype, M = S.losFastModel, seg = CinderSim.segmentBox;
let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('PASS ' + name); };
const battle = (seed, blue, red, map) => {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: map || 480, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
    environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'legion'], foundryYear: 'four', squadsBlue: blue || 4, squadsRed: red || 14, armour: 'none',
    transport: 'none', fireSupport: 'none', sides: { 1: { transport: 'none' } }, evacuation: true };
  return new S(seed);
};

check('A line that passes over the hull it is drawn to is answered fast, and as the original answers it', () => {
  const LM = S.hullLookModel, was = LM.on; LM.on = false;
  const s = battle(2), fast = P.losBlocked, n = { over: 0, fast: 0, seen: 0, differ: 0 };
  M.stats = { veh: 0 };   // counted from nought: the fast path adds one for each line to a hull it answers
  P.losBlocked = function (src, tgt, ign, b) {
    const before = M.stats.veh || 0, r = fast.call(this, src, tgt, ign, b);
    if (b && (this.vehicles || []).includes(b) && !seg(src, tgt, this.worldBox(b))) {
      n.over++; if ((M.stats.veh || 0) > before) n.fast++; if (!r) n.seen++;
      M.vehicleTargets = false; let o; try { o = fast.call(this, src, tgt, ign, b); } finally { M.vehicleTargets = true; }
      if (o !== r) n.differ++;
    }
    return r;
  };
  try { for (let i = 0; i < 90 * 30; i++) s.step(1 / 30); } finally { P.losBlocked = fast; M.stats = null; LM.on = was; }
  console.log('  ' + JSON.stringify(n));
  assert.ok(n.over > 1000, 'lines over a hull asked: ' + n.over);
  assert.strictEqual(n.differ, 0, 'answers that differ from the original');
  assert.strictEqual(n.fast, n.over, 'every one answered by the fast path');
});

check('A car and a motorbike are looked at on themselves, a lorry where it was', () => {
  const s = battle(2), C = s.camps[0], k = { low: 0, tall: 0 };
  for (const v of s.vehicles.filter((v) => v.team === C.team)) {
    const z = S.hullLook(v);
    if (v.h * S.hullLookModel.part < 1.7) { k.low++; assert.ok(z < v.h && z > 0.5 * v.h, v.id + ' looked at ' + z + ' of ' + v.h); }
    else { k.tall++; assert.strictEqual(z, 1.7, v.id); }
  }
  console.log('  ' + JSON.stringify(k));
  assert.ok(k.low >= 3 && k.tall >= 1, JSON.stringify(k));
});

check('A side is raised past the old ceiling: 14 sections against 60', () => {
  const s = battle(2, 14, 60, 1000), men = (t) => s.units.filter((u) => u.team === t && u.alive && !u.editorRemoved);
  const red = men(1), sections = new Set(red.map((u) => u.squad)).size;
  console.log('  ' + JSON.stringify({ base: men(0).length, invasion: red.length, sections }));
  assert.strictEqual(sections, 60);
  assert.ok(red.length > 350 && men(0).length > 80, 'the invasion ' + red.length + ', the base ' + men(0).length);
});

console.log(passed + ' passed');

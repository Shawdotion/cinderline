/* Heard underfoot 7.188: the men's ears hear a footfall by the battle's own level of it (footing.js), not by pace alone.
   Shape and direction, not numbers.
   - a walker's footfall against a walk on a road: gravel over the road over short grass; a run louder
   - a sentry who listens (his ears alone, no one firing) places a man walking up behind him at night further off on a
     road than on short grass
   node tests/test-heard-7188.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype, FE = S.footfallModel.ears;
const tests = []; const test = (n, f) => tests.push([n, f]);
const base = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 2, mapSize: 480,
  armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0 };
const battle = (o, seed) => { S.settings = Object.assign({}, base, o); const s = new S(seed); s.setAutoplay(true); return s; };
function lineOf(s, want, len) {
  for (let y = 30; y < s.map.h - 30; y += 4) for (let x = 30; x < s.map.w - 30 - len; x += 4) {
    let ok = true; for (let t = 0; t <= len + 2 && ok; t++) { const f = s.footingAt(x + t, y, 1.02); if (!want(f) || (s.blocked && s.blocked(x + t, y, 0.5))) ok = false; }
    if (ok) return { x, y };
  }
  return null;
}

test('A walker\'s footfall against a walk on a road', () => {
  const s = battle({ biome: 'summer' }, 1), v = s.units.find(u => u.alive && u.team === 0);
  const at = (want, speed) => { const p = lineOf(s, want, 2); v.x = p.x; v.y = p.y; v._vx = speed; v._vy = 0; v._strideHz = speed > 2.2 ? 2.55 + 0.08 * speed : 1 + 0.55 * speed; s.time += 1; return s.footfallLoud(v); };
  const road = at(f => f.ground === 'hard' && f.surface === 'asphalt' && !f.indoor, 1.4), run = at(f => f.ground === 'hard' && f.surface === 'asphalt' && !f.indoor, 3.5);
  const meadow = at(f => f.ground === 'meadow' && !f.indoor, 1.4);
  const k = L => Math.pow(10, (L - 66) / 20);
  console.log('  walking on the road ' + road.toFixed(2) + ', running ' + run.toFixed(2) + ', through dry meadow ' + meadow.toFixed(2) + '; gravel ' + k(S.footfallLevel({ ground: 'gravel' }, { speed: 1.4 })).toFixed(2) + ', short grass ' + k(S.footfallLevel({ ground: 'grass', grass: 0.05, wet: 0.3 }, { speed: 1.4 })).toFixed(2));
  assert(Math.abs(road - 1) < 0.15, 'a walk on a road is not the 22 m it always was: ' + road);
  assert(run > road * 2, 'a run on the road is not heard much further');
  assert(k(S.footfallLevel({ ground: 'gravel' }, { speed: 1.4 })) > 1.4 && k(S.footfallLevel({ ground: 'grass', grass: 0.05, wet: 0.3 }, { speed: 1.4 })) < 0.4, 'gravel and grass are not heard by their own levels');
  assert(/footfallLoud/.test(fs.readFileSync(path.join(TREE, 'senses.js'), 'utf8')) && FE.on === true, 'the ears do not ask the footfall');
});

/* the drill: one sentry, his ears alone, a man walking up behind him on one ground at night */
function drill(set, want, seed) {
  const s = battle(set, seed), L = lineOf(s, want, 40);
  const walker = s.units.find(u => u.alive && u.team === 0 && !u.vehicle && !u.mounted), sentry = s.units.find(u => u.alive && u.team === 1 && !u.vehicle && !u.mounted);
  for (const u of s.units) if (u !== walker && u !== sentry) { u.alive = false; u.editorRemoved = true; }
  for (const v of s.vehicles || []) v.editorRemoved = true;
  s.companyPlan = function () {}; s.resolveObjectives = function () {}; s.beginAftermath = function () {};
  const sx = L.x + 40, sy = L.y, goal = { x: sx - 1, y: sy }, st = s.step;
  walker.x = L.x; walker.y = L.y; walker.facing = 0; sentry.x = sx; sentry.y = sy; sentry.facing = 0;
  s.step = function (h) { walker.path = [goal]; walker.pace = 'walk'; walker.slotPace = 'walk'; walker.posture = 'stand'; sentry.path = []; sentry.posture = 'stand'; sentry.facing = 0; return st.call(this, h); };
  const tu = P.thinkUnit, sh = P.shoot; let inst = false;
  P.shoot = function () {};
  P.thinkUnit = function (u) { if (u !== sentry) return tu.call(this, u); if (!inst) { tu.call(this, u); inst = true; } u.seen = []; if (u.memory && u.memory.source !== 'sound') u.memory = null; return this.hearMovement(u); };
  try {
    for (let i = 0; i < 30 * 60; i++) {
      s.step(1 / 30);
      const m = sentry.memory;
      if (m && m.source === 'sound' && m.heard === 'movement') return Math.hypot(walker.x - sx, walker.y - sy);
      if (Math.hypot(walker.x - goal.x, walker.y - goal.y) < 0.3) return 0;
    }
    return 0;
  } finally { P.thinkUnit = tu; P.shoot = sh; }
}
test('A listening sentry hears a man on a road further off than one on short grass', () => {
  const road = [1, 3].map(seed => drill({ biome: 'summer' }, f => f.ground === 'hard' && f.surface === 'asphalt' && !f.indoor, seed));
  const grass = [1, 3].map(seed => drill({ biome: 'thaw' }, f => (f.ground === 'grass' || f.ground === 'meadow') && f.dry < 0.2 && !f.indoor, seed));
  console.log('  first heard at ' + road.map(d => d.toFixed(1)).join(' and ') + ' m on the road, ' + grass.map(d => d.toFixed(1)).join(' and ') + ' m on short grass');
  assert(Math.min(...road) > Math.max(...grass), 'the road is not heard further than the grass');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n     ' + (e && e.message)); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;

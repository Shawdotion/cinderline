/* Nobody at the wheel 7.390: a vehicle that cannot move, with nobody able aboard, makes no plan. ai-vehicles.js
   planVehicle returns at a look when the vehicle cannot move (vehicleMobility 0: nobody able at its wheel, a track
   off, its engine dead) and nobody able is in it, where it searched a route the orders then cleared (armor.js). Shape
   and direction, on a skirmish with the base's parked vehicles (2 sections against 2, 480 m, seed 2: eight vehicles,
   nobody aboard).
   - none of the parked vehicles searches a route at its looks, where each searched at every look before
     (S.stillVehicleModel.on = false)
   - the same battle: every man and every vehicle where it was, as it was, and each parked vehicle saying why it stands
   - one that cannot move with a man able aboard still plans (its task is where its crew watches), but searches no
     way home: the orders clear it in the same call
   - a vehicle that can move still plans at its look (its job chosen, its route searched)
   node tests/test-nobodyatwheel-7390.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(TREE, f));
}
const S = CinderSim.Simulation, P = S.prototype, STILL = S.stillVehicleModel;
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
const say = (...a) => console.log('   ', ...a);

/* every route searched for a vehicle, by the vehicle's id */
const searches = new Map();
const basePath = P.pathTo;
let inSearch = 0;
P.pathTo = function (u, target, vehicle) {
  if (vehicle && !inSearch && u && u.id != null) searches.set(u.id, (searches.get(u.id) || 0) + 1);
  inSearch++;
  try { return basePath.apply(this, arguments); } finally { inSearch--; }
};
const battle = (on, steps, before) => {
  STILL.on = on; searches.clear();
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
    environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'legion'], foundryYear: 'four', squadsBlue: 2, squadsRed: 2, armour: 'none',
    transport: 'none', fireSupport: 'none', sides: { 1: { transport: 'none' } }, evacuation: true };
  const sim = new S(2);
  sim.setAutoplay(true);
  if (before) before(sim);
  for (let i = 0; i < steps; i++) sim.step(1 / 30);
  STILL.on = true;
  return { sim, searches: new Map(searches) };
};
const still = (sim) => sim.vehicles.filter((v) => v.parked && sim.vehicleMobility(v) <= 0);
const where = (sim) => sim.units.filter(Boolean).map((u) => [u.id, u.x.toFixed(4), u.y.toFixed(4), u.hp, u.alive, u.posture].join(',')).join(';') + '|' +
  sim.vehicles.map((v) => [v.id, v.x.toFixed(4), v.y.toFixed(4), v.hp, v.intent].join(',')).join(';');

/* six seconds and a step: the crews' looks at 0, 3 and 6 s */
const OLD = battle(false, 184), NEW = battle(true, 184);

check('nobody at the wheel: no parked vehicle searches a route at its looks, where each searched at every look before', () => {
  const was = still(OLD.sim), now = still(NEW.sim);
  assert.ok(was.length >= 4 && now.length === was.length, 'the parked vehicles: ' + was.length + ' then, ' + now.length + ' now');
  const n0 = was.reduce((s, v) => s + (OLD.searches.get(v.id) || 0), 0), n1 = now.reduce((s, v) => s + (NEW.searches.get(v.id) || 0), 0);
  say(was.length, 'parked vehicles, nobody aboard; routes searched for them in 6 s:', n0, 'before,', n1, 'now');
  assert.equal(n1, 0, 'a parked vehicle searched a route');
  assert.ok(n0 >= 2 * was.length, 'before, each searched at its looks: ' + n0);
});

check('the same battle: every man and every vehicle where it was, and each parked vehicle saying why it stands', () => {
  assert.equal(where(NEW.sim), where(OLD.sim));
  for (const v of still(NEW.sim)) assert.match(String(v.intent), /^Immobilised/, v.id + ': ' + v.intent);
  say(NEW.sim.units.length, 'men and', NEW.sim.vehicles.length, 'vehicles as they were at 6 s; the parked say:', still(NEW.sim)[0].intent);
});

check('one that cannot move with a man able aboard still plans (its task is where its crew watches), but searches no way home', () => {
  let id = null;
  const R = battle(true, 100, (sim) => {
    const v = still(sim)[0]; id = v.id;
    const able = sim.crewAble, mob = sim.vehicleMobility, gun = sim.vehicleFirepower;
    sim.crewAble = function (c) { return v.crew.includes(c) ? true : able.call(this, c); };
    sim.vehicleMobility = function (x) { return x === v ? 0 : mob.call(this, x); };
    sim.vehicleFirepower = function (x) { return x === v ? 0 : gun.call(this, x); };   // nothing to fight with: sent home
  });
  const v = R.sim.vehicles.find((x) => x.id === id);
  say(id, 'a man able aboard, still: job', v.job, '; looks', v.task && v.task.look ? 'home' : '-', '; routes searched', R.searches.get(id) || 0);
  assert.equal(v.job, 'WITHDRAW', 'its plan was not kept up');
  assert.equal(R.searches.get(id) || 0, 0, 'it searched a way home it cannot drive');
});

check('a vehicle that can move still plans at its look: its job chosen, its route searched', () => {
  let id = null;
  const R = battle(true, 100, (sim) => {
    const v = still(sim)[0]; id = v.id;
    const mob = sim.vehicleMobility;
    sim.vehicleMobility = function (x) { return x === v ? 1 : mob.call(this, x); };
  });
  const v = R.sim.vehicles.find((x) => x.id === id);
  say(id, 'given a way to move: job', v.job, '; routes searched', R.searches.get(id) || 0);
  assert.ok(v.job, 'no job chosen');
  assert.ok((R.searches.get(id) || 0) > 0, 'no route searched');
});

P.pathTo = basePath;
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

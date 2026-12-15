/* The mayfly 7.348: a hover vehicle on pulsed rocket thrusters, the Laboratory's caged test at the base, and a dozen
   flown by their own instruments in by one window of a house and out by another. Shape and direction, not numbers.
   - it lifts on its own thrusters, holds three metres level, burns what its push over its exhaust speed says, and lands
   - a hundred of mixed sizes and two designs fly at once
   - with their instruments twelve go through the house and break the glass by ramming it; blind, on the plan alone,
     a small one touches the pane and cannot break it
   - a small jet's dust: its friction no more than a striking jet makes, and the same dust wherever the cells fall
   - a flame lights what is within its own reach, not what a shell's burst would
   - a thing is numbered by its battle, the worker takes the Laboratory's orders, a place goes to the page without its
     walkers' nav grids
   - the Laboratory at the base: called, counted, flown inside its cage, down on the pad, the run in its record
   node tests/test-mayfly-7348.cjs */
'use strict';
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
const GAME = process.env.TREE ? path.resolve(process.env.TREE) : path.join(__dirname, '..', 'game');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
}
const S = CinderSim.Simulation, DW = globalThis.CinderDownwash, C = globalThis.CinderCampaign;
const MF = S.mayflyModel, TR = S.thrusterModel, LAB = S.laboratoryModel;
assert(MF && TR && LAB && typeof S.mayflyBody === 'function', 'the hover vehicle, its thrusters or the Laboratory did not load');
const G0 = 9.80665, dt = 1 / 30;
const SAND = { mode: 'sandbox', mapSize: 160, environment: 'barren', weather: 'CLEAR', timeOfDay: 'day' };
const sandbox = (seed) => { S.settings = JSON.parse(JSON.stringify(SAND)); const s = new S(seed); s.setAutoplay(true); return s; };
const run = (s, secs, until) => { const n = Math.round(secs / dt); for (let i = 0; i < n; i++) { s.step(dt); if (until && until()) return true; } return false; };
const tiltOf = (t) => Math.acos(Math.min(1, t.R[8])) * 57.2958;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

test('it lifts on its own thrusters, holds three metres level, burns what the rocket equation says, and lands', () => {
  const s = sandbox(5);
  const d = s.mayflyAdd(0, { x: 60, y: 60, yaw: 0 }, { design: 'ring', scale: 1 });
  assert(d && d.kind === 'mayfly', 'no vehicle made');
  const t = S.mayflyBody(d), J = t.jets, D = J.D;
  assert(t && J && s.things.includes(t) && s.drones.list.includes(d), 'it is not a thing of the battle with a drone\'s record');
  assert.equal(d.thrust, 0); assert(!J.armed, 'lit before it was told to fly');
  assert(s.mayflyOrder(d.id, 'lift', { h: 3 }), 'the order to lift was refused');
  run(s, 6);
  const p0 = J.prop, m = t.m;
  run(s, 4);
  const burn = (p0 - J.prop) / 4, says = m * 9.81 / (D.isp[D.main] * G0);
  assert(d.agl > 2.6 && d.agl < 3.4, 'holding ' + d.agl.toFixed(2) + ' m, not three');
  assert(tiltOf(t) < 5, 'tilted ' + tiltOf(t).toFixed(1) + ' degrees in the hover');
  assert(burn > 0.8 * says && burn < 1.25 * says, 'burning ' + burn.toFixed(3) + ' kg/s where its weight over its exhaust speed says ' + says.toFixed(3));
  assert(d.pM > 2.0e6 && d.pM < 2.6e6, 'its manifold at ' + (d.pM / 1e6).toFixed(2) + ' MPa, not its regulator\'s 2.4');
  assert(d.prop < 1 && d.prop > 0.7, 'tanks at ' + d.prop);
  assert(s.mayflyOrder(d.id, 'land'));
  run(s, 12, () => d.state === 'STAND');
  run(s, 1);   // its chambers empty in a few milliseconds after its valves shut
  assert(d.state === 'STAND' && d.thrust === 0 && !d.dead && tiltOf(t) < 8, 'not down on its feet: ' + d.state + (d.dead ? ', broken (' + d.note + ')' : ''));
});

test('a hundred of mixed sizes and two designs fly at once', () => {
  const s = sandbox(11), L = [];
  for (let i = 0; i < 100; i++) {
    const x = 30 + (i % 10) * 9, y = 30 + Math.floor(i / 10) * 9, sc = 0.4 + 0.8 * ((i * 37) % 10) / 10;
    const d = s.mayflyAdd(0, { x, y }, { design: i % 3 === 2 ? 'poster' : 'ring', scale: sc });
    s.mayflyTask(d, { kind: 'hold', x, y, z: s.heightAt(x, y) + 3 + (i % 5) * 0.5, heading: 0 });
    L.push(d);
  }
  run(s, 6);
  const up = L.filter((d) => { const t = S.mayflyBody(d); return !d.dead && t.pz - s.heightAt(t.px, t.py) > 2 && tiltOf(t) < 10; }).length;
  assert.equal(up, 100, up + ' of 100 flying level after six seconds');
  const masses = L.map((d) => S.mayflyBody(d).m);
  assert(Math.max(...masses) / Math.min(...masses) > 8, 'the hundred are not of very different sizes');
});

const bed = (seed, arg) => { const s = sandbox(seed); assert(s.mayflyRunOrder('bed', Object.assign({ x: 80, y: 80, turn: 0, count: 12, planErr: 0.25 }, arg)), 'no window run laid out'); return s; };
const panes = (s) => s.objects.filter((o) => o.pane && o.building === s.mayflyRun.building);
let house = null;
test('with their instruments twelve go in by one window and out by another, ramming the glass', () => {
  const s = house = bed(5, {}), R = s.mayflyRun;
  assert(R.gates.length === 3 && R.gates[0].kind === 'window' && R.gates[2].kind === 'window', 'the way is not a window, a door and a window');
  run(s, 150, () => R.state !== 'run');
  assert.equal(R.out, 12, R.out + ' of 12 out of the far window (' + R.down + ' down, ' + R.lost + ' lost)');
  assert(R.knocks <= 3, R.knocks + ' touches on the way');
  assert(R.rams >= 2 && panes(s).filter((o) => o.hp <= 0).length === 2, 'the two panes on the way were not broken by a ram');
  assert(MF.sense.stats.fixes > 100 && MF.sense.stats.rays > 10000, 'its instruments were hardly asked');
});

test('blind, on the plan alone, a small one touches the pane and cannot break it', () => {
  const s = bed(5, { blind: true }), R = s.mayflyRun;
  run(s, 60, () => R.state !== 'run');
  assert.equal(R.out, 0, R.out + ' out of the far window with glass in the first');
  assert(R.knocks > 5, 'it never reached the glass (' + R.knocks + ' touches)');
  assert(panes(s).every((o) => o.hp > 0), 'a nine-kilogram vehicle at walking pace broke six millimetres of glass');
  assert(globalThis.CinderThings.model.pane.blow > 1, 'no rule for a blow on a pane');
});

test('a small jet\'s dust: no more friction than a striking jet makes, the same dust wherever the cells fall', () => {
  const s = sandbox(5);
  for (let i = 0; i < 3; i++) s.step(dt);
  const w = DW.jetWash('t', 40, 40, 1.68, 0.214, 90.85, 23, 1.2);
  assert(w && w.R < DW.DUST.narrow, 'the jet is not a narrow one');
  const most = DW.strikeOf(w);
  assert(Math.abs(most - Math.sqrt(0.2037 * 90.85 / (1.2 * 1.68 * 1.68))) < 0.02, 'the strike\'s friction is ' + most.toFixed(2) + ' m/s');
  assert(DW.frictionAt(w, 0.3) > 2 * most, 'the wall jet\'s law does not overshoot close in, so the bound does nothing');
  const lifted = (x, y) => { const ww = Object.assign({}, w, { x, y, lee: null }); s.rotorWash = { list: [ww], x0: x - ww.reach, y0: y - ww.reach, x1: x + ww.reach, y1: y + ww.reach, t: s.time }; const b = DW.WASH.stats.lifted; DW.lift(s, 0.1); return DW.WASH.stats.lifted - b; };
  const spread = () => { const v = []; for (let k = 0; k < 24; k++) v.push(lifted(40 + (k * 0.6180339) % 4, 40 + (k * 0.7548777) % 4)); return Math.max(...v) / Math.max(1e-9, Math.min(...v)); };
  const now = spread();
  const keep = DW.DUST.narrow; DW.DUST.narrow = 0;
  const was = spread();
  DW.DUST.narrow = keep;
  assert(now < 1.5, 'the dust lifted swings ' + now.toFixed(2) + ' times with where its foot falls');
  assert(was > 3 * now, 'on 4 m squares it swung ' + was.toFixed(1) + ' times, on 1 m cells ' + now.toFixed(2));
});

test('a flame lights what is within its own reach, not what a shell\'s burst would', () => {
  const s = house;
  /* a point with something that burns within a shell's 3.2 m and nothing within half a metre: outside the house's wall */
  let found = null;
  for (const o of s.objects) {
    if (!(o.hp > 0) || o.pane || o.burning) continue;
    for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = o.x + ex * (o.w / 2 + 2), y = o.y + ey * (o.d / 2 + 2);
      const far = s.fireFuelAt(x, y);
      if (far && !s.fireFuelAt(x, y, 0.5)) { found = { x, y, far }; break; }
    }
    if (found) break;
  }
  assert(found, 'nowhere by the house with fuel inside 3.2 m and none inside half a metre, so this proves nothing');
  assert.equal(s.fireFuelAt(found.x, found.y, 3.2), found.far, 'a reach of 3.2 m is not what it always was');
  assert(!s.fireFuelAt(found.x, found.y, 0.5) && !s.fireFuelAt(found.x, found.y, 1.2), 'a flame a hand wide reaches what a shell\'s burst does');
});

test('a thing is numbered by its battle; the worker takes the Laboratory\'s orders; a place goes without its nav grids', () => {
  const a = sandbox(3), da = a.mayflyAdd(0, { x: 50, y: 50 }, {});
  const b = sandbox(3), db = b.mayflyAdd(0, { x: 50, y: 50 }, {});
  assert.equal(S.mayflyBody(da).id, 'th1'); assert.equal(S.mayflyBody(db).id, 'th1');
  const worker = fs.readFileSync(path.join(GAME, 'battle-worker.js'), 'utf8');
  for (const op of ['mayflyOrder', 'labOrder', 'mayflyRunOrder']) {
    assert(new RegExp('CALLS = new Set\\(\\[[^\\]]*\'' + op + '\'').test(worker), 'the worker refuses ' + op);
    assert(S.ghostModel.orders.includes(op), 'the ghost does not send ' + op + ' on');
  }
  const pol = S.ghostModel.members.place;
  assert(pol && pol.how === 'fields' && pol.skip.includes('navs'), 'a place is walked whole, nav grids and all, at every step');
});

test('the Laboratory at the base: called, counted, flown inside its cage, down on the pad', () => {
  const c = C.newCampaign({ seed: 5 });
  S.settings = C.placeSettings(c, 'base', { hour: 10 });
  const s = new S((S.settings.place.seed ^ 0x51a7e) >>> 0);
  s.setAutoplay(true);
  const LB = s.place.lab, d = globalThis.CinderLaboratory.vehicleOf(s);
  assert(LB && d, 'the base has no Laboratory, or no vehicle in it');
  const hall = s.buildings.find((q) => q.place === 'lab');
  assert(hall && s.objects.some((o) => o.placeProp === 'labcage'), 'no hall, or no cage in it');
  assert(s.place.people.filter((p) => p.kind === 'labstaff').length >= 3, 'no staff');
  const h = s.stepSeconds || dt, t = S.mayflyBody(d);
  const until = (secs, f) => { for (let i = 0; i < secs / h; i++) { s.step(h); if (f()) return true; } return false; };
  until(1, () => false);
  assert.equal(LB.state, 'ready');
  assert(s.labOrder('start', { profile: 'hover' }), 'the test was not called');
  assert(until(20, () => LB.state === 'run'), 'never lit: ' + LB.state + ' (' + LB.note + ')');
  let wide = 0, top = 0;
  assert(until(40, () => { wide = Math.max(wide, Math.hypot(t.px - LB.pad.x, t.py - LB.pad.y)); top = Math.max(top, d.agl); return LB.state !== 'run'; }), 'the run never ended');
  assert.equal(LB.state, 'safe', 'ended ' + LB.state + ': ' + LB.note);
  const R = LB.last;
  assert(R && R.ok, 'the run was not a good one: ' + (R && R.why));
  assert(top > 2.6 && top < 3.6, 'it went to ' + top.toFixed(2) + ' m');
  assert(wide < 1.5, 'it wandered ' + wide.toFixed(2) + ' m from the pad inside a cage of 3 m');
  assert(R.burnt > 3 && R.burnt < 9 && R.secs > 12 && R.secs < 24, 'burnt ' + R.burnt.toFixed(1) + ' kg in ' + R.secs.toFixed(1) + ' s');
  assert(DW.dustOf(s, LB.pad.x, LB.pad.y) < 0.1, 'the hall\'s floor gives dust as open ground does');
});

console.log(n + ' passed');

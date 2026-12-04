/* The mortar line 7.93: a side's tubes standing on the ground, worked by its own men (src/tubes.ts), dug in at a camp
   (src/camp.ts): crews, bombs up from the ammunition point, the final protective fire, thermite in the fall. Shape and
   direction, not numbers.   node tests/test-mortar-793.cjs   (TREE=<dir> for another tree; about 2 min) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TB = S.tubesModel, CM = S.campModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const make = (tod, seed, fire, foe) => {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 480, timeOfDay: tod, weather: 'CLEAR', lighting: 'natural',
    environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', foe || 'machines'], foundryYear: 'four', squadsBlue: 4, squadsRed: 10, armour: 'none',
    transport: 'none', fireSupport: fire || 'none', sides: { 1: { transport: 'none' } }, evacuation: true };
  return new S(seed || 2);
};
const run = (s, secs, until) => { for (let i = 0; i < secs * 30 && !(until && until()); i++) s.step(1 / 30); };
/* a crewman awake and kneeling at his place behind his tube */
const man = (s, C, T, j) => {
  const u = s.unitById(T.crew[j]);
  Object.assign(u.lifeState, { sleep: false, duty: 'mortar' });
  u.resting = false; u.manual = true; u.posture = 'crouch'; u.path = [];
  u.x = T.x - C.fx * 0.95; u.y = T.y + (j % 2 ? 0.45 : -0.45);
  if (CinderSim.menMoved) CinderSim.menMoved();
  return u;
};

test('THE BASE digs its mortar line: tubes in pits behind the CP, the side\'s battery standing there, the rest of its bombs at the ammunition point, its fire registered beyond the wall', () => {
  const s = make('night', 2), C = s.camps[0], B = s.standingBattery(0, 'mortar'), sp = s.support[0];
  assert(B && B.standing && B.tubes.length === 2, 'no mortar line of two tubes');
  for (const T of B.tubes) {
    assert(s.inCamp(T.x, T.y, C), 'a tube outside the wall');
    assert(T.crew.length === CM.mortars.crew, 'a tube with ' + T.crew.length + ' men posted to it');
    assert(s.objects[T.o].placeProp === 'mortar' && s.objects[T.store].campPart === 'bombs', 'a tube without its object or its bombs');
  }
  assert(s.inCamp(sp.battery.x, sp.battery.y, C), 'the side\'s battery is not in the camp');
  assert(sp.available.mortar > 0, 'the side\'s mortars have nothing on its books (life zeroed them: 7.92)');
  assert(B.dumps.length === CM.mortars.point.boxes && B.dumps.every((id) => Math.hypot(s.objects[id].x - C.ammo.x, s.objects[id].y - C.ammo.y) < CM.ammo.ring), 'the stock is not at the ammunition point');
  /* (the ammunition point clear of the back corner's sangar: 7.92 laid one inside the other) */
  const half = CM.ammo.ring / 2;
  for (const id of C.pieces) { const o = s.objects[id]; if (o && o.campPart === 'sangar') assert(!(Math.abs(o.x - C.ammo.x) < half + o.w / 2 - 0.05 && Math.abs(o.y - C.ammo.y) < half + o.d / 2 - 0.05), 'a sangar stands in the ammunition point'); }
  const fpf = s.registered[0].find((t) => t.fpf);
  assert(fpf && (fpf.x - C.c.x) * C.fx > C.D / 2 && Math.hypot(fpf.x - B.cx, fpf.y - B.cy) >= S.supportAssets.mortar.minRange, 'no final protective fire beyond the front wall');
  const three = make('dusk', 2, 'mortars', 'legion'), B3 = three.standingBattery(0, 'mortar');
  assert(B3 && B3.tubes.length === 3, 'a side with the mortar section did not bring its three tubes in');
});

test('a round leaves a tube only with its crew at it, from that tube, its bomb gone; one man alone drops one every 12 s, two every 4; the sheaf is as wide as the tubes stand', () => {
  const s = make('night', 2), C = s.camps[0], B = s.standingBattery(0, 'mortar'), [T0, T1] = B.tubes;
  const fpf = s.registered[0].find((t) => t.fpf), aim = { x: fpf.x, y: fpf.y };
  const obs = s.units.find((u) => u.team === 0 && u.alive && u.radio);
  assert(/Nobody is on/.test(s.callForFire(0, 'mortar', aim, obs, { force: true }) || ''), 'a call was taken with nobody on the tubes');
  man(s, C, T0, 0);
  assert.equal(s.callForFire(0, 'mortar', aim, obs, { force: true }), null);
  const f0 = TB.stats.fired;
  run(s, 60, () => TB.stats.fired > f0);
  assert(TB.stats.fired === f0 + 1 && T0.he === CM.mortars.ready.he - 1 && T1.he === CM.mortars.ready.he, 'the round did not go from the manned tube');
  const shell = s.incoming[s.incoming.length - 1];
  assert(shell.flown && shell.flown.tube === T0.i, 'the round was not flown from its tube');
  assert(Math.abs(T0.readyAt - s.time - TB.rate[1]) < 0.1, 'one man: next in ' + (T0.readyAt - s.time).toFixed(1) + ' s');
  man(s, C, T0, 1); man(s, C, T1, 0); man(s, C, T1, 1);
  const shots = [];
  run(s, 90, () => { const sh = s.incoming[s.incoming.length - 1]; if (sh && sh.flown && !shots.includes(sh)) shots.push(sh); return shots.filter((q) => q.flown.tube === 0).length >= 2 && shots.some((q) => q.flown.tube === 1); });
  const a = shots.filter((q) => q.flown.tube === 0).pop(), b = shots.find((q) => q.flown.tube === 1);
  assert(a && b, 'the second tube did not fire once manned');
  const gap = Math.hypot(a.flown.aim.x - b.flown.aim.x, a.flown.aim.y - b.flown.aim.y), stand = Math.hypot(T0.x - T1.x, T0.y - T1.y);
  assert(Math.abs(gap - stand) < 1.0, 'the tubes were laid ' + gap.toFixed(2) + ' m apart; they stand ' + stand.toFixed(2) + ' m apart');
  assert(T0.readyAt > s.time - 1 && T0.readyAt - s.time <= TB.rate[2] + 0.1, 'two men: next in ' + (T0.readyAt - s.time).toFixed(1) + ' s');
});

test('bombs taken by a blast go up where they stand: a pit\'s ready-use box, or a box of the stock', () => {
  const s = make('night', 2), B = s.standingBattery(0, 'mortar'), T = B.tubes[1], st0 = TB.stats.stores;
  s.objects[T.store].hp = 0;
  const d = s.objects[B.dumps[0]]; d.hp = 0;
  run(s, 1);
  assert(TB.stats.stores >= st0 + 2 && T.he === 0 && T.illum === 0 && d.he === 0, 'the bombs did not go up');
});

test('a bomb on the ammunition point: the crates it takes cook off in bursts, their rounds going up a few hundred at a time, and the boxes of bombs beside them go up', () => {
  const s = make('night', 2), C = s.camps[0], st0 = TB.stats.stores;
  const crates = C.pieces.map((id) => s.objects[id]).filter((o) => o && o.fixture === 'ammo'), before = crates.reduce((k, o) => k + o.rounds, 0);
  let bursts = 0;
  const bl = s.blast.bind(s); s.blast = (p) => { if (p.cookOff && !(p.blastScale > 0.6)) bursts++; return bl(p); };
  s.blast({ x: C.ammo.x, y: C.ammo.y, z: (s.heightAt(C.ammo.x, C.ammo.y) || 0) + 0.4, blastScale: 1, owner: null, team: 1, supportKind: 'artillery' });
  const taken = crates.filter((o) => !(o.hp > 0));
  assert(taken.length > 0, 'the bomb took no crate');
  run(s, 30);
  const left = crates.reduce((k, o) => k + o.rounds, 0);
  assert(bursts >= 3 && left < before, bursts + ' bursts; ' + (before - left) + ' rounds gone up');
  assert(taken.every((o) => o.rounds < CM.ammo.rounds), 'a crate taken has not begun to cook off in 30 s');
  assert(TB.stats.stores > st0, 'the boxes of bombs beside them did not go up');
});

test('bombs up: a tube running low sends its second man to the ammunition point, and what he brings is what the stock lost', () => {
  const s = make('night', 2), C = s.camps[0], B = s.standingBattery(0, 'mortar'), T = B.tubes[0];
  s.lifeAlarm('a test', { x: C.c.x, y: C.c.y }, 'the duty officer');
  man(s, C, T, 0); man(s, C, T, 1);
  T.he = 2;
  const stock = () => B.dumps.reduce((k, id) => k + (s.objects[id].he || 0) + (s.objects[id].illum || 0), 0), before = stock();
  run(s, 150, () => (C.tally.bombsUp || 0) > 0);
  assert((C.tally.bombsUp || 0) > 0, 'nobody brought bombs up in 150 s');
  assert.equal(before - stock(), C.tally.bombsUp, 'the stock lost ' + (before - stock()) + ', ' + C.tally.bombsUp + ' came up');
});

test('given up, the crews stay on the tubes, the final protective fire is called, and each tube they are at gets a thermite grenade when the rearguard goes', () => {
  const s = make('night', 2), C = s.camps[0], B = s.standingBattery(0, 'mortar');
  s.lifeAlarm('a test', { x: C.c.x, y: C.c.y }, 'the duty officer');
  run(s, 20);
  for (const T of B.tubes) { man(s, C, T, 0); man(s, C, T, 1); }
  const most = CM.fall.rear.most;
  CM.fall.rear.most = 15;
  try {
    s.callEvacuation('a test');
    const F = C.fall;
    assert(F, 'no fall');
    for (const T of B.tubes) for (const id of T.crew) assert.equal(s.unitById(id).rearguard && s.unitById(id).rearguard.why, 'the mortars');
    assert(F.fpf === null || /mortar|Nobody|bombs/i.test(F.fpf), 'the FPF: ' + F.fpf);
    run(s, 40, () => B.tubes.every((T) => T.denied && T.denied.state === 'burning'));
    assert(B.tubes.some((T) => T.denied && T.denied.state === 'burning'), 'no tube had thermite put on it: ' + B.tubes.map((T) => T.denied && T.denied.state).join(','));
    run(s, 10);
    assert(B.tubes.filter((T) => T.denied && T.denied.state === 'burning').every((T) => !(s.objects[T.o].hp > 0)), 'a tube with thermite on it still stands');
  } finally { CM.fall.rear.most = most; }
});

console.log(n + ' passed');

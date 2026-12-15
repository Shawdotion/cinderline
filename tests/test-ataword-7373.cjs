/* At a word 7.373: the console's words for what comes by air, loose things and the wind. Shape and direction:
   - the line reads a drop, a load, a thing and a height, says each back, and reads its own sentence the same again
   - what cannot come by air is refused with the reason, and a word for putting stays one for what cannot drop
   - the plan of a drop is the battle's own: the green light comes on short of the drop zone by more than half the stick
   - a section dropped by a line rides in as a section (not struck off), comes down whole, is given its order once the
     last man is out of his harness, and one undo takes back the men and the aircraft
   - the battle's own airborne section is still a section when it lands (it was struck off 12 s into its run in)
   - men let go by hand come down under canopies with no aircraft; a thing let fall comes to rest; the wind is set
     and undone
   node tests/test-ataword-7373.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, L = CinderSpawnLine, AIR = S.airborneModel, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* an empty field of 700 m in still air, with or without an airborne element held */
function field(held) {
  S.settings = { mode: 'sandbox', environment: 'barren', mapSize: 700, squads: 2, fires: 'off', biome: 'summer', airborneHeld: held };
  const s = new S(31);
  s.wind = { x: .001, y: 0, speed: 0, gust: 0, dir: 0 };
  for (const k of Object.keys(AIR.stats)) AIR.stats[k] = 0;
  return s;
}
const run = (s, to, until) => { while (s.time < to && !(until && until())) s.step(dt); };
const keep = o => JSON.stringify(Object.fromEntries(Object.entries(o).filter(([k]) => !['chips', 'unit'].includes(k)).sort()));
const ctx = { here: { x: 350, y: 350 }, places: [{ names: ['the church', 'church'], name: 'the church', x: 250, y: 250 }] };

test('a drop, a load, a thing and a height are read, said back, and read the same again', () => {
  for (const t of ['8 paratroopers here', 'a stick of elite paratroopers dropping on the church', '12 veteran soldiers of whistle for B parachuting into the church then attacking here',
    '6 free fallers at the centre', '4 scouts by halo at the church sneaking to here', '8 paras by high opening over the church', '6 jumpers by hand from 400 m here',
    '2 gun trucks dropping at the centre', '3 supply drops for B at the church from the north', '5 crates here', 'a drum from 20 m at the church',
    '8 paratroopers from the north west dropping at the church rig=t10 height=250']) {
    const a = L.read(t, ctx), b = L.read(L.say(a.spec), ctx);
    assert.deepEqual(a.unread, [], t);
    assert.equal(keep(b.spec), keep(a.spec), t + ' -> ' + L.say(a.spec));
  }
  const r = L.read('8 soldiers from 1000 ft at the centre').spec;
  assert.equal(r.drop, 'line'); assert.equal(r.height, 305);
  assert.equal(L.read('a section of free fallers here').spec.drop, 'halo');
  assert.equal(L.read('6 jumpers by hand from 400 m here').spec.hand, true);
  /* "dropped" is a word for putting, for what cannot come by air; "a load of" is still a way of saying many */
  assert.equal(L.read('10 walkers dropped here').spec.drop, undefined);
  assert.equal(L.read('a load of walkers here').spec.cls, 'infected');
});

const s = field(0);
test('what cannot come by air is refused with the reason; the plan of a drop is the battle\'s own', () => {
  assert.match(s.spawnLinePlan('a tank dropping here', ctx).error, /No platform takes/);
  assert.match(s.spawnLinePlan('2 gun trucks by hand here', ctx).error, /Only men are let go by hand/);
  assert.match(s.spawnLinePlan('3 supply drops rig=t10 here', ctx).error, /cargo canop/);
  assert.match(s.spawnLinePlan('8 paratroopers', {}).error, /where they come down/);
  const p = s.spawnLinePlan('12 paratroopers for B dropping here', ctx), D = p.drop;
  assert.ok(!p.error, p.error);
  assert.equal(p.groups.reduce((t, g) => t + g.spots.length, 0), 12);
  assert.equal(p.spots.length, 12);
  /* short of the drop zone along the run by more than half the stick: what a body carries forward before its canopy holds it */
  const short = (p.at.x - D.green.x) * Math.cos(D.axis) + (p.at.y - D.green.y) * Math.sin(D.axis);
  assert.ok(short > D.stick / 2 + 20 && short < D.stick / 2 + 400, 'green light ' + short.toFixed(0) + ' m short, stick ' + D.stick.toFixed(0) + ' m');
  /* said to run in from the north, it runs south (y grows southward) */
  const north = s.spawnLinePlan('12 paratroopers for B from the north dropping here', ctx).drop;
  assert.ok(Math.sin(north.axis) > .9, 'axis ' + north.axis.toFixed(2));
});

test('a section dropped by a line rides in as a section, lands whole, is ordered once down, and is undone in one', () => {
  assert.equal(s.canDrop(1), 'No airborne element is available.');
  const r = s.spawnLineCommand('8 paratroopers for B dropping here then attacking the church', ctx);
  assert.ok(r.ok, r.error);
  const key = r.sections[0], men = r.made.map(id => s.entity(id)).filter(u => u && u.squad === key);
  assert.equal(men.length, 8);
  assert.ok(men.every(u => !u.alive), 'nobody is on the ground yet');
  assert.equal(s.airborne.available, 0, 'the side holds no more than it did');
  assert.match(s.spawnLineCommand('describe').lines.join('\n'), /# 8 men of B aboard an aircraft running in/);
  run(s, 30);
  assert.ok(!s.squads.find(q => q.key === key).destroyed, 'struck off while it rode in');
  assert.ok(!(s.sectionAI[key] && s.sectionAI[key].task), 'no order while they are in the air');
  run(s, 220, () => !s.lineDrops.length);
  assert.equal(AIR.stats.out, 8); assert.equal(AIR.stats.opened, 8); assert.equal(AIR.stats.down, 8);
  assert.ok(men.every(u => !u.jump && !u.inAir), 'the order waited for the last man out of his harness');
  const t0 = s.time;
  run(s, t0 + 20);
  const task = s.sectionAI[key].task;
  assert.ok(task && task.type === 'ATTACK' && task.by === 'player', 'task ' + JSON.stringify(task && [task.type, task.by]));
  const d0 = men.reduce((t, u) => t + Math.hypot(u.x - 250, u.y - 250), 0) / 8;
  run(s, t0 + 80);
  const d1 = men.filter(u => u.alive).reduce((t, u) => t + Math.hypot(u.x - 250, u.y - 250), 0) / Math.max(1, men.filter(u => u.alive).length);
  assert.ok(d1 < d0 - 15, 'towards the church: ' + d0.toFixed(0) + ' -> ' + d1.toFixed(0) + ' m');
  const u = s.adminUndo();
  assert.ok(u.ok, u.error);
  assert.ok(men.every(m => !m.alive && m.editorRemoved), 'the men are taken off');
  assert.equal((s.airborne.aircraft || []).length, 0, 'and the aircraft');
});

test('the battle\'s own airborne section is still a section when it lands', () => {
  const b = field(8);
  assert.equal(b.requestDrop(0, { x: 350, y: 350 }, 8, {}), null);
  run(b, 60);
  const q = b.squads.find(x => /AIRBORNE/.test(x.key));
  assert.ok(q && !q.destroyed, 'BLUE AIRBORNE was struck off on its run in');
  assert.equal(b.sectionMembers(q.key).length, 8);
});

test('men let go by hand, a thing let fall, the wind set: each the battle\'s own, each undone', () => {
  const h = field(0);
  const j = h.spawnLineCommand('4 paratroopers by hand from 300 m here', ctx);
  assert.ok(j.ok, j.error);
  const men = j.made.map(id => h.entity(id));
  assert.ok(men.every(u => u.inAir && u.z > 250), 'let go at their height');
  assert.equal((h.airborne.aircraft || []).length, 0, 'with no aircraft');
  const things = (h.things || []).length;
  assert.ok(h.spawnLineCommand('2 crates from 20 m at=300,300', ctx).ok);
  assert.equal(h.things.length, things + 2);
  const before = h.spawnLineCommand('wind', ctx).said;
  assert.match(h.spawnLineCommand('wind 8 from the west', ctx).said, /8\.0 m\/s from the west/);
  assert.ok(h.wind.x > 7.9 && Math.abs(h.wind.y) < .01, 'a wind from the west blows east');
  assert.match(h.spawnLineCommand('wind sideways', ctx).error, /cannot read "sideways"/);
  run(h, 60);
  assert.equal(AIR.stats.opened, 4); assert.equal(AIR.stats.down, 4);
  assert.ok(h.things.slice(things).every(t => t.pz < 1 && Math.abs(t.vz) < .01), 'the crates came to rest');
  assert.equal(h.adminUndos.length, 3);
  assert.match(h.adminUndo().said, /wind/i); assert.equal(h.spawnLineCommand('wind', ctx).said, before);
  assert.ok(h.adminUndo().ok); assert.equal(h.things.length, things);
  assert.ok(h.adminUndo().ok); assert.ok(men.every(u => !u.alive && !u.inAir));
});

test('a fire mission by word is the battle\'s own call for fire, and refused in the battle\'s own words', () => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 360, squads: 4, fireSupport: 'combined' };
  const f = new S(31); f.setAutoplay(true);
  run(f, 2);
  const mid = t => { const a = f.units.filter(u => u.alive && u.team === t); return { x: Math.round(a.reduce((s, u) => s + u.x, 0) / a.length), y: Math.round(a.reduce((s, u) => s + u.y, 0) / a.length) }; };
  const A = mid(0), B = mid(1), had = f.support[0].available.mortar;
  const r = f.spawnLineCommand('fire mortars on here', { here: B });
  assert.ok(r.ok, r.error); assert.match(r.said, /mortar section for BLUE .* observed by /);
  assert.equal(f.support[0].missions.length, 1); assert.equal(f.support[0].available.mortar, had - 1, 'the side\'s own mission');
  assert.match(f.spawnLineCommand('fire mortars on here', { here: B }).error, /already has a mission running/);
  assert.match(f.spawnLineCommand('fire guns on at=' + A.x + ',' + A.y, {}).error, /Danger close.*With "danger close"/);
  assert.match(f.spawnLineCommand('fire guns on the moon', {}).error, /cannot read "moon"/);
  assert.equal((f.adminUndos || []).length, 0, 'a fire mission is not an edit to take back');
});

console.log(n + ' passed');

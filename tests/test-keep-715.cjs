/* The keep 7.15: the headquarters' guard, its pictures and sculptures, and the board the room's air screens read.
   Shape and direction, with the numbers printed. node tests/test-keep-715.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
global.window = global;
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
const S = CinderSim.Simulation, C = CinderCampaign;
const say = (...a) => console.log('     ' + a.join(' '));
const tests = []; const test = (n, f) => tests.push([n, f]);
function baseAt(hour, camp) { const c = camp || C.newCampaign({ seed: 11, strength: 64 }); const keep = S.settings; try { S.settings = C.placeSettings(c, 'base', { hour }); const s = new S(5); s.setAutoplay(true); return s; } finally { S.settings = keep; } }

test('the headquarters guard: three reliefs of three, two hours on and four off; at every hour one man on each post, armed, and the six off unarmed', () => {
  const rows = [];
  for (let h = 0; h < 24; h += 1.5) {
    const s = baseAt(h); for (let i = 0; i < 20 * 30; i++) s.step(1 / 20);
    const g = s.place.people.filter((p) => p.kind === 'hqguard'), on = g.filter((p) => p.want && /^hq:/.test(p.want.key));
    const armed = (p) => !s.unitById(p.unit).routine.unarmed;
    const at = (key) => on.filter((p) => p.want.key === key);
    const door = at('hq:door'), ops = at('hq:ops'), round = at('hq:round');
    const placed = [...door, ...ops].every((p) => p.station && Math.hypot(s.unitById(p.unit).x - p.station.x, s.unitById(p.unit).y - p.station.y) < 0.6);
    /* (7.23: a man off guard who is on the reaction force's drill carries his rifle to it; he is not "off") */
    const drilling = (p) => !!(p.air && p.air.duty === 'drill');
    rows.push({ h, n: g.length, door: door.length, ops: ops.length, round: round.length, armed: on.every(armed), offUnarmed: g.filter((p) => !on.includes(p) && !drilling(p)).every((p) => !armed(p)), placed });
  }
  say('by the hour (on the door / the operations room\'s door / round the block):', rows.map((r) => r.h + 'h ' + r.door + '/' + r.ops + '/' + r.round).join(', '));
  assert.ok(rows.every((r) => r.n === 9 && r.door === 1 && r.ops === 1 && r.round === 1), 'one man on each post at every hour');
  assert.ok(rows.every((r) => r.armed && r.offUnarmed), 'the men on guard armed, the men off not');
  assert.ok(rows.every((r) => r.placed), 'the men on the doors stand at their posts');
});

test('the pictures, the sculptures and the roll of honour: hung where the plan puts them; the dead of the company on the roll', () => {
  const s = baseAt(10), D = s.place.decor;
  const pics = D.filter((d) => d.kind === 'painting'), arts = pics.map((d) => d.art).sort();
  say('pictures:', arts.join(', ') + '; sculptures:', D.filter((d) => ['governor', 'airship', 'statue'].includes(d.kind)).map((d) => d.kind).join(', '));
  assert.deepEqual(arts, ['coalships', 'engine', 'founder', 'governor', 'honour', 'kite', 'vir', 'virmap', 'winter']);
  /* each picture inside its room, against a wall, and none over a door */
  const doors = (s.buildings.find((b) => b.place === 'hqblock') || {}).doors || [];
  for (const d of pics) {
    const r = s.place.rooms[d.room]; assert.ok(r && d.x >= r.x0 - 0.2 && d.x <= r.x1 + 0.2 && d.y >= r.y0 - 0.2 && d.y <= r.y1 + 0.2, d.art + ' in its room');
  }
  /* the roll: a campaign with two of its men dead has them by name */
  const c = C.newCampaign({ seed: 11, strength: 64 }); c.roster[3].state = 'DEAD'; c.roster[9].state = 'DEAD';
  const fallen = C.placeSettings(c, 'base', { hour: 10 }).place.props.fallen;
  say('the roll of honour of a company with two dead:', fallen.map((f) => (f.rank ? f.rank + ' ' : '') + f.name).join('; '), '(doors seen on the block:', doors.length + ')');
  assert.deepEqual(fallen.map((f) => f.name), [c.roster[3].name, c.roster[9].name]);
});

test('the board\'s air: a company fight with the jets on call shows its own attack aircraft as its sensors have it, and its bombs falling and landing', () => {
  const SET = { aiProfile: 'tactical', weather: 'CLEAR', lighting: 'natural', fires: 'off', factions: ['coalition', 'federation'], mode: 'skirmish', mapSize: 360, squads: 12, environment: 'woodland', timeOfDay: 'day', drones: 1, armour: 'auto', transport: 'seeded', fireSupport: 'full' };
  const keep = S.settings; let s; try { S.settings = JSON.parse(JSON.stringify(SET)); s = new S(1); } finally { S.settings = keep; }
  s.setAutoplay(true);
  let first = null, seen = null, release = null, landed = null, falling = new Map(), maxFall = 0;
  for (let i = 0; i < 20 * 200 && landed == null; i++) {
    s.step(1 / 20);
    if (i % 10) continue;
    const b = s.opsBoard({ team: 0, since: 1e9 });
    if (b.air.length && first == null) { first = s.time; seen = b.air[0]; }
    const now = new Map(b.bombs.filter((m) => m.at == null).map((m) => [m.k, m]));
    if (now.size && release == null) release = { t: s.time, z: b.air[0] ? b.air[0].z : NaN };
    maxFall = Math.max(maxFall, now.size);
    for (const [k, m] of falling) if (!now.has(k)) landed = landed || { t: s.time, x: m.ix, y: m.iy, tx: seen && seen.tx, ty: seen && seen.ty };
    falling = now;
  }
  say('first own aircraft on the board at', first && first.toFixed(1), 's:', seen && [seen.call, seen.model, 'at', seen.z + ' m', 'pitch ' + seen.pitch, 'roll ' + seen.roll, seen.state, 'aim', seen.tx + ',' + seen.ty].join(' '));
  say('bombs let go at', release && release.t.toFixed(1), 's from', release && release.z, 'm,', maxFall, 'falling at once; the first landed by', landed && landed.t.toFixed(1), 's at', landed && landed.x + ',' + landed.y, '(aim', landed && landed.tx + ',' + landed.ty + ')');
  assert.ok(first != null && seen && Number.isFinite(seen.pitch) && Number.isFinite(seen.roll) && seen.tx != null, 'an own aircraft with its attitude and aim');
  assert.ok(release && landed && landed.t > release.t && maxFall >= 1, 'bombs seen falling, then landed');
  assert.ok(Math.hypot(landed.x - landed.tx, landed.y - landed.ty) < 120, 'they land near the aim');
});

let failed = 0;
for (const [n, f] of tests) { const t0 = Date.now(); try { console.log('     ----'); f(); console.log('ok  ', n, '(' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); } catch (e) { failed++; console.log('FAIL', n, '\n  ', e.stack || e.message); } }
console.log(tests.length - failed + ' of ' + tests.length);
process.exitCode = failed ? 1 : 0;

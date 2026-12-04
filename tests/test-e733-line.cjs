/* The line's leftovers, 7.33: shape-and-direction checks. node tests/test-e733-line.cjs
   The field said back as lines rebuilds it (describe, clear, run the lines: the same men, of the same kind and side,
   where they were and doing what they were doing); a line set for a battle time is made at that time and not before;
   a line set on a condition is made when it holds and not before; "timers" lists and "cancel" takes off. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, L = CinderSpawnLine, dt = 1 / 30;
let n = 0;
function test(name, f) { f(); console.log('PASS ' + name); n++; }
function battle(seed) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 180 };
  const s = new S(seed); s.setAutoplay(true);
  while (s.time < 1) s.step(dt);
  return s;
}
const run = (s, until) => { while (s.time < until - 1e-9) s.step(dt); };

test('describe, clear and the lines again: the same men, sides, places and doings', () => {
  const s = battle(31);
  for (const line of ['4 soldiers at=50,120 going to=80,120', '8 elite soldiers of whistle for B at=100,60 holding', '12 walkers at=90,100', '3 machine gunners for B at=120,95 attacking to=60,95'])
    assert.ok(s.spawnLine(line, {}).ok, line);
  const before = s.spawnLineCommand('describe');
  assert.ok(before.ok && before.lines.length >= 12, before.lines.length + ' lines');
  /* The standard form reads back as itself. */
  for (const l of before.lines) if (l[0] !== '#') { const r = L.read(l); assert.deepEqual(r.unread, [], l); assert.equal(L.say(r.spec), l); }
  L.dev.on = true;
  assert.ok(s.spawnLineCommand('scene clear side=all vehicles').ok);
  L.dev.on = false;
  assert.equal(s.spawnLineCommand('describe').lines.length, 0, 'the field is empty');
  const r = s.spawnLineCommand(before.lines.join('\n'));
  assert.ok(r.ok, r.said);
  const after = s.spawnLineCommand('describe');
  const key = g => [g.spec.cls, g.spec.kind, g.spec.side, g.spec.n, g.spec.doing || '', g.spec.grade || '', g.spec.outfit || ''].join('|');
  assert.deepEqual(after.groups.map(key).sort(), before.groups.map(key).sort());
  /* Where: every group of men or infected within 3 m of where it stood, and sent to the same point. A vehicle parked
     closer to something than the line's own clearance allows is put on the nearest open ground: within a hull's gap. */
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), off = [];
  for (const g of before.groups) {
    const h = after.groups.filter(x => key(x) === key(g)).sort((a, b) => near(a.spec.at.pt, g.spec.at.pt) - near(b.spec.at.pt, g.spec.at.pt))[0];
    const C = g.spec.cls === 'vehicle' ? S.vehicleClasses[g.spec.vehicle] : null, d = near(h.spec.at.pt, g.spec.at.pt);
    off.push(g.spec.cls + ' ' + d.toFixed(1));
    assert.ok(d < (C ? Math.max(C.w, C.d) + 3 : 3), g.line + ' -> ' + h.line);
    if (g.spec.to) assert.ok(near(h.spec.to.pt, g.spec.to.pt) < 1.5, g.line + ' -> ' + h.line);
  }
  /* Every one of the lines' orders arrived (two lines one after the other no longer lose the first's). */
  for (const g of after.groups) if (g.spec.doing) assert.ok(s.companyNode(g.spec.side).issued[g.squad], g.line);
  if (process.env.SHOW) console.log(before.lines.join('\n') + '\n' + off.join(', '));
});

test('a timer is made at its battle time, not before', () => {
  const s = battle(5);
  const set = s.spawnLineCommand('at 0:04 8 soldiers for B at=100,60 holding');
  assert.ok(set.ok, set.error);
  const lines = () => s.squads.filter(q => q.line).length;
  assert.equal(lines(), 0);
  run(s, 4 - 2 * dt);
  assert.equal(lines(), 0, 'not before 0:04');
  run(s, 4 + 2 * dt);
  assert.equal(lines(), 1, 'made at 0:04');
  assert.ok(Math.abs(s.lineFired[0].t - 4) <= 2 * dt, 'at ' + s.lineFired[0].t);
  assert.ok(s.lineFired[0].ok && s.lineFired[0].made.length === 8);
  assert.equal(s.linePending.length, 0);
  /* "in" and "every" are timers too; "timers" lists them, "cancel" takes them off. */
  assert.ok(s.spawnLineCommand('6 walkers at=90,100 in 30 s').ok);
  assert.ok(s.spawnLineCommand('2 walkers at=40,40 every 20 s').ok);
  assert.equal(s.spawnLineCommand('timers').lines.length, 2);
  assert.match(s.spawnLineCommand('at 0:01 4 soldiers here').error, /past 0:01/);
  /* A waiting line as "describe" says it reads back as the same timer, its repeat kept (review fix). */
  const waiting = s.spawnLineDescribe().waiting;
  assert.ok(s.spawnLineCommand('cancel all').ok);
  for (const w of waiting) assert.ok(s.spawnLineCommand(w).ok, w);
  assert.deepEqual(s.spawnLineDescribe().waiting, waiting);
  assert.ok(s.spawnLineCommand('cancel all').ok);
  assert.equal(s.linePending.length, 0);
});

test('a trigger is made when its condition holds, not before', () => {
  const s = battle(5);
  assert.match(s.spawnLineCommand('when Nobody Atall down >= 2 then 4 walkers at=90,90').error, /Who is/);
  assert.ok(s.spawnLineCommand('when B down >= 2 then 6 walkers at=90,90').ok);
  const zs = () => [...s.infectedAll()].filter(z => z.alive && z.zombie).length;
  run(s, 2);
  assert.equal(zs(), 0, 'nobody down yet');
  /* A marked stand-in for the test alone: two of B's men put down between steps, as a wound would. */
  const b = s.units.filter(u => u.team === 1 && u.alive && !u.zombie).slice(0, 2);
  for (const u of b) { u.alive = false; u.incapacitated = true; }
  s.step(dt);
  assert.equal(zs(), 6, 'made the step after B had two down');
  /* A place reached: a section of the line's own going there, on its own side's ground (out of B's fire). */
  assert.ok(s.spawnLine('4 soldiers at=150,30 rushing to=130,30', {}).ok);
  const k = s.lineSerial;
  assert.ok(s.spawnLineCommand('when line ' + k + ' reaches 130,30 within 6 m then 3 walkers at=140,30').ok);
  const t0 = s.time, men = s.spawnLineMenOf({ line: k });
  let reachedAt = null;
  while (s.time < t0 + 40 && s.linePending.length) {
    s.step(dt);
    if (reachedAt == null && men.some(u => u.alive && Math.hypot(u.x - 130, u.y - 30) <= 6)) reachedAt = s.time;
  }
  assert.ok(reachedAt != null, 'they got there');
  assert.equal(s.linePending.length, 0, 'the trigger fired');
  assert.ok(Math.abs(s.lineFired.at(-1).t - reachedAt) <= 2 * dt, 'fired at ' + s.lineFired.at(-1).t + ', reached at ' + reachedAt.toFixed(2));
});

console.log(n + ' passed');

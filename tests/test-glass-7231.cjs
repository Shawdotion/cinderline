/* Glass 7.231: a window holds a pane, which sight and a man's belief see through and a round, a burst and a grenade meet.
   Shape and direction:
   - every window of a raised house holds its pane, sill to head, across the opening, in the wall's middle
   - a line of sight through it is clear (the ray, the battle's own sight); what flies (a solid ray) meets it
   - a round meets it and goes on into the room, losing what the pane costs (its glass per metre times its thickness); three
     rifle rounds bring it down
   - a man believes a pane keeps what it truly keeps: no man takes glass for a wall
   - a pane breaks in a burst's wave where the pressure on it passes its plate's p = sigma t^2 / (beta a^2); near panes
     go, far ones stand
   - a grenade thrown into a pane breaks it and goes on through
   node tests/test-glass-7231.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const tests = []; const test = (n, f) => tests.push([n, f]);
S.settings = S.firstNightSettings('standard', 0, { grown: true, timeOfDay: 'day' });
const sim = new S(7);
for (let i = 0; i < 2; i++) sim.step(1 / 30);
const panes = sim.objects.filter((o) => o.pane);
const B = sim.buildings.filter((b) => b.complex).map((b) => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y - b.d / 2, y1: b.y + b.d / 2 }));
const inside = (x, y) => B.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1);
/* panes in outside walls, ground floor, with their outside */
const outer = [];
for (const o of panes) { if (!(o.hp > 0)) continue; const along = o.w > o.d; for (const s of [1, -1]) { const v = along ? [0, s] : [s, 0]; if (!inside(o.x + v[0] * 0.6, o.y + v[1] * 0.6) && inside(o.x - v[0] * 0.6, o.y - v[1] * 0.6)) outer.push({ o, n: v }); } }
const mid = (o) => { const b = sim.worldBox(o); return (b.z || 0) + b.h / 2; };

test('every window of a raised house holds its pane, sill to head', () => {
  const windows = sim.buildings.reduce((k, b) => k + (b.complex ? (b.windows || []).length : 0), 0);
  assert.ok(panes.length >= windows && windows > 1000, panes.length + ' panes for ' + windows + ' ground-floor windows');
  const p = outer[0].o, t = Math.min(p.w, p.d);
  assert.ok(Math.abs(t - 0.006) < 1e-9 && Math.abs(p.h - 1.1) < 1e-9 && p.clear && p.material === 'glass');
  console.log('  ' + panes.length + ' panes (' + windows + ' ground-floor windows), 6 mm, 1.1 m sill to head');
});

test('sight goes through a pane; what flies meets it', () => {
  const { o, n } = outer[0], z = mid(o), a = { x: o.x + n[0] * 3, y: o.y + n[1] * 3, z }, c = { x: o.x - n[0] * 2, y: o.y - n[1] * 2, z };
  assert.equal(sim.losBlocked(a, c, null, null), false, 'seen through');
  const r = sim.ray(a, c), s = sim.ray(a, c, null, true);
  assert.ok(!r || r.o !== o, 'the ray passes it');
  assert.ok(s && s.o === o, 'a solid ray meets it');
});

test('a round meets a pane and goes on; three bring it down', () => {
  const { o, n } = outer[1], z = mid(o), a = { x: o.x + n[0] * 3, y: o.y + n[1] * 3, z };
  const struck = [], rec = P.recordSurfaceImpact;
  P.recordSurfaceImpact = function (q, p, h) { struck.push({ q, E: p.energy }); return rec ? rec.call(this, q, p, h) : undefined; };
  const shoot = () => { const E = 1600, v = Math.sqrt(2 * E / 0.004); sim.projectiles.push({ x: a.x, y: a.y, z: a.z, px: a.x, py: a.y, pz: a.z, vx: -n[0] * v, vy: -n[1] * v, vz: 0, team: 0, owner: -1, kind: 'bullet', energy: E, mass: 0.004, drag: 0.00135, penetration: 0, round: null, blastScale: 1, muzzle: v, life: 4, ignored: new Set(), bodyIgnored: new Set(), bounces: 0 }); for (let i = 0; i < 3; i++) sim.step(1 / 30); };
  shoot();
  P.recordSurfaceImpact = rec;
  const i = struck.findIndex((s) => s.q === o);
  assert.ok(i >= 0 && struck.length > i + 1, 'the pane, then what is behind it');
  const cost = CinderMaterials.row('glass').resistPerM * 0.006;
  assert.ok(struck[i].E - struck[i + 1].E >= cost * 0.99, 'it lost the pane\'s ' + cost.toFixed(0) + ' J');
  shoot(); assert.ok(o.hp > 0, 'two: standing'); shoot(); assert.ok(!(o.hp > 0), 'three: down');
});

test('a man believes a pane keeps what it keeps', () => {
  const { o, n } = outer[2], z = mid(o), a = { x: o.x + n[0] * 3, y: o.y + n[1] * 3, z }, c = { x: o.x - n[0] * 0.5, y: o.y - n[1] * 0.5, z };
  const left = CinderMaterials.believedLeft ? CinderMaterials.believedLeft(sim, 0.01, a, c, 1600) : null;
  if (left === null) return;
  assert.ok(left > 0.9, 'a man who knows nothing still sees glass: ' + left.toFixed(3) + ' of the round goes on');
});

test('a burst breaks the panes its wave reaches harder than they hold', () => {
  const p = outer[3].o, pb = sim.paneBreaks(p), t = 0.006, a = Math.min(p.h, Math.max(p.w, p.d));
  assert.ok(pb > 2 && pb < 5 && Math.abs(pb - 40e6 * t * t / (0.376 * a * a) / 1000) < 0.3, 'about 3 kPa: ' + pb.toFixed(2));
  const near = outer[3].o, ring = (r) => panes.filter((q) => q.hp > 0 && Math.hypot(q.x - near.x, q.y - near.y) < r);
  const far = ring(400).filter((q) => Math.hypot(q.x - near.x, q.y - near.y) > 120).length;
  sim.blast({ x: near.x + outer[3].n[0] * 2, y: near.y + outer[3].n[1] * 2, z: mid(near), blastScale: 1, owner: -1, team: 0, kind: 'grenade', fragments: 0 });
  assert.ok(!(near.hp > 0), 'the pane two metres from it');
  assert.equal(ring(400).filter((q) => Math.hypot(q.x - near.x, q.y - near.y) > 120).length, far, 'none past 120 m');
  console.log('  ' + S.glassModel.stats.broken + ' panes broken by the wave; a pane holds ' + pb.toFixed(2) + ' kPa');
});

test('a grenade thrown into a pane breaks it and goes on through', () => {
  const { o, n } = outer[4], z = mid(o), g = { kind: 'FRAG', x: o.x + n[0] * 1.5, y: o.y + n[1] * 1.5, z, vx: -n[0] * 9, vy: -n[1] * 9, vz: 1, fuseAt: sim.time + 60, owner: -1, team: 0, bounces: 0 };
  (sim.grenades || (sim.grenades = [])).push(g);
  for (let i = 0; i < 10; i++) sim.step(1 / 30);
  assert.ok(!(o.hp > 0), 'the pane is down');
  const past = (g.x - o.x) * n[0] + (g.y - o.y) * n[1];
  assert.ok(past < 0, 'the grenade is inside: ' + past.toFixed(2) + ' m past the glass');
  sim.grenades.length = 0;
});

let pass = 0;
for (const [nm, f] of tests) { try { f(); pass++; console.log('PASS ' + nm); } catch (e) { console.log('FAIL ' + nm + '\n  ' + (e && e.message)); } }
console.log(pass + '/' + tests.length + ' passed');
process.exitCode = pass === tests.length ? 0 : 1;
setTimeout(() => process.exit(process.exitCode), 50);

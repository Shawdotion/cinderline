/* Crack and thump 7.134: where a man thinks a shot came from, by what reaches his ears (src/ears.ts).
   Shape and direction, seconds. One real round is flown down a cleared lane by the battle's own integrator, and men
   are set beside its line and handed it as it passes them:
   - a crack is heard from C on the round's line, r/sqrt(M^2 - 1) back from abeam; the report D/c after the shot. The
     gap grows with the range, and the crack's direction swings toward the gun as the round slows to Mach 1
   - a man who turns to the crack places the shooter far off his bearing; one who waits for the report places him
     near it, at the range the gap gives by the rule of thumb (600 m a second)
   - veterans wait for the report more often than recruits, and place the shooter nearer his true bearing
   - a man with his ears stunned by a blast places him less well
   - switched off, a crack places the shooter as 7.128 did (within 6 m and 18% of the range each way)
   node tests/test-crackthump-7134.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const S = CinderSim.Simulation, EAR = S.earModel, E = CinderEngine;
if (!EAR || !S.earCrackOf) { ok(false, 'ears.js is loaded (S.earModel, S.earCrackOf)'); process.exit(1); }

/* the lane: one shooter, one listener, nothing else on the field */
S.settings = { mode: 'skirmish', scenario: 'none', squads: 3, mapSize: 720, timeOfDay: 'day', weather: 'CLEAR', environment: 'barren', biome: 'summer', country: 'off',
  armour: 'none', transport: 'none', fireSupport: 'none', obstacles: 'none', drones: 0, factions: ['coalition', 'federation'] };
const sim = new S(7134);
const shooter = sim.units.find((u) => u.alive && u.team === 1 && !u.vehicle && !u.zombie);
const v = sim.units.find((u) => u.alive && u.team === 0 && !u.vehicle && !u.zombie && u.person);
for (const u of sim.units) if (u !== shooter && u !== v) { u.alive = false; u.x = 2; u.y = 2; }
const Y = sim.map.h / 2, X0 = 40;
for (const o of sim.objects) if (Math.abs(o.y - Y) < 30) { o.hp = 0; o.editorRemoved = true; }
sim.heightAt = () => 0;
shooter.x = X0; shooter.y = Y; v.x = X0 + 5; v.y = Y + 200;
const spec = sim.weaponSpec(shooter), speed = spec.speed;
const p = { x: X0 + .45, y: Y, z: 1.4, px: X0 + .45, py: Y, pz: 1.4, vx: speed, vy: 0, vz: 9.81 * (700 / speed) / 2, team: shooter.team, owner: shooter.id, kind: 'bullet',
  energy: spec.energy, mass: spec.mass, drag: spec.drag, penetration: 0, round: spec.round || null, blastScale: 1, muzzle: speed, life: 4, ignored: new Set(), bounces: 0 };
sim.projectiles = [p];
const dt = 1 / 60, track = [];
for (let i = 0; i < 240 && sim.projectiles.includes(p); i++) { const t = sim.time; sim.updateProjectiles(dt); track.push({ t, px: p.px, py: p.py, pz: p.pz, x: p.x, vx: p.vx, vy: p.vy, vz: p.vz }); sim.time += dt; }
const at = (D) => track.find((s) => s.px <= X0 + D && s.x >= X0 + D);
const put = (D) => { const s = at(D); Object.assign(p, { px: s.px, py: s.py, pz: s.pz, vx: s.vx, vy: s.vy, vz: s.vz, x: s.x, y: s.py }); sim.time = s.t; return s; };
const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };

/* ---- the crack's place and the gap ---- */
const c = EAR.c, r = 3, geo = (D) => { const s = put(D); return { s, k: S.earCrackOf(sim, p, { x: X0 + D, y: Y + r }, shooter) }; };
const g100 = geo(100), g300 = geo(300), M100 = g100.k.M, back100 = (X0 + 100) - g100.k.C.x;
ok(Math.abs(back100 - r / Math.sqrt(M100 * M100 - 1)) < .05, `C is r/sqrt(M^2-1) back from abeam: ${back100.toFixed(2)} m at Mach ${M100.toFixed(2)}, 3 m off the line`);
const dir = (g, D) => Math.atan2(r, (X0 + D) - g.k.C.x) * 180 / Math.PI;
ok(dir(g100, 100) > 45 && dir(g300, 300) < dir(g100, 100) - 10, `the crack points ${dir(g100, 100).toFixed(0)} degrees off the line at 100 m and ${dir(g300, 300).toFixed(0)} at 300 m (the round slower, Mach ${g300.k.M.toFixed(2)}); the gun is under 2 off it`);
ok(g100.k.gap > .05 && g300.k.gap > g100.k.gap, `the report comes ${g100.k.gap.toFixed(2)} s after the crack at 100 m, ${g300.k.gap.toFixed(2)} s at 300 m`);

/* ---- what men make of it ---- */
function trial(D, tr, on, stunned) {
  put(D); EAR.on = on;
  v.x = X0 + D; v.y = Y + 1 + (trial.n++ % 5); v.alive = true; v.memory = null; v.seen = []; v.crackAt = 0; v._cracks = 0; v.suppression = 0;
  v.deafUntil = stunned ? sim.time + 10 : 0; v.person.training = tr; v.facing = Math.PI + (sim.random() - .5) * Math.PI; v.head = v.facing;
  sim._earsDue = [];
  sim.crackHeard(v, shooter, p);
  if (sim._earsDue.length) { sim.time = sim._earsDue[0].at + dt; E.runPhase(sim, 'end', dt); }
  const m = v.memory; if (!m) return null;
  const err = Math.abs(wrap(Math.atan2(m.y - v.y, m.x - v.x) - Math.atan2(shooter.y - v.y, shooter.x - v.x))) * 180 / Math.PI;
  return { err, how: m.how || 'old', range: Math.hypot(m.x - v.x, m.y - v.y), D: Math.hypot(shooter.x - v.x, shooter.y - v.y), m };
}
trial.n = 0;
const many = (n, f) => { const a = []; for (let i = 0; i < n; i++) { const o = f(); if (o) a.push(o); } return a; };
const rec = many(120, () => trial(200, .35, true)), vet = many(120, () => trial(200, .95, true));
const share = (a, how) => a.filter((o) => o.how === how).length / a.length;
ok(share(rec, 'crack') > share(vet, 'crack') + .2, `at 200 m a recruit turns to the crack ${Math.round(100 * share(rec, 'crack'))}% of the time, a veteran ${Math.round(100 * share(vet, 'crack'))}%`);
ok(med(vet.map((o) => o.err)) < 15 && med(rec.map((o) => o.err)) > med(vet.map((o) => o.err)) + 10, `the veteran places the shooter a median ${med(vet.map((o) => o.err)).toFixed(1)} degrees off, the recruit ${med(rec.map((o) => o.err)).toFixed(1)}`);
const cracks = rec.concat(vet).filter((o) => o.how === 'crack'), thumps = rec.concat(vet).filter((o) => o.how === 'thump');
ok(cracks.length > 10 && med(cracks.map((o) => o.err)) > 30, `by the crack: a median ${med(cracks.map((o) => o.err)).toFixed(0)} degrees off (${cracks.length} placements)`);
const g200 = geo(200).k.gap * EAR.gapRule;
ok(thumps.length > 10 && med(thumps.map((o) => o.err)) < 12 && Math.abs(med(thumps.map((o) => o.range)) / g200 - 1) < .15, `by the report: a median ${med(thumps.map((o) => o.err)).toFixed(1)} degrees off, at ${med(thumps.map((o) => o.range)).toFixed(0)} m, the gap's ${g200.toFixed(0)} m (the gun at 200)`);
const stun = many(120, () => trial(200, .95, true, true)).filter((o) => o.how === 'thump');
ok(stun.length > 10 && med(stun.map((o) => o.err)) > med(thumps.map((o) => o.err)) * 1.5, `ears stunned by a blast: a median ${med(stun.map((o) => o.err)).toFixed(1)} degrees off by the report`);

/* ---- switched off: 7.128's rule ---- */
const off = many(60, () => trial(200, .5, false));
ok(off.length === 60 && off.every((o) => o.how === 'old' && Math.abs(o.m.x - shooter.x) <= 6 + .18 * o.D + 1e-9 && Math.abs(o.m.y - shooter.y) <= 6 + .18 * o.D + 1e-9), 'switched off, every crack places the shooter within 6 m and 18% of the range of him, as 7.128 did');
EAR.on = true;

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);

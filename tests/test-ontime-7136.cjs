/* On time 7.136: a gunshot heard without its crack reaches a man at the speed of sound (src/ears.ts earReport,
   S.reportTimeModel), not at the moment of the shot. Shape and direction, a second:
   - a man 50 m from the gun places the shooter about 0.15 s after the shot, one 300 m off about 0.87 s after: not before
   - switched off, at the shot, as 7.134; on, the same place 7.134 gave, later, and the same random numbers after it
   - a man who sees the shooter before the report reaches him is not sent after a sound, and one who does not turns to
     it (the startle look) when it gets to him
   - the report of a round whose crack he heard is the crack's to answer: a man who turned to the crack keeps the
     crack's place when the report arrives
   node tests/test-ontime-7136.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const S = CinderSim.Simulation, EAR = S.earModel, TIME = S.reportTimeModel, E = CinderEngine;
if (!EAR || !TIME) { ok(false, 'ears.js has the report-time switch (S.reportTimeModel)'); process.exit(1); }

/* the lane: one shooter, one listener, nothing else on the field */
S.settings = { mode: 'skirmish', scenario: 'none', squads: 3, mapSize: 720, timeOfDay: 'day', weather: 'CLEAR', environment: 'barren', biome: 'summer', country: 'off',
  armour: 'none', transport: 'none', fireSupport: 'none', obstacles: 'none', drones: 0, factions: ['coalition', 'federation'] };
const sim = new S(7136);
const shooter = sim.units.find((u) => u.alive && u.team === 1 && !u.vehicle && !u.zombie);
const v = sim.units.find((u) => u.alive && u.team === 0 && !u.vehicle && !u.zombie && u.person);
for (const u of sim.units) if (u !== shooter && u !== v) { u.alive = false; u.x = 2; u.y = 2; }
const Y = sim.map.h / 2, X0 = 40, dt = 1 / 60;
for (const o of sim.objects) if (Math.abs(o.y - Y) < 30) { o.hp = 0; o.editorRemoved = true; }
sim.heightAt = () => 0;
shooter.x = X0; shooter.y = Y;
const fresh = (D, tr) => { v.x = X0 + D; v.y = Y + 3; v.alive = true; v.memory = null; v.seen = []; v.crackAt = 0; v._cracks = 0; v._earShot = null; v.suppression = 0; v.deafUntil = 0; v.person.training = tr; v.facing = Math.PI; v.head = Math.PI; sim._earsDue = []; };
/* when the report of a shot fired now reaches him: the first step at which he has a sound memory */
function heardAfter(D) {
  fresh(D, .6); const t0 = sim.time;
  sim.earReport(v, shooter, Math.hypot(v.x - shooter.x, v.y - shooter.y), 1);
  if (v.memory) return 0;
  for (let i = 0; i < 400; i++) { sim.time += dt; E.runPhase(sim, 'end', dt); if (v.memory) return sim.time - t0; }
  return null;
}
TIME.on = true;
const t50 = heardAfter(50), t300 = heardAfter(300);
ok(t50 != null && Math.abs(t50 - 50 / EAR.c) <= dt * 1.01, `a man 50 m off places the shooter ${t50 == null ? 'never' : t50.toFixed(3) + ' s'} after the shot (sound: ${(50 / EAR.c).toFixed(3)} s)`);
ok(t300 != null && Math.abs(t300 - 300 / EAR.c) <= dt * 1.01, `a man 300 m off, ${t300 == null ? 'never' : t300.toFixed(3) + ' s'} after (sound: ${(300 / EAR.c).toFixed(3)} s)`);
TIME.on = false;
const tOff = heardAfter(300);
ok(tOff === 0, 'switched off, he places the shooter at the moment of the shot, as 7.134');
TIME.on = true;

/* his ear's errors are drawn at the shot, in 7.134's order: a man who stays put places the shooter exactly where 7.134
   put him, only later, and the battle's next random number is the one 7.134 drew (drawn on arrival instead, every
   later chance shifted: test-drills-29's poor shot grouped 46.8 cm, not over 50) */
{
  const mid = () => { fresh(300, .6); shooter.x = sim.map.w / 2; v.x = shooter.x + 300; };   // mid-field, his guess not held at the edge
  mid(); const s0 = sim.seed;
  TIME.on = false; sim.earReport(v, shooter, 300, 1); const late = { x: v.memory.x, y: v.memory.y }, nextLate = sim.random();
  mid(); sim.seed = s0;
  TIME.on = true; sim.earReport(v, shooter, 300, 1); const nextOn = sim.random();
  for (let i = 0; i < 80 && !v.memory; i++) { sim.time += dt; E.runPhase(sim, 'end', dt); }
  shooter.x = X0;
  ok(!!v.memory && v.memory.x === late.x && v.memory.y === late.y && nextOn === nextLate,
    `on time, the place 7.134 gave at the shot (${late.x.toFixed(1)}, ${late.y.toFixed(1)}: ${v.memory ? v.memory.x.toFixed(1) + ', ' + v.memory.y.toFixed(1) : 'none'}) and the same next random number`);
}

/* he sees the shooter before the report reaches him */
fresh(300, .6);
sim.earReport(v, shooter, 300, 1);
v.seen = [shooter.id];
for (let i = 0; i < 80; i++) { sim.time += dt; E.runPhase(sim, 'end', dt); }
ok(!v.memory, 'a man who sees the shooter before the report reaches him is not sent after the sound');

/* a crack, then the report of the same round: the crack's to answer */
const spec = sim.weaponSpec(shooter), sp = spec.speed;
const p = { x: X0 + .45, y: Y, z: 1.4, px: X0 + .45, py: Y, pz: 1.4, vx: sp, vy: 0, vz: 9.81 * (700 / sp) / 2, team: 1, owner: shooter.id, kind: 'bullet',
  energy: spec.energy, mass: spec.mass, drag: spec.drag, penetration: 0, round: null, blastScale: 1, muzzle: sp, life: 4, ignored: new Set(), bounces: 0 };
v.x = 2; v.y = 2;
const tShot = sim.time;
sim.projectiles = [p];
const track = [];
for (let i = 0; i < 240 && sim.projectiles.includes(p); i++) { const t = sim.time; sim.updateProjectiles(dt); track.push({ t, px: p.px, py: p.py, pz: p.pz, x: p.x, vx: p.vx, vy: p.vy, vz: p.vz }); sim.time += dt; }
const D = 200, s = track.find((q) => q.px <= X0 + D && q.x >= X0 + D);
let kept = null, tries = 0;
for (; tries < 40 && kept === null; tries++) {
  fresh(D, 0);                                   // a recruit, untrained: he turns to the crack nine times in ten
  sim.time = tShot;
  sim.earReport(v, shooter, Math.hypot(v.x - shooter.x, v.y - shooter.y), 1);   // the shot, heard as it is fired
  Object.assign(p, { px: s.px, py: s.py, pz: s.pz, vx: s.vx, vy: s.vy, vz: s.vz, x: s.x, y: s.py });
  sim.time = s.t;
  sim.crackHeard(v, shooter, p);                 // its crack, as it passes
  if (!v.memory || v.memory.how !== 'crack') continue;
  const crackPlace = { x: v.memory.x, y: v.memory.y };
  for (let i = 0; i < 120; i++) { sim.time += dt; E.runPhase(sim, 'end', dt); }
  kept = v.memory && v.memory.how === 'crack' && v.memory.x === crackPlace.x && v.memory.y === crackPlace.y;
}
ok(kept === true, 'a man who turned to the crack keeps the crack\'s place when the same round\'s report arrives');

/* he turns to it (senses.js attend, the startle look) when the sound gets to him, not before */
{
  sim.step(dt);                                  // the senses go on every man at his first step
  fresh(300, .6); v._stim = null; sim._earsDue = [];
  const t0 = sim.time;
  sim.earReport(v, shooter, 300, 1);
  let turned = null;
  for (let k = 0; k <= 90 && turned === null; k++) {
    if (k) { sim.time = t0 + k * dt; E.runPhase(sim, 'end', dt); }
    sim.attend(v);
    if (v._lookKind === 'startle') turned = sim.time - t0;
  }
  ok(turned != null && Math.abs(turned - 300 / EAR.c) <= dt * 1.01, `a man 300 m off turns to the shot ${turned == null ? 'never' : turned.toFixed(3) + ' s'} after it (sound: ${(300 / EAR.c).toFixed(3)} s)`);
}

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);

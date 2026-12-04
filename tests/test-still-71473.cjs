/* Still 7.147.3: a man standing still turns his trunk only as far as his neck needs to look at what holds his attention,
   measured from the way he was asked to face (senses.js bodyWant). Measured from his trunk, the turn took him out of the
   rule and he turned back, five times a second. Shape and direction:
   - the trunk's target does not depend on where the trunk is, and leaves the head six tenths of the neck to turn
   - an engineer filling sandbags holds his trunk still, turning back on itself a few times a minute at most, where it did over a hundred
   node tests/test-still-71473.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, dt = 1 / 30;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

S.settings = { squads: 2, mapSize: 600, mode: 'economy', aftermath: false };
const s = new S(741);
for (let i = 0; i < 10; i++) s.step(dt);

/* the rule alone: a man standing, asked to face -1.59, his eyes drawn to -2.61 */
const u = s.units.find((v) => v.alive && v.team === 0 && v.posture !== 'prone');
const keep = { seen: u.seen, aimTarget: u.aimTarget, turnUntil: u._turnUntil };
u.seen = []; u.aimTarget = null; u._turnUntil = 0; u._wish = -1.59; u._bodyLook = -2.61;
const wants = [-1.59, -1.77, -2.2, -2.61].map((f) => { u.facing = f; return s.bodyWant(u, false, 0); });
ok(wants.every((w) => Math.abs(wrap(w - wants[0])) < 1e-9), `one target wherever the trunk is (${wants.map((w) => w.toFixed(3)).join(', ')})`);
ok(Math.abs(Math.abs(wrap(-2.61 - wants[0])) - 1.4 * 0.6) < 1e-6, `it leaves the head 0.84 rad to turn (${Math.abs(wrap(-2.61 - wants[0])).toFixed(3)})`);
u._bodyLook = -1.9; u.facing = -1.59;
ok(Math.abs(wrap(s.bodyWant(u, false, 0) + 1.59)) < 1e-9, 'eyes within reach of the neck: the trunk stays as asked');
Object.assign(u, { seen: keep.seen, aimTarget: keep.aimTarget, _turnUntil: keep.turnUntil });

/* the engineers at their hasty cover: a quiet section told to defend, the enemy withdrawn (aftermath.js's way) */
for (const v of s.units) if (v.team === 1) { v.alive = false; v.withdrawnOff = true; v.editorRemoved = true; v.path = []; }
for (const v of s.vehicles || []) if (v.team === 1) { v.departed = true; v.editorRemoved = true; v.withdrawnOff = true; v.path = []; }
for (const key of new Set(s.units.filter((v) => v.team === 0 && v.alive && v.squad != null).map((v) => v.squad))) {
  const men = s.units.filter((v) => v.squad === key && v.alive);
  s.giveSectionTask(key, { type: 'DEFEND', at: { x: men.reduce((a, v) => a + v.x, 0) / men.length, y: men.reduce((a, v) => a + v.y, 0) / men.length }, id: 't' + key });
}
const last = {}, sign = {};
let rev = 0, t = 0;
for (let i = 0; i < 30 * 120; i++) {
  s.step(dt); if (s.result) { s.result = null; s.endReason = null; }
  for (const v of s.units) {
    if (!v.alive || !/^Filling sandbag/.test(v.intent || '')) { delete last[v.id]; continue; }
    if (last[v.id] != null) {
      const d = wrap(v.facing - last[v.id]), sg = Math.abs(d) > 1e-4 ? Math.sign(d) : 0;
      if (sg && sign[v.id] && sg !== sign[v.id]) rev++;
      if (sg) sign[v.id] = sg;
      t += dt;
    }
    last[v.id] = v.facing;
  }
}
ok(t > 60, `engineers filled sandbags (${(t / 60).toFixed(1)} man-minutes)`);
ok(rev / Math.max(t / 60, 1e-9) < 5, `filling, the trunk turns back on itself under five times a minute (${(rev / Math.max(t / 60, 1e-9)).toFixed(2)})`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);

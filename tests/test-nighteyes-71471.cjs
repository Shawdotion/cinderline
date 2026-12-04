/* Night eyes 7.147.1: a unit on the war map sees in the dark. war-combat.js's sight table named `night` twice
   (night:220, then night:.65 after town:.65), an object keeps the later, and so a unit saw 0.65 m from ten at night to
   four. Shape and direction, a few seconds:
   - the table's night is the night range in metres, a couple of hundred as the file's header says, and the range at
     01:00 in clear weather is that, falling from the day's 900 m through dusk
   - in a war's first night (22:00 to 04:00) men on the ground see enemies across open ground: further apart than a
     metre, which 7.147's 0.65 m could never reach
   node tests/test-nighteyes-71471.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const W = globalThis.CinderWar;

ok(W.SEE.night >= 100 && W.SEE.night <= 400, `the night range is a couple of hundred metres (${W.SEE.night})`);
const war = W.newWar({ seed: 4041, size: 'small', scale: 'light' });
war.weather = { kind: 'CLEAR' };
const plain = war.units.find((u) => !(W.KINDS[u.kind].sight > 1 || W.KINDS[u.kind].sight < 1)) || war.units[0];
const at = (m) => { const t = war.time; war.time = m; const r = W.sightRange(war, plain); war.time = t; return r; };
const r1 = at(60), r21 = at(21 * 60), r12 = at(12 * 60);
ok(r1 >= 100 && r1 < r21 && r21 < r12, `seeing falls from noon through dusk to night (${r12.toFixed(0)} m, ${r21.toFixed(0)} m, ${r1.toFixed(0)} m)`);

/* the first night of a war, minute by minute: a sighting is a contact put on a side's picture by a man on the ground */
const w = W.newWar({ seed: 4041, size: 'small', scale: 'light' });
const ground = new Set(w.units.map((u) => u.id).concat(w.structures.map((s) => s.id)));
const last = [{}, {}];
let far = 0, near = 0, threw = null;
try {
  while (w.time < 1440 + 4 * 60) {
    const night = (w.time % 1440) >= 22 * 60 || (w.time % 1440) < 4 * 60;
    W.step(w, 1);
    for (const t of [0, 1]) {
      const C = w.picture[t].contacts;
      for (const id in C) {
        const c = C[id];
        if (last[t][id] === c.t) continue;
        last[t][id] = c.t;                                   // every minute, day or night: only a fresh sighting counts
        if (!night || !ground.has(c.by)) continue;
        const o = w.units.find((u) => u.id === c.by) || w.structures.find((s) => s.id === c.by);
        if (o && Math.hypot(o.x - c.x, o.y - c.y) > 1) far++; else near++;
      }
    }
  }
} catch (e) { threw = e; }
ok(!threw, 'a war runs through its first night' + (threw ? ': ' + threw.message : ''));
ok(far > 0, `in the dark, men on the ground see enemies more than a metre away (${far} such sightings, ${near} closer)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);

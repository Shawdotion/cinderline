/* Eye level 7.98: a hull's eye over the grass, the corn and the leaves is its own roof, not the ground counted twice
   (battlefield.js zBase, S.hullEyeModel; trees.js foliageSee, sward.js swardSee, stands.js). Shape and direction only.
   node tests/test-eyelevel-798.cjs   (TREE=<dir> for another tree; under a minute) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HE = S.hullEyeModel;
/* (Vision points 7.99) this is the roof's eye of 7.98, which a hull without vision points still looks from: with them on,
   a hull's eye over the grass is the point that sees (test-vision-799.cjs) */
if (S.visionModel) S.visionModel.on = false;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
/* the motorway's ground, 15 to 60 m up, in July grass */
S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 2000,
  armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 7, groundPlace: 'motorway', traffic: 'none' };
const s = new S(5); for (let i = 0; i < 30; i++) s.step(1 / 30);
const run = (k) => { for (let i = 0; i < k; i++) s.step(1 / 30); };
/* Two men lying in grass over their tops: one on ground 15 m up and more with a hull 200 m off on level ground, the
   ground under the line within a metre of his all the way (so only the eye's height decides); and one at the foot of a
   rise, a hull 150 to 300 m off and 15 m and more above him, nothing in the way and the last quarter before him level, so
   the line comes down onto the grass from above (along a slope as steep as the line it runs as low over the grass as
   from level ground, and sees as little: that is right, and says nothing here). */
const grass = (x, y) => { const g = s.swardAt(x, y); return g ? g.height : 0; };
/* the hull stands on open ground: nothing within 6 m it could climb onto (a hedge's bank puts its datum 1.7 m up) */
const room = (x, y) => !s.objects.some((o) => o.hp > 0 && Math.abs(o.x - x) < 6 + o.w / 2 && Math.abs(o.y - y) < 6 + o.d / 2);
/* and, on level ground, only grass between them: no structure (a hedge, its bank, a wall, a trunk) within 2 m of the line */
const open = (x, y, hx, hy) => { const dx = x - hx, dy = y - hy, l2 = dx * dx + dy * dy;
  return !s.objects.some((o) => { if (!(o.hp > 0)) return false; const t = Math.max(0, Math.min(1, ((o.x - hx) * dx + (o.y - hy) * dy) / l2));
    return Math.hypot(hx + dx * t - o.x, hy + dy * t - o.y) < 2 + Math.max(o.w, o.d) / 2; }); };
const find = (ok) => {
  for (let y = 300; y < 1700; y += 23) for (let x = 300; x < 1700; x += 23) {
    if (grass(x, y) < 0.55) continue;
    for (const r of [200, 150, 250, 300]) for (let a = 0; a < 6.28; a += 0.13) {
      const hx = x + Math.cos(a) * r, hy = y + Math.sin(a) * r;
      if (ok(x, y, s.heightAt(x, y), hx, hy, s.heightAt(hx, hy), r) && room(hx, hy)) return { man: { x, y, posture: 'prone' }, hull: { x: hx, y: hy } };
    }
  }
  return null;
};
/* the ground along the line from the hull (t = 0) to the man (t = 1) */
const along = (x, y, hx, hy, f) => { for (let t = 0.05; t < 1; t += 0.05) if (!f(s.heightAt(hx + (x - hx) * t, hy + (y - hy) * t), t)) return false; return true; };
const L = find((x, y, gm, hx, hy, gh, r) => r === 200 && gm > 15 && Math.abs(gh - gm) < 0.5 && along(x, y, hx, hy, (z) => Math.abs(z - gm) <= 1) && open(x, y, hx, hy));
const R = find((x, y, gm, hx, hy, gh) => gh - gm > 15 && along(x, y, hx, hy, (z, t) => z <= gh + (gm - gh) * t + 0.5 && (t < 0.75 || Math.abs(z - gm) <= 1)));
assert(L && R, 'this ground has no man in tall grass ' + (L ? 'at the foot of a rise' : 'on level ground high up'));
const hullAt = (p, m) => { const v = s.makeVehicle(0, 'tank', { x: p.x, y: p.y, angle: Math.atan2(m.y - p.y, m.x - p.x) }, 'eye'); v.path = []; return v; };
const A = hullAt(L.hull, L.man), B = hullAt(R.hull, R.man); run(45);
const seen = (v, m, on) => { HE.on = on; try { return s.swardSee(v, m); } finally { HE.on = true; } };

test('On level ground high up the grass hides a man lying 200 m from a hull; with the ground counted twice it did not', () => {
  assert(A._ch && s.heightAt(A.x, A.y) > 15, 'the hull is not a chassis hull on raised ground');
  assert.equal(s.zBase(A), 0, 'a chassis hull\'s z is counted from the ground');
  assert.equal(s.zBase(L.man), s.heightAt(L.man.x, L.man.y), 'a man\'s z is not counted from the ground');
  const on = seen(A, L.man, true), off = seen(A, L.man, false);
  assert(on < 0.05, 'the grass let the hull see ' + on.toFixed(3) + ' of him');
  assert(off > on + 0.1, 'switched off the hull saw ' + off.toFixed(3) + ' of him, switched on ' + on.toFixed(3));
});

test('From a rise above him a hull still sees down into the grass, more than from level ground', () => {
  const up = seen(B, R.man, true), lv = seen(A, L.man, true);
  assert(up > 0.02 && up > lv, 'from ' + (s.heightAt(B.x, B.y) - s.heightAt(R.man.x, R.man.y)).toFixed(1) + ' m above him the hull saw ' + up.toFixed(3) + ', from level ground ' + lv.toFixed(3));
});

console.log(n + ' passed');

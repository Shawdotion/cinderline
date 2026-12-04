/* The statues 7.90: the country's public art (statues.ts): a city's great statue where it is seen most, a figure on every
   town's square, bronze as a cast shell, each part drawn inside its own box. Shape and direction, not numbers.
   node tests/test-statues-790.cjs   (TREE=<dir> for another tree; about a minute) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const BG = require(path.join(TREE, 'box-geom.js'));
const S = CinderSim.Simulation, W = CinderWar, SM = W.statueModel, MT = CinderMaterials;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

test('Each city the motorway passes has its great statue where its head sees the most of the city\'s roads: no free ground 50 m round it sees more', () => {
  for (const seed of [2, 7]) {
    const map = W.mapOf(W.skirmishWorld(seed)), A = W.artOf(map);
    assert(A && A.great.length >= 2, 'world ' + seed + ': ' + (A ? A.great.length : 0) + ' great statues');
    for (const g of A.great) {
      assert(g.seen > 0.5 * g.of, g.city + ' sees ' + g.seen + ' of ' + g.of);
      const H = g.plinth + g.h, pts = [];
      /* the score at a neighbour, as the site was scored: the same road points */
      const M = W.motorwayOf(map), ring = W.ringsOf(map).find((r) => r.city === g.city), t = map.towns.find((o) => o.name === g.city);
      const add = (line, s, z, only) => { for (let q = 0, i = 0; q <= s[s.length - 1]; q += SM.every) { while (i + 1 < s.length - 1 && s[i + 1] < q) i++; const f = (q - s[i]) / ((s[i + 1] - s[i]) || 1), x = line[i][0] + (line[i + 1][0] - line[i][0]) * f, y = line[i][1] + (line[i + 1][1] - line[i][1]) * f; if (only && Math.hypot(x - t.x, y - t.y) > SM.great.reach[1] + 800) continue; pts.push([x, y, z[i] + (z[i + 1] - z[i]) * f + SM.eye]); } };
      if (ring) add(ring.line, ring.s, ring.z, false); add(M.line, M.s, M.z, true);
      const seen = (h, p) => { const d = Math.hypot(p[0] - h[0], p[1] - h[1]), k = Math.max(2, Math.ceil(d / SM.step)); for (let j = 1; j < k; j++) { const u = j / k; if (map.hAt(h[0] + (p[0] - h[0]) * u, h[1] + (p[1] - h[1]) * u) >= h[2] + (p[2] - h[2]) * u) return false; } return true; };
      const score = (x, y) => { const h = [x, y, map.hAt(x, y) + H]; let c = 0; for (const p of pts) if (seen(h, p)) c++; return c; };
      assert.equal(score(g.x, g.y), g.seen, g.city + ': its own score');
      for (const [dx, dy] of [[50, 0], [-50, 0], [0, 50], [0, -50]]) {
        const x = g.x + dx, y = g.y + dy, d = Math.hypot(x - t.x, y - t.y);
        if (d < SM.great.reach[0] || d > SM.great.reach[1]) continue;
        assert(score(x, y) <= g.seen, g.city + ': ' + dx + ',' + dy + ' sees ' + score(x, y) + ' > ' + g.seen);
      }
    }
  }
});

S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 3000, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
  environment: 'woodland', fires: 'off', drones: 0, squads: 1, armour: 'none', transport: 'none', fireSupport: 'none', groundPlace: 'ring', atlas: null, traffic: 'none' };
const s = new S(2), parts = s.objects.filter((o) => o && o.shape === 'statue');
test('In the battle a statue is a stone plinth and a bronze figure standing on it, level whatever the ground, and nothing else on its site', () => {
  const great = parts.filter((o) => o.statueOf), plinth = great.find((o) => o.part === 'plinth'), body = great.find((o) => o.part === 'body'), head = great.find((o) => o.part === 'head');
  assert(plinth && body && head, 'parts: ' + great.map((o) => o.part).join(', '));
  assert.equal(plinth.material, 'stone'); assert.equal(body.material, 'bronze');
  const top = (o) => s.heightAt(o.x, o.y) + (o.z || 0) + o.h, foot = (o) => s.heightAt(o.x, o.y) + (o.z || 0);
  assert(Math.abs(foot(body) - top(plinth)) < 0.05, 'the figure stands ' + (foot(body) - top(plinth)).toFixed(2) + ' m off its plinth');
  assert(Math.abs(foot(head) - top(body)) < 0.05, 'its head ' + (foot(head) - top(body)).toFixed(2) + ' m off its shoulders');
  for (const o of great.filter((q) => q.part === 'holds')) assert(foot(o) >= top(plinth) - 0.05, 'what it holds is below its plinth');
  const near = s.objects.filter((o) => o && o.shape !== 'statue' && Math.hypot(o.x - plinth.x, o.y - plinth.y) < plinth.w / 2 + 3 + Math.max(o.w || 0, o.d || 0) / 2);
  assert.equal(near.length, 0, 'on its site: ' + near.map((o) => o.fixture || o.material).join(', '));
});
test('A town\'s square has its figure where the plain monument stood', () => {
  const sq = parts.filter((o) => !o.statueOf && o.part === 'plinth');
  assert(sq.length >= 1, 'no figure on a square');
  assert.equal(s.objects.filter((o) => o && o.fixture === 'monument').length, 0, 'a monument is left');
  assert(SM.subjects.includes(sq[0].subject), 'subject ' + sq[0].subject);
});
test('Bronze is a cast shell: a rifle round spends more in one of its faces than it has; each part is drawn as what it is, inside its box', () => {
  const m = MT.row('bronze');
  assert(m.name === 'bronze' && m.build === 'sheet', 'bronze ' + m.name + ' ' + m.build);
  const spent = MT.perMetre(m) * MT.through({ material: 'bronze' }, m, { axis: 'x' });
  assert(spent > MT.model.rifleJ, 'one face takes ' + spent + ' J of a rifle round\'s ' + MT.model.rifleJ);
  for (const o of parts) {
    const b = { x: o.x, y: o.y, z: s.heightAt(o.x, o.y) + (o.z || 0), w: o.w, d: o.d, h: o.h }, r = BG.parts(o, b, 0, { look: true });
    assert.equal(r.kind, 'shape', o.part + ' drawn as ' + r.kind);
    for (const p of r.parts) for (const q of p.p || [[p.x0, p.y0, p.z0], [p.x1, p.y1, p.z1]])
      assert(q[0] >= b.x - b.w / 2 - 1e-6 && q[0] <= b.x + b.w / 2 + 1e-6 && q[1] >= b.y - b.d / 2 - 1e-6 && q[1] <= b.y + b.d / 2 + 1e-6 && q[2] >= b.z - 1e-6 && q[2] <= b.z + b.h + 1e-6, o.part + ' drawn outside its box');
  }
});
console.log(n + ' passed');

/* Verges 7.147.8: a made road's ditch is dug to the road's class (battlefield.ts RB.drain inner / outer / bottom, read by
   drainShape from the verge): a lane's narrow and 1 in 1.5, a road's 1 in 2, a main road's 1 in 3 to the road. Before,
   every road's was 1 in 1 to the road.
   - the shapes by class: each flatter than the old 1 in 1, the wider road the flatter; switched off, the old shape
   - the ground a battle lays: beside a lane its road-side face falls at the class's slope, not the old one

   Shape and direction, not golden numbers.
   node tests/test-verges-71478.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RB = S.roadBeds, D = RB.drain;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

test('The ditch by class: a lane steeper than a road, a road than a main road, all flatter than 1 in 1; off, the old', () => {
  const [lane, road, main] = D.verge.map(v => RB.drainShape(v));
  assert(lane[0] < 1 && road[0] < lane[0] && main[0] < road[0], 'road sides ' + [lane[0], road[0], main[0]]);
  assert(main[0] <= 1 / 3 + 1e-9, 'a main road\'s ditch is not one a vehicle comes back out of: ' + main[0]);
  assert(lane[2] <= road[2] && road[2] <= main[2], 'bottoms ' + [lane[2], road[2], main[2]]);
  const mid = RB.drainShape((D.verge[0] + D.verge[1]) / 2)[0];
  assert(mid < lane[0] && mid > road[0], 'between two classes\' verges the shape steps: ' + mid);
  D.byClass = false;
  try { assert.deepEqual(RB.drainShape(D.verge[2]), D.old, 'switched off, not the old shape'); } finally { D.byClass = true; }
});

/* the steepest road-side fall from the verge's edge into the ditch, beside the battle's lanes (clean sections only:
   no wall, no other road near, the country not below the ditch) */
function face(byClass) {
  D.byClass = byClass;
  try {
    S.settings = { mode: 'battle', mapSize: 240, environment: 'winter' };
    const s = new S(1); s.heightAt(1, 1);
    const out = [];
    for (const r of s.roads) {
      const dn = RB.drainOf(s, r);
      if (!dn || r.width >= 5) continue;
      const hw = r.width / 2, [dr, vw] = dn, sh = RB.drainShape(vw), d1 = vw + (dr - D.vfall * vw) / sh[0];
      for (let i = 0; i + 1 < r.points.length; i++) for (const f of [.3, .5, .7]) {
        const a = r.points[i], b = r.points[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 30) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, cx = a[0] + (b[0] - a[0]) * f, cy = a[1] + (b[1] - a[1]) * f;
        if (cx < 12 || cy < 12 || cx > s.map.w - 12 || cy > s.map.h - 12) continue;
        if (s.roads.some(q => q !== r && q.points.some(p => Math.hypot(p[0] - cx, p[1] - cy) < 25))) continue;
        for (const side of [-1, 1]) {
          const at = d => s.heightAt(cx - uy * side * (hw + d), cy + ux * side * (hw + d));
          if (s.buildings.some(B => Math.hypot(B.x - cx, B.y - cy) < Math.max(B.w, B.d) / 2 + 10)) continue;
          if (at(0) - at(d1 + .1) < dr - .1) continue;          // not dug its full depth here
          let m = 0; for (let d = vw + .25; d <= d1 - .25; d += .25) m = Math.max(m, (at(d - .25) - at(d)) / .25);
          out.push(m);
        }
      }
    }
    out.sort((x, y) => x - y);
    return { n: out.length, median: out[out.length >> 1] };
  } finally { D.byClass = true; }
}
test('Beside a lane the battle\'s ground falls into the ditch at 1 in 1.5, where it fell at 1 in 1', () => {
  const was = face(false), now = face(true), want = RB.drainShape(D.verge[0])[0];
  assert(now.n >= 6 && was.n >= 6, 'too few clean sections: ' + was.n + ', ' + now.n);
  assert(Math.abs(was.median - 1) < .2, 'the old face is not 1 in 1: ' + was.median.toFixed(2));
  assert(Math.abs(now.median - want) < .15 && now.median < was.median - .2, 'the lane\'s face falls ' + now.median.toFixed(2) + ' in 1, want ' + want.toFixed(2));
  console.log('  ' + now.n + ' sections: the steepest fall into the ditch ' + was.median.toFixed(2) + ' in 1 before, ' + now.median.toFixed(2) + ' now');
});
console.log(n + ' passed');

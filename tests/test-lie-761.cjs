/* Lie of the land 7.61: the ground at a man's scale, from its causes. Shape and direction.
   node tests/test-lie-761.cjs   (TREE=<dir> for another tree; about 20 s)
   - a made road drains: its verge falls to a ditch the country's depth under its edge; a street with a pavement and a
     track have none
   - water runs downhill: every drain led off falls along the country's fall and ends where water can go; a hedge's
     ditch keeps to one side of its bank, and each network of field ditches is let out once
   - the chance ditch lines are gone and the town is where it was (their draws are still made)
   - furrows by crop and date: ploughed lands crowned with dead furrows between, roots in ridges; the sight march over a
     field finds the furrowed ground where a fine walk of heightAt finds it
   - the cover search is offered a road ditch's bottom, which is lower than the road
   - hulls and loose things on the dug ground (starts, a carrier, heaps of sacks, a junction's corner)
   - the small ground drawn by its size on the screen: none of it fine with a 1.3 km map in view, fine close by */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RB = S.roadBeds, LIE = S.lieModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
const make = (set, seed) => { S.settings = set; const s = new S(seed); s.heightAt(1, 1); return s; };
const town = { mode: 'battle', mapSize: 240, environment: 'winter' };
const country = st => ({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', environment: 'woodland', mode: 'skirmish', mapSize: 360, squads: 4, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, ...st });

test('A made road drains: a verge falling to a ditch the country\'s depth under its edge; none by a pavement or a track', () => {
  const s = make(town, 1), r = s.roads.find(q => !q.track), dn = RB.drainOf(s, r), hw = (r.width || 4) / 2, p = r.points;
  assert(dn && dn[0] > .5 && dn[0] < 1.3, 'no drain for a made road: ' + JSON.stringify(dn));
  const D = RB.drain, sh = RB.drainShape(dn[1]), d1 = dn[1] + (dn[0] - D.vfall * dn[1]) / sh[0], dc = d1 + sh[2] / 2;
  let n = 0, worst = 0; const errs = [];
  for (const rr of s.roads.filter(q => !q.track && RB.drainOf(s, q) && RB.drainOf(s, q)[0] === dn[0])) for (const f of [.15, .3, .45, .6, .75, .9]) {
    const p = rr.points, hw = (rr.width || 4) / 2, L = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), ux = (p[1][0] - p[0][0]) / L, uy = (p[1][1] - p[0][1]) / L, cx = p[0][0] + ux * L * f, cy = p[0][1] + uy * L * f;
    if (cx < 8 || cy < 8 || cx > s.map.w - 8 || cy > s.map.h - 8) continue;
    /* not in a junction's mouth, whose ditches are piped (RB.drain.mouth from any other made road's carriageway) */
    if (s.roads.some(q => q !== rr && !q.track && q.points.some((a, i) => i + 1 < q.points.length && (() => { const b = q.points[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((cx - a[0]) * dx + (cy - a[1]) * dy) / l2)); return Math.hypot(a[0] + dx * t - cx, a[1] + dy * t - cy) - (q.width || 4) / 2 < D.mouth + hw + 4; })()))) continue;
    for (const side of [-1, 1]) {
      const at = d => s.heightAt(cx - uy * side * (hw + d), cy + ux * side * (hw + d)), edge = at(0);
      const bottom = at(dc), wx = cx - uy * side * (hw + 3), wy = cy + ux * side * (hw + 3);
      /* a clean section: no wall within 6 m (a frontage is culverted) and the country beyond not below the ditch's
         bottom (a road on a bank sheds its water down the bank) */
      if (s.buildings.some(B => Math.max(0, Math.abs(wx - B.x) - B.w / 2) ** 2 + Math.max(0, Math.abs(wy - B.y) - B.d / 2) ** 2 < 36)) continue;
      if (at(7) < edge - dn[0] + .35) continue;
      if (edge - bottom < .3) continue;                 // a junction's mouth: the cross road's carriageway (n below keeps count)
      n++;
      assert(Math.abs((edge - at(dn[1])) - D.vfall * dn[1]) < .03, 'the verge does not fall 1 in 25 at ' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' side ' + side + ': ' + (edge - at(dn[1])).toFixed(3) + ', bottom ' + (edge - bottom).toFixed(3));
      errs.push(Math.abs(edge - bottom - dn[0]));
    }
  }
  assert(n >= 6, 'too few sections with a ditch: ' + n);
  /* a hollow of the small ground in a ditch, or a grip meeting it, deepens it there: judged over all the sections */
  errs.sort((a, b) => a - b); worst = errs[errs.length >> 1];
  assert(worst < .03 && errs.filter(e => e < .08).length >= .75 * errs.length, 'ditch bottoms off their depth: median ' + worst.toFixed(3) + ' m, ' + errs.filter(e => e < .08).length + ' of ' + errs.length + ' within 8 cm');
  assert.equal(RB.drainOf(s, { ...r, pave: 1.5 }), null, 'a street with a pavement has an open ditch');
  assert.equal(RB.drainOf(s, { ...r, track: true }), null, 'a track has a ditch');
  console.log('  ' + n + ' sections: ditch ' + dn[0].toFixed(2) + ' m under the edge, verge ' + dn[1] + ' m; median ' + (worst * 100).toFixed(1) + ' cm off');
});

test('Water runs downhill: drains fall along the country and end where water goes; a hedge\'s ditch keeps one side; one way out a network', () => {
  const s = make(country({ country: 'HEDGEROWS' }), 2), G = S.lieFall(s), L = s.lie;
  assert(L && L.drains.length > 20, 'no drains laid');
  const zAt = (x, y) => G.zf[Math.min(G.ny - 1, Math.max(0, Math.round(y / G.c))) * G.nx + Math.min(G.nx - 1, Math.max(0, Math.round(x / G.c)))];
  const out = L.drains.filter(d => d.kind === 'outfall' || d.kind === 'drain');
  assert(out.length > 0, 'no water led away');
  for (const d of out) {
    const a = d.pts[0], b = d.pts[d.pts.length - 1];
    assert(zAt(a[0], a[1]) >= zAt(b[0], b[1]) - 1e-6, 'a drain climbs: ' + JSON.stringify([a, b]));
    assert(['outlet', 'pond', 'ditch', 'soak', 'sink', 'wall', 'long'].includes(d.end), 'a drain ends nowhere: ' + d.end);
  }
  const banks = L.drains.filter(d => d.kind === 'bank');
  assert(banks.length > 50, 'the banks have no ditches');
  /* each bank line's pieces all on one side of it */
  const side = new Map();
  for (const o of s.objects.filter(o => o.fixture === 'bank')) {
    const along = o.w >= o.d, key = (along ? 'h' : 'v') + Math.round((along ? o.y : o.x) * 2);
    const near = banks.find(d => Math.abs((d.pts[0][0] + d.pts[1][0]) / 2 - o.x) < (along ? o.w / 2 + .1 : 3) && Math.abs((d.pts[0][1] + d.pts[1][1]) / 2 - o.y) < (along ? 3 : o.d / 2 + .1));
    if (!near) continue;
    const sd = Math.sign(along ? (near.pts[0][1] - o.y) : (near.pts[0][0] - o.x)), was = side.get(key);
    if (was === undefined) side.set(key, sd); else assert.equal(sd, was, 'a hedge\'s ditch changes side along it');
  }
  assert(out.length < side.size, out.length + ' ways out for ' + side.size + ' hedge lines: not one a network');
  console.log('  ' + banks.length + ' bank ditches on ' + side.size + ' hedge lines, ' + out.length + ' ways out: ' + JSON.stringify(out.reduce((m, d) => (m[d.end] = (m[d.end] || 0) + 1, m), {})));
});

test('The chance ditch lines are gone, the town is where it was, and nothing stands over the ground dug since', () => {
  /* two towns: the test's own, and the lit town of test-senses-27, whose making read the chance ditches' ground (a house
     goes only where the ground is flat enough) and went another way when they were left out */
  const lit = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'barren', squads: 3, scenario: 'none', compactLayout: '', mapSize: 180, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', power: 3, grid: 'intact' };
  for (const [set, seed] of [[town, 1], [lit, 4242]]) {
    const on = make(set, seed); LIE.on = false;
    let off; try { off = make(set, seed); } finally { LIE.on = true; }
    assert.equal(on.relief.filter(p => p.micro === 'chance').length, 0, 'chance ditches are still laid');
    assert(off.relief.filter(p => p.micro === 'chance').length > 50, 'switched off, the old ditches are not there');
    assert.deepEqual(on.buildings.map(b => [b.x, b.y, b.w, b.d]), off.buildings.map(b => [b.x, b.y, b.w, b.d]), 'the town moved');
    /* every structure the making put down is there, of its kind, in its place (a run the seal stepped again over a new
       ditch is a panel of itself: its pieces lie within it) */
    let moved = 0;
    for (let i = 0; i < off.objects.length; i++) { const a = off.objects[i], b = on.objects[i];
      if (!b || b.material !== a.material) { moved++; continue; }
      if (b.panelOf == null && a.panelOf == null && (Math.abs(b.x - a.x) > .01 || Math.abs(b.y - a.y) > .01)) moved++; }
    assert.equal(moved, 0, 'seed ' + seed + ': ' + moved + ' of ' + off.objects.length + ' structures are not where they were');
    /* the seal stood everything on the ground as it now is: no footing over daylight (read as the seal reads it: a wall
       round a weapon pit stands on its lip, test-footing-601) */
    let worst = 0;
    for (const o of on.objects) { if (o._sc !== 1) continue; const b = on.worldBox(o), inHole = on.groundBeforeCuts(o.x, o.y) - on.heightAt(o.x, o.y) > S.seatModel.rules.inHole;
      for (let y = b.y - b.d / 2; y <= b.y + b.d / 2 + 1e-9; y += .25) for (let x = b.x - b.w / 2; x <= b.x + b.w / 2 + 1e-9; x += .25) worst = Math.max(worst, b.z - (inHole ? on.heightAt(x, y) : on.groundBeforeCuts(x, y))); }
    assert(worst <= .01, 'seed ' + seed + ': a footing stands ' + worst.toFixed(3) + ' m over the ground under it');
    console.log('  seed ' + seed + ': ' + off.objects.length + ' structures where they were; ' + LIE.stats.lifted + ' chance dips lifted; sealed again in ' + LIE.stats.resealMs + ' ms');
  }
});

test('Furrows by crop and date, in the battle\'s ground; the sight march finds them as a fine walk does', () => {
  const s9 = make(country({ country: 'TREE BELTS', season: 9 }), 2), s7 = make(country({ country: 'TREE BELTS', season: 7 }), 2);
  const pl = (s9.lieFields || []).find(f => f.state === 'ploughed'), rd = (s7.lieFields || []).find(f => f.state === 'ridged');
  assert(pl, 'no field is ploughed in September: ' + (s9.lieFields || []).map(f => f.crop + ':' + f.state));
  assert(rd, 'no roots stand in ridges in July: ' + (s7.lieFields || []).map(f => f.crop + ':' + f.state));
  const across = (s, f, step, n) => { const b = f.box, ay = f.along === 'y', cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, out = []; for (let k = 0; k < n; k++) { const u = 4 + k * step; out.push(S.lieFurrowAt(s, ay ? b[0] + u : cx, ay ? cy : b[1] + u)); } return out; };
  const P = across(s9, pl, .1, 400), R = across(s7, rd, .05, 80);
  assert(Math.min(...P) < -.18 && Math.max(...P) > .06 && Math.max(...P) < .09, 'the lands: ' + Math.min(...P).toFixed(3) + ' to ' + Math.max(...P).toFixed(3));
  assert(Math.min(...R) < -.09 && Math.max(...R) > .09, 'the ridges: ' + Math.min(...R).toFixed(3) + ' to ' + Math.max(...R).toFixed(3));
  /* low lines across the ploughed field: groundHit against a walk of heightAt every 2 cm */
  const b = pl.box, ay = pl.along === 'y'; let q = 5, n = 0, hits = 0, worst = 0;
  const rnd = () => { q = (1664525 * q + 1013904223) >>> 0; return q / 4294967296; };
  for (let k = 0; k < 120; k++) {
    const t0 = .1 + rnd() * .3, t1 = .6 + rnd() * .3, c = .2 + rnd() * .6;
    const A = ay ? [b[0] + (b[2] - b[0]) * t0, b[1] + (b[3] - b[1]) * c] : [b[0] + (b[2] - b[0]) * c, b[1] + (b[3] - b[1]) * t0];
    const B = ay ? [b[0] + (b[2] - b[0]) * t1, b[1] + (b[3] - b[1]) * (c + (rnd() - .5) * .1)] : [b[0] + (b[2] - b[0]) * (c + (rnd() - .5) * .1), b[1] + (b[3] - b[1]) * t1];
    const a = { x: A[0], y: A[1], z: s9.heightAt(A[0], A[1]) + .12 + rnd() * .2 }, e = { x: B[0], y: B[1], z: s9.heightAt(B[0], B[1]) + .12 + rnd() * .2 };
    const g = s9.groundHit(a, e), L = Math.hypot(e.x - a.x, e.y - a.y), m = Math.ceil(L / .02); let w = null;
    for (let i = 1; i <= m && !w; i++) { const t = i / m; if (a.z + (e.z - a.z) * t <= s9.heightAt(a.x + (e.x - a.x) * t, a.y + (e.y - a.y) * t)) w = { t }; }
    n++; if (w) hits++;
    assert.equal(!!g, !!w, 'the march and a fine walk disagree on a hit (line ' + k + ')');
    if (g) worst = Math.max(worst, Math.abs(g.t - w.t) * L);
  }
  assert(hits > 20 && worst < .3, hits + ' of ' + n + ' lines hit; worst ' + worst.toFixed(3) + ' m');
  console.log('  lands ' + (Math.min(...P) * 100).toFixed(0) + ' to +' + (Math.max(...P) * 100).toFixed(0) + ' cm, ridges +-' + (Math.max(...R) * 100).toFixed(0) + ' cm; ' + hits + ' of ' + n + ' low lines hit, the march within ' + (worst * 100).toFixed(1) + ' cm of the walk');
});

test('The cover search is offered a road ditch\'s bottom, under the road', () => {
  const s = make(town, 1), r = s.roads.find(q => !q.track), p = r.points, c = { x: (p[0][0] + p[1][0]) / 2, y: (p[0][1] + p[1][1]) / 2 };
  const pts = s.coverPointsNear(c, 15).filter(q => q.ditch === 'road');
  assert(pts.length >= 6, 'too few ditch spots offered: ' + pts.length);
  /* each under its own road's edge: the nearest made road's edge square across from it */
  const runs = []; for (const q of s.roads) if (!q.track) for (let i = 0; i + 1 < q.points.length; i++) runs.push([...q.points[i], ...q.points[i + 1], (q.width || 4) / 2]);
  for (const q of pts) {
    let best = null, bd = Infinity;
    for (const [ax, ay, bx, by, hw] of runs) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((q.x - ax) * dx + (q.y - ay) * dy) / l2)), px = ax + dx * t, py = ay + dy * t, d = Math.hypot(q.x - px, q.y - py);
      if (d < bd) { bd = d; best = [px + (q.x - px) / d * hw, py + (q.y - py) / d * hw]; } }
    assert(s.heightAt(q.x, q.y) < s.heightAt(best[0], best[1]) - .35, 'a ditch spot is not under its road\'s edge');
  }
});

test('Hulls and loose things on the dug ground: starts square, a carrier over the road\'s ditch nose first, a heap of sacks asleep, a junction\'s corner graded', () => {
  const run = (s, secs) => { for (let i = 0; i < secs * 30 && !s.result; i++) s.step(1 / 30); return s; };
  const skirmish = (armour, seed) => { const s = make({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'temperate', mode: 'skirmish', mapSize: 240, squads: 4, armour, transport: armour === 'full' ? 'full' : 'none', fireSupport: 'none' }, seed); s.setAutoplay(true); return s; };
  /* the starts the dig left askew are moved to ground the hull stands on square (seed 5: 4 of 12 were not, as built) */
  const a = skirmish('full', 5), askew = a.vehicles.filter(v => !v.air && !a.hullStands(v, v));
  assert(askew.length <= 1, askew.length + ' of ' + a.vehicles.length + ' vehicles start on ground they do not stand on square: ' + askew.map(v => v.id));
  /* One day's battle scene: the carrier sent off the road is away and upright by 25 s (as built it backed 10 s, tail first,
     into the road's ditch and lay there rolled 23 degrees). (Raise 7.124: 25 s, not 20: it crosses a bank between 15 and
     22 s, rolling up to 28 degrees on the way on 7.72, and the battle's men now taking a moment longer to fire put it
     mid-bank at 20 s; at 25 s it is across on both, 24 and 27 m out, rolled 1 degree) */
  const b = run(skirmish('light', 7), 25), c = b.vehicles.find(v => v.id === 'tank');
  const went = Math.hypot(c.x - 22, c.y - 102), roll = Math.abs(c.roll || 0) * 180 / Math.PI;
  assert(went > 10 && roll < 12, 'the carrier is ' + went.toFixed(1) + ' m from its start, rolled ' + roll.toFixed(0) + ' degrees');
  /* a heap of sacks, as a knocked wall leaves them: sixteen dropped in a tight pile settle and stay asleep (as built, two
     heaps of three kept 13 to 14 awake, each woken by the heap's own standing loads as it fell asleep: some 500 wakes in
     20 s; a gun truck that had knocked a wall about cost test-fieldkit-31's battle twice its time that way) */
  const TH = S.thingsModel, dt = 1 / 30;
  let heapAwake = 0, heapWoke = 0;
  for (const seed of [7, 11]) {
    S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
    const h = new S(741);
    h.objects = []; h.buildings = []; h.zones = []; h.relief = []; h._reliefIdx = null; h.rebuildSpatial();
    h.vehicles = []; h.transports = []; h.things = []; h.biome = S.biomes.summer; h.roads = []; h._roadIx = null; h.heightAt = () => 0;
    if (S.chassisGround) S.chassisGround.forget(h);
    let q = seed; const rnd = () => { q = (1664525 * q + 1013904223) >>> 0; return q / 4294967296; };
    const bags = [];
    for (let i = 0; i < 16; i++) bags.push(h.thingAdd('sandbag', { x: 60 + (rnd() - .5) * .9, y: 300 + (rnd() - .5) * .9, z: .08 + i * .09, yaw: rnd() * 6.28, pitch: (rnd() - .5) * .6, roll: (rnd() - .5) * .6 }, { awake: true }));
    const steps = n => { for (let i = 0; i < n; i++) { h.time += dt; h.thingsStep(dt); } };
    steps(15 * 30);
    const w0 = TH.stats.woke;
    for (let k = 0; k < 20 * 30; k++) { steps(1); heapAwake = Math.max(heapAwake, bags.filter(t => !t.asleep).length); }
    heapWoke += TH.stats.woke - w0;
  }
  assert(heapAwake === 0 && heapWoke === 0, 'a settled heap stays awake: ' + heapAwake + ' awake at most, ' + heapWoke + ' wakes in 20 s');
  /* a junction's corner graded level (its ditches piped, the carriageway's own nodes too): no face
     at the edge of its mouth (as built, a corner of the first night's town where a hummock stood had a face of 0.46 m in a
     quarter of a metre, and a patrol car turning there held its wheels to it to the end) */
  S.settings = S.firstNightSettings('standard'); const t = new S(1);
  let face = 0; for (let y = 157.5; y < 160; y += .25) face = Math.max(face, Math.abs(t.heightAt(192.5, y + .25) - t.heightAt(192.5, y)));
  assert(face < .15, 'a face of ' + face.toFixed(2) + ' m in a quarter of a metre at the first night\'s corner');
  console.log('  ' + askew.length + ' start askew; the carrier ' + went.toFixed(0) + ' m off, rolled ' + roll.toFixed(0) + ' degrees; two heaps asleep, no wakes; the corner\'s steepest quarter metre ' + (face * 100).toFixed(0) + ' cm');
});

test('The small ground drawn by its size on the screen: none of it fine with a 1.3 km map in view, the squares close by fine', () => {
  /* the page's renderer headless (gl-stub.cjs, as test-farview-759), in a process of its own: the skirmish of seed 11 on
     1.3 km, the whole map in view, with the choice on and with every fine square fine (GL.fineTerrain.lod), then close */
  /* (in a function: the page's own globals, sim among them, are declared by gl-stub into this process's global scope) */
  const code = `(()=>{const base=${JSON.stringify(TREE + path.sep)};
    const R=require(base+'../tests/gl-stub.cjs').load(base,{mem:false,draw:['gl-core.js','actions.js','ragdoll.js','kit-draw.js','box-geom.js','gl-world.js','gore-fx.js','places-fx.js']});
    const S=CinderSim.Simulation,F=R.GL.fineTerrain;
    S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,environment:'urban',mode:'skirmish',mapSize:1300,squads:2,armour:'none',transport:'none',fireSupport:'none'};
    const sim=new S(11);sim.setAutoplay(true);R.use(sim);for(let i=0;i<5;i++)R.step();
    const view=(z,x,y)=>R.run('zoom='+z+';pan={x:0,y:0};'+(x==null?'':'{const p=project('+x+','+y+');pan={x:W/2-p.x,y:H*.49-p.y};}'));
    const g=R.stats,verts=()=>{R.frame();g.verts=0;g.inst=0;R.frame();return g.verts;};
    view(1);const far=verts(),farDrawn=F.stats.drawn;
    F.lod=false;const all=verts();F.lod=true;
    /* close by where there is fine ground: on the drained road nearest the middle (since 7.71 the middle of this map is a
       track's and a street's, which have no ditch, and nothing there is fine) */
    const cand=[[sim.map.w/2,sim.map.h/2]];
    for(const r of sim.roads){if(r.track||r.pave>0||r.kerb||!r.points)continue;for(let k=0;k<r.points.length;k+=Math.max(1,Math.floor(r.points.length/4))){const p=r.points[k];if(p[0]>40&&p[1]>40&&p[0]<sim.map.w-40&&p[1]<sim.map.h-40)cand.push(p);}}
    cand.sort((a,b)=>Math.hypot(a[0]-sim.map.w/2,a[1]-sim.map.h/2)-Math.hypot(b[0]-sim.map.w/2,b[1]-sim.map.h/2));
    for(let j=1;j<6;j++)for(let i=1;i<6;i++)cand.push([sim.map.w*i/6,sim.map.h*j/6]);
    for(const [cx,cy] of cand.slice(0,12).concat(cand.slice(-25))){view(9,cx,cy);for(let i=0;i<6;i++)R.frame();if(F.stats.drawn>0)break;}
    console.log(JSON.stringify({squares:F.stats.squares,seam:F.stats.seam,far,all,farDrawn,near:F.stats.drawn}));})();`;
  const r = require('node:child_process').spawnSync(process.execPath, ['--max-old-space-size=6000', '-e', code], { cwd: TREE, encoding: 'utf8', maxBuffer: 1 << 26 });
  const line = (r.stdout || '').trim().split('\n').pop();
  let m;
  try { m = JSON.parse(line); } catch (e) { throw new Error('the renderer did not run: ' + (r.stderr || r.stdout || '').slice(-400)); }
  console.log('  ' + m.squares + ' fine squares; whole map in view ' + (m.far / 1e6).toFixed(2) + 'M vertices with the choice, ' + (m.all / 1e6).toFixed(2) + 'M with every fine square fine; close by ' + m.near + ' drawn fine');
  assert(m.squares > 20 && m.seam > 0, 'the battle has fine squares and seams between them');
  assert(m.farDrawn === 0 && m.far < 0.5 * m.all, 'far off the small ground costs nothing: ' + m.farDrawn + ' fine, ' + m.far + ' against ' + m.all);
  assert(m.near > 0, 'close by, the squares in view are drawn fine');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.message)); } }
console.log(tests.length - failed + ' Lie of the land checks passed' + (failed ? ', ' + failed + ' failed' : ''));
process.exit(failed ? 1 : 0);

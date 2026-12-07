/* The meadow 7.62: the grass from a man's eyes denser and further, and the ground under long grass drawn where the eye
   meets the grass. Shape and direction (drawing only: no battle changes).
   - the cells listed for a look keep every cell in view, about a quarter of the rings' squares
   - the rings denser (17 and 4 tufts a square metre to 18 and 46 m, where they were 10 and 2), tips out to 120 m
   - one k: the drawing's grass puts a look out as the battle's own does (sward.js swardLeafAlong, a July meadow)
   - a switched-off whole-number attribute is given whole numbers (WebGL 2 drops the whole draw without: no grass at all)
   - under the one light the meadow's top takes the light its blades take: the mean of a blade's share over every bearing
   node tests/test-meadow-762.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
const src = fs.readFileSync(path.join(TREE, 'ground-life.js'), 'utf8');
/* (Ninth floor 7.146) ground-life.js is built from TypeScript, its types erased to spaces (`const VIEWC     =`), so a
   marker is found allowing spaces before = ( ) and { */
const at = (s, from = 0) => { const re = new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(=|\\[(){])/g, '\\s*$1'), 'g'); re.lastIndex = from; const m = re.exec(src); return m ? m.index : -1; };
const cut = (a, b) => { const i = at(a), j = src.indexOf(b, i); assert(i >= 0 && j > i, 'no ' + a); return src.slice(i, j); };
/* (Edge to edge 7.299) the lister with the picture's own sides: VIEWC, viewCells, viewEdges and groundSpan, which reads
   the renderer's ground (I) only when no span is given */
const G = new Function('I', cut('const VIEWC=', '\n/* a kind') + cut('const RINGS=', ';\n') + ';\n' +
  cut('const MEADOW=', ';\n') + ';\nreturn {VIEWC,viewCells,viewEdges,RINGS,MEADOW};')(null);
const tests = []; const test = (n, f) => tests.push([n, f]);

test('The cells listed for a look keep every tuft in the picture, on a slope and in a lean too; about a quarter of the rings\' squares', () => {
  const { VIEWC, viewCells, viewEdges, RINGS } = G;
  /* the camera as the renderer makes it (gl-world.js povMatrix) */
  const glw = fs.readFileSync(path.join(TREE, 'gl-world.js'), 'utf8'), ci = glw.search(/function\s+camAxes\s*\(/), cj = glw.indexOf('\nfunction povCamera', ci);
  assert(ci >= 0 && cj > ci, 'no camAxes in gl-world.js');
  const { povMatrix } = new Function(glw.slice(ci, cj) + ';return {povMatrix};')();
  /* ground with relief: a slope of up to 25 degrees across the look, bumps over it; its span under a ring read from
     nodes 3 m apart, as the renderer's (the slope is planes between them) */
  const mul = (M, x, y, z) => [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[3] * x + M[7] * y + M[11] * z + M[15], M[2] * x + M[6] * y + M[10] * z + M[14]];
  let dropped = 0, kept = 0, all = 0, seenAll = 0;
  for (let k = 0; k < 60; k++) {
    const yaw = k * 0.731, pitch = -0.7 + (k % 7) * 0.17, roll = ((k % 3) - 1) * 0.17, fov = 0.8 + (k % 5) * 0.12, aspect = 1.4 + (k % 4) * 0.2;
    const tilt = Math.tan((k % 6) * 5 * Math.PI / 180), za = (x, y) => tilt * (y - 80) + 0.6 * Math.sin(x * 0.11) * Math.cos(y * 0.07);
    const s = 3, zn = (x, y) => { const i = Math.floor(x / s), j = Math.floor(y / s), fx = x / s - i, fy = y / s - j;
      return (za(i * s, j * s) * (1 - fx) + za(i * s + s, j * s) * fx) * (1 - fy) + (za(i * s, j * s + s) * (1 - fx) + za(i * s + s, j * s + s) * fx) * fy; };
    const span = (x, y, r) => { let lo = Infinity, hi = -Infinity; for (let j = Math.floor((y - r) / s); j <= Math.ceil((y + r) / s); j++) for (let i = Math.floor((x - r) / s); i <= Math.ceil((x + r) / s); i++) { const h = za(i * s, j * s); lo = Math.min(lo, h); hi = Math.max(hi, h); } return [lo, hi]; };
    const e = { x: 100 + k * 0.37, y: 80 - k * 0.21 }; e.z = zn(e.x, e.y) + 1.62;
    const M = new Float32Array(16); povMatrix(M, e, yaw, pitch, fov, aspect, 0.05, 6000, roll);
    const rings = RINGS.slice(0, 3).map((r) => ({ ...r, cx: e.x, cy: e.y }));
    viewCells(rings, viewEdges({ eye: e }, M, span));
    rings.forEach((r, ri) => {
      const cs = r.cs, Rc = Math.ceil(r.R / cs), ix0 = Math.floor(e.x / cs), iy0 = Math.floor(e.y / cs), set = new Set();
      for (let i = 0; i < VIEWC.count[ri]; i++) { const o = (VIEWC.start[ri] + i) * 2; set.add(VIEWC.cells[o] + ':' + VIEWC.cells[o + 1]); }
      kept += set.size; all += (2 * Rc + 1) ** 2;
      for (let dy = -Rc; dy <= Rc; dy += 1 + (ri > 0)) for (let dx = -Rc; dx <= Rc; dx += 1 + (ri > 0)) {
        const x = (ix0 + dx + .5) * cs, y = (iy0 + dy + .5) * cs, d = Math.hypot(x - e.x, y - e.y);
        if (d > r.R || (r.rin > 0 && d < r.rin)) continue;
        /* in the picture: a tuft 0.8 m tall at the cell's middle, any of five points up it inside the four sides */
        let inPic = false;
        for (let q = 0; q <= 4 && !inPic; q++) { const c = mul(M, x, y, zn(x, y) + 0.2 * q); inPic = c[2] > 0.05 && Math.abs(c[0]) <= c[2] && Math.abs(c[1]) <= c[2]; }
        if (!inPic) continue;
        seenAll++;
        if (!set.has(dx + ':' + dy)) dropped++;
      }
    });
  }
  console.log('  listed ' + (100 * kept / all).toFixed(1) + '% of the rings\' squares; ' + seenAll + ' tufts in the picture, not listed: ' + dropped);
  assert(seenAll > 10000, 'too few tufts in the picture to tell: ' + seenAll);
  assert.equal(dropped, 0, 'a tuft in the picture was not listed');
  assert(kept / all > .1 && kept / all < .4, 'listed ' + (kept / all).toFixed(3) + ' of the squares');
});

test('The rings denser and further: 17 and 4 tufts a square metre to 18 and 46 m (10 and 2 before), tips to 120 m', () => {
  const R = G.RINGS, per = (r) => 1 / (r.cs * r.cs);
  console.log('  tufts a square metre: ' + R.map((r) => per(r).toFixed(1) + ' to ' + r.R + ' m' + (r.rin ? ' from ' + r.rin : '')).join(', '));
  assert(per(R[1]) >= 15 && R[1].R >= 18, 'the second ring is not denser');
  assert(per(R[2]) >= 3.5 && R[2].R >= 46, 'the third ring is not denser');
  /* (Green 7.70) the far rings' leaves are held at a pixel by the shader (the picture's own lens at each root), not drawn
     12 cm wide to be a pixel there */
  assert(R.length >= 4 && R[3].R >= 120 && R[3].rin > 20 && (R[3].w >= .1 || /pxm=2\.\*c0\.w/.test(src)), 'no ring of tips far out');
});

test('One k: the drawing\'s grass puts a look out as the battle\'s own grass does (a July meadow, sward.js)', () => {
  for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
  const S = CinderSim.Simulation;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', environment: 'woodland', mode: 'skirmish', mapSize: 360, squads: 2, armour: 'none', transport: 'none', fireSupport: 'none', drones: 0, scenario: 'none', country: 'HEDGEROWS', season: 7 };
  const s = new S(2), W = s.swardGrid(), hide = (S.treeModel && S.treeModel.hide) || 1.15, N = S.swardModel.n, k = G.MEADOW.k > 0 ? G.MEADOW.k : hide * N.leaf[8];
  /* looks from a standing eye down to the ground 6 to 14 m off, over grass 0.5 m and more and ground within 20 cm of level */
  const ratios = [];
  for (let y = 30; y < s.map.h - 30 && ratios.length < 40; y += 7) for (let x = 30; x < s.map.w - 30 && ratios.length < 40; x += 7) {
    const a = s.swardAt(x, y); if (!a || a.height < .5) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const d = 10, x2 = x + dx * d, y2 = y + dy * d, b = s.swardAt(x2, y2), g0 = s.heightAt(x, y), g2 = s.heightAt(x2, y2);
      if (!b || b.height < .5 || Math.abs(g2 - g0) > .2) continue;
      const leaf = s.swardLeafAlong({ x, y, z: g0 + 1.7 }, { x: x2, y: y2, z: g2 + .05 }, 0, null);
      if (!(leaf > 0)) continue;
      const H = (a.height + b.height) / 2, drawn = k * d * H / 1.7, battle = hide * leaf;   // the optical depths, drawn and the battle's
      ratios.push(drawn / battle);
    }
  }
  ratios.sort((p, q) => p - q);
  const med = ratios[ratios.length >> 1];
  console.log('  ' + ratios.length + ' looks: the drawing\'s optical depth over the battle\'s, median ' + med.toFixed(2) + ' (' + ratios[0].toFixed(2) + ' to ' + ratios[ratios.length - 1].toFixed(2) + ')');
  assert(ratios.length >= 10, 'too few looks over the meadow: ' + ratios.length);
  assert(med > 1 / 1.25 && med < 1.25, 'the drawing\'s grass and the battle\'s put a look out differently: ' + med.toFixed(2));
});

test('A switched-off whole-number attribute is given whole numbers', () => {
  const offs = [...src.matchAll(/disableVertexAttribArray\(1\)/g)].length, ints = [...src.matchAll(/disableVertexAttribArray\(1\);(gl\.disableVertexAttribArray\(\d\);)?gl\.vertexAttribI4i\(1,/g)].length;
  assert(offs > 0 && ints === offs, offs + ' switch-offs of the cells\' attribute, ' + ints + ' given whole numbers');
});

test('Under the one light the meadow\'s top takes its blades\' light', () => {
  /* a blade lit from either side takes 0.3 + 0.7 |n.sun| of the beam; blades stand turned every way, so the grass's top
     far off takes the mean of that over their bearings: the closed form the terrain's shader has, against the sum it
     stands for (the One day session's fix, made on this meadow under One light 7.53) */
  const mean = (el) => { const A = 0.447 * Math.cos(el), B = 0.894 * Math.max(Math.sin(el), 0); return B >= A ? B : 0.63662 * (B * Math.asin(B / A) + Math.sqrt(A * A - B * B)); };
  const sum = (el) => { let s = 0; const N = 3600; for (let i = 0; i < N; i++) s += Math.abs(0.447 * Math.cos(el) * Math.cos(2 * Math.PI * (i + 0.5) / N) + 0.894 * Math.sin(el)); return s / N; };
  for (const d of [0, 1, 10, 26, 27, 45, 80]) { const el = d * Math.PI / 180; assert(Math.abs(mean(el) - sum(el)) < 1e-3, 'the mean over the bearings at ' + d + ' degrees (' + mean(el).toFixed(4) + ' against ' + sum(el).toFixed(4) + ')'); }
  const share = (d) => 0.3 + 0.7 * mean(d * Math.PI / 180), level = (d) => Math.sin(d * Math.PI / 180);
  assert(share(10) > 2.5 * level(10) && Math.abs(share(45) - level(45)) < 0.05, 'a low sun lights standing grass far more than level ground (' + share(10).toFixed(2) + ' against ' + level(10).toFixed(2) + ' at 10 degrees), a high one much the same');
  const core = fs.readFileSync(path.join(TREE, 'gl-core.js'), 'utf8');
  /* (Green 7.70: the sun's share there, vs, is named first, for the sun through the leaves as well) */
  assert((/gLookE=lookIrrOne\(vec3\(0\.,0\.,\.97\),\(\.3\+\.7\*m\)\*lookShadow/.test(core) || /vs=lookShadow\(vPos,vec3\(0\.,0\.,1\.\)\)\*cloudSunT\(vPos\);\s*gLookE=lookIrrOne\(vec3\(0\.,0\.,\.97\),\(\.3\+\.7\*m\)\*vs\)/.test(core)) && core.includes('lookEnc(lookLin(lit)*uf)'), 'the terrain\'s shader lights the meadow\'s top so, and takes the grass\'s shade of the light, not of the value');
});

let ok = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); ok++; } catch (e) { console.log('FAIL ' + n + '\n  ' + e.message); } }
console.log(ok + ' meadow checks passed' + (ok < tests.length ? ', ' + (tests.length - ok) + ' failed' : ''));
process.exitCode = ok < tests.length ? 1 : 0;

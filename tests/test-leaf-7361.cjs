/* Leaf in its place 7.36.1: a clump of leaf's depth is its near side's, through a perspective eye as on the map. Shape and
   direction, seconds, no battle. The disc shader's own lines (gl-core.js DISC_VS, from `float zb` to its gl_Position) are
   run here as JavaScript against the game's own matrices (gl-world.js povMatrix, the eye; gl-core.js cameraMatrix, the
   map), so the test reads the code the page runs, not a copy of it:
   - through the eye a bush 30 m off is tested a little nearer than its middle (its near side), and behind a man at 12 m
     (7.33 to 7.36 tested it at about 5 m, in front of him)
   - on the map the depth is what it was (w is 1 there, and only z moves)
   - a clump at the eye is never pulled past the near cut
   node tests/test-leaf-7361.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path'), D = GAME;
const G = fs.readFileSync(path.join(D, 'gl-core.js'), 'utf8'), W = fs.readFileSync(path.join(D, 'gl-world.js'), 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const grab = (src, start, end) => { const a = src.indexOf(start), b = src.indexOf(end, a); return a < 0 || b < 0 ? '' : src.slice(a, b + end.length); };

/* the shader's lines, GLSL to JavaScript: float to let, vec3 and length as arrays, the out position's depth returned */
const vs = grab(G, 'const DISC_VS=', '}`;');
const block = grab(vs, ' float zb=0.,zw=0.;', ',1.);');
ok(block.length > 0, 'the disc shader has its leaf depth block (float zb ... gl_Position)');
const js = block.replace(/\bfloat\b/g, 'let').replace(/gl_Position=vec4\(s\/uViewport\*2\.-1\.,(.*),1\.\);/, 'return $1;');
const depthOf = new Function('c', 'iPos', 'iParam', 'uMVP', 'uNearW',
  'const vec3=(a,b,c)=>[a,b,c],length=v=>Math.hypot(...v),mod=(a,b)=>a-b*Math.floor(a/b),floor=Math.floor,min=Math.min,max=Math.max;\n' + js);
/* (On the glass 7.147.7) povMatrix takes its axes from camAxes, lifted with it */
const povMatrix = new Function(grab(W, 'function camAxes(', '\n}') + '\n' + grab(W, 'function povMatrix(', '\n}') + '\nreturn povMatrix;')();
const cameraMatrix = new Function(grab(G, 'function cameraMatrix(', '\n}') + '\nreturn cameraMatrix;')();

/* a column-major matrix as GLSL indexes it (m[column][row]), and a point through it */
const cols = (o) => [0, 1, 2, 3].map((i) => [o[i * 4], o[i * 4 + 1], o[i * 4 + 2], o[i * 4 + 3]]);
const clip = (o, p) => { const r = [0, 0, 0, 0]; for (let j = 0; j < 4; j++) r[j] = o[j] * p[0] + o[4 + j] * p[1] + o[8 + j] * p[2] + o[12 + j]; return { x: r[0], y: r[1], z: r[2], w: r[3] }; };
const LEAF = { z: 4 | 8 }, NEAR = .05, FAR = 2600;
const leafDepth = (o, p, r, nearW) => depthOf(clip(o, p), { w: r }, LEAF, cols(o), nearW);
const plainDepth = (o, p) => { const c = clip(o, p); return c.z / c.w; };

/* the eye: 1.7 m up at the origin, looking along +x */
const E = new Float64Array(16);
povMatrix(E, { x: 0, y: 0, z: 1.7 }, 0, 0, .75, 1.6, NEAR, FAR, 0);
/* the distance a depth stands for through this eye (z = A + B/D) */
const A = (FAR + NEAR) / (FAR - NEAR), Bc = -2 * FAR * NEAR / (FAR - NEAR), distOf = (z) => Bc / (z - A);
const man = plainDepth(E, [12, 0, 1.2]);
const bushAt = (d, r) => leafDepth(E, [d, 0, 1], r, NEAR);
const b30 = bushAt(30, .6);
console.log('     a bush clump (r .6 m) 30 m off is tested at ' + distOf(b30).toFixed(2) + ' m; a man at 12 m at ' + distOf(man).toFixed(2) + ' m');
ok(b30 > man, 'through the eye a bush 30 m off is behind a man at 12 m');
ok(Math.abs(distOf(b30) - (30 - .8 * .6)) < .02, 'and it is tested at its near side, four fifths of its radius nearer than its middle (29.52 m)');
ok(b30 < plainDepth(E, [30, 0, 1]), 'still nearer than its middle, so leaf round a trunk or over a hedge is in front of it');
const rows = [[10, .6], [30, .6], [60, .6], [50, 1.5], [100, 1.5]].map(([d, r]) => [d, r, distOf(bushAt(d, r))]);
console.log('     tested at (clump radius, distance -> m): ' + rows.map(([d, r, t]) => r + ' m at ' + d + ' -> ' + t.toFixed(2)).join(', '));
ok(rows.every(([d, r, t]) => Math.abs(t - (d - .8 * r)) < .05), 'at every distance the clump is tested at its near side, not toward the eye');

/* the map: a flat view, w is 1; the depth is the old one (z moved by the near side, w not) */
const M = new Float64Array(16);
cameraMatrix(M, { W: 1280, H: 800, k: 6, rot: .3, panX: 0, panY: 0, mw: 240, mh: 176 });
const p = [100, 80, 1.2], cm = clip(M, p), r = .6;
const old = (cm.z - .8 * r * Math.hypot(M[2], M[6], M[10])) / cm.w;
ok(cm.w === 1 && Math.abs(leafDepth(M, p, r, .06) - old) < 1e-12, 'on the map the depth is as it was (w 1, z moved by the near side alone)');

/* at the eye: a big clump whose middle is just past the near cut is not pulled behind the eye */
const close = leafDepth(E, [.3, 0, 1.7], 1, NEAR);
ok(Number.isFinite(close) && close >= -1 - 1e-9 && close <= plainDepth(E, [.3, 0, 1.7]), 'a clump at the eye stops at the near cut (depth ' + close.toFixed(4) + ', not past -1)');

console.log(fail ? fail + ' FAILED' : 'all ok');
process.exit(fail ? 1 : 0);

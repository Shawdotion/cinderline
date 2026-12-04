/* Thick and thin 7.37.3: smoke hides what is in it from the player as from the men; the map's grass keeps its tufts as the
   camera zooms; from high up the ground shows the sward the battle has. Shape and direction, a second, no battle and no
   page (drawing only: the battle reads none of it). Reads the files the page runs:
   - smoke-look.js: a ray that stopped at 2% still goes the rest of its way; the overlay walks again, at full size, a
     pixel none of its four walk samples stopped near
   - gl-world.js: on the map the smoke is drawn after the leaf whenever the leaf writes depth
   - ground-life.js: the grass shader's own grid lines (kid, the walk down the levels, the kept test), run here: every
     level's tuft is a tuft of the finest grid inside its cell, one of four siblings is the next level's, and a tuft seen
     at a zoom is at the same place at every nearer zoom; the tufts a square metre fall evenly with the zoom, no step
     (before: none under 14 px a metre, all of them at 14, and every tuft moved at every step of the wheel)
   - gl-core.js: the ground's sward reads the same heights and cover as the blades
   node tests/test-thick-7373.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path'), D = GAME;
const read = (f) => fs.readFileSync(path.join(D, f), 'utf8');
const SL = read('smoke-look.js'), GW = read('gl-world.js'), GL = read('ground-life.js'), GC = read('gl-core.js');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
/* (Ninth floor 7.146) the scripts read here are built from TypeScript, their types erased to spaces
   (`function mapNest(k     ){`), so a start marker is found allowing spaces before = ( ) and { */
const at = (src, s) => { const m = new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(=|\\[(){])/g, '\\s*$1')).exec(src); return m ? m.index : -1; };
const grab = (src, start, end) => { const a = at(src, start), b = src.indexOf(end, a + start.length); return a < 0 || b < 0 ? '' : src.slice(a, b + end.length); };

/* ---- smoke ---- */
ok(/if\(t<t1\)\{\s*float tau=0\.,s(?:e)?g=\(t1-t\)\/4\./.test(SL) && !SL.includes('if(t<t1&&T>=.02)'),
  'a ray that stopped 98% smoke still goes the rest of its way through the smoke (the tail runs whenever t < t1)');
const up = grab(SL, 'const UP_FS', '}`;'), mark = grab(SL, 'const MARK_FS', '}`;'), edge = grab(SL, 'const EDGE_FS', '}`;');
ok(/if\(z>=zlo-tol&&z<=zhi\+tol\)discard;/.test(mark) && /walk\(gl_FragCoord\.xy,ivec2\(gl_FragCoord\.xy\)\)/.test(edge),
  'a pixel whose depth lies outside its four walk samples\' is marked, and walked again for itself');
const drawFn = grab(SL, 'function draw(scope', '\n  }');
const iMark = drawFn.indexOf('depthUniforms(V.pr.mark)'), iUp = drawFn.indexOf('depthUniforms(Q)'), iEdge = drawFn.indexOf('walkUniforms(E)');
ok(iMark > 0 && iMark < iUp && iUp < iEdge && /gl\.stencilFunc\(gl\.EQUAL, 0, 0xff\)/.test(drawFn) && /gl\.stencilFunc\(gl\.EQUAL, 1, 0xff\)/.test(drawFn),
  'in three steps by the stencil: marked, the rest laid over, the marked walked (only they pay for a walk)');
ok(/float span=\(gx\+gy\)\*uRatio/.test(up) && /exp\(-e\*e\)/.test(up) && !up.includes('walk('), 'the overlay weighs the four by the depth this pixel\'s own surface runs over the span to them, and walks nothing');
const fsMarch = grab(SL, 'const MARCH_FS', '}`;');
ok(fsMarch.includes('${WALK_GLSL}') && edge.includes('${WALK_GLSL}'), 'the half-size walk and the edge walk go by the same lines (WALK_GLSL)');

/* ---- the map's order ---- */
const iBefore = GW.indexOf('if(!leafDepth&&GL.volume)GL.volume.draw(scope);'), iLeaf = GW.indexOf('gl.depthMask(leafDepth);'),
  iAfter = GW.indexOf('if(leafDepth&&GL.volume)GL.volume.draw(scope);');
ok(GW.includes("const leafDepth=!!POV.on||shown('canopy');") && iBefore > 0 && iBefore < iLeaf && iLeaf < iAfter,
  'smoke after the leaf wherever the leaf writes depth (the map with its canopy shown, and every eye); before it only where it writes none');

/* ---- the grass's grids: the shader's own lines, as JavaScript ---- */
const vs = grab(GL, 'const GRASS_VS=', '}`;');
const GH = 'float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}';
const KID = 'vec2 kid(vec2 P,int j){float f=float(j);return vec2(step(.5,gh(P+vec2(f*31.7,f*7.3))),step(.5,gh(P+vec2(f*13.1+5.,f*29.3+11.))));}';
const DOWN = 'vec2 c0=cell;for(int j=8;j>0;j--){if(j>L)continue;c0=c0*2.+kid(c0,j);}';
const KEPT = 'vec2 P=floor(cell*.5);\n  bool kept=all(equal(cell,P*2.+kid(P,L+1)));';
ok(vs.includes(GH) && vs.includes(KID) && vs.includes(DOWN) && vs.includes(KEPT), 'the grass shader has the lines run below (gh, kid, the walk down the levels, the kept test)');
const fract = (v) => v - Math.floor(v), f32 = Math.fround;
function gh(x, y) {   // in single precision, as the GPU has it
  let a = f32(fract(f32(x * .1031))), b = f32(fract(f32(y * .1031))), c = a;
  const d = f32(a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33));
  a = f32(a + d); b = f32(b + d); c = f32(c + d);
  return fract(f32(f32(a + b) * c));
}
const kid = (P, j) => [gh(P[0] + j * 31.7, P[1] + j * 7.3) >= .5 ? 1 : 0, gh(P[0] + j * 13.1 + 5, P[1] + j * 29.3 + 11) >= .5 ? 1 : 0];
const down = (cell, L) => { let c = cell.slice(); for (let j = 8; j > 0; j--) { if (j > L) continue; const k = kid(c, j); c = [c[0] * 2 + k[0], c[1] * 2 + k[1]]; } return c; };
const kept = (cell, L) => { const P = [Math.floor(cell[0] * .5), Math.floor(cell[1] * .5)], k = kid(P, L + 1); return cell[0] === P[0] * 2 + k[0] && cell[1] === P[1] * 2 + k[1]; };
let inside = 0, same = 0, one = 0, n = 0, m = 0;
for (let L = 0; L <= 5; L++) for (let x = 0; x < 40; x++) for (let y = 0; y < 30; y++) {
  const c0 = down([x, y], L), s = 2 ** L;
  n++; if (c0[0] >= x * s && c0[0] < (x + 1) * s && c0[1] >= y * s && c0[1] < (y + 1) * s) inside++;
  const kc = kid([x, y], L + 1), child = [2 * x + kc[0], 2 * y + kc[1]], dc = down(child, L), dp = down([x, y], L + 1);
  if (dc[0] === dp[0] && dc[1] === dp[1]) same++;
  let k4 = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (kept([2 * x + a, 2 * y + b], L)) k4++;
  m++; if (k4 === 1) one++;
}
ok(inside === n, 'every level\'s tuft is a tuft of the finest grid inside its own cell (' + inside + ' of ' + n + ')');
ok(same === n, 'a cell\'s tuft one level up is its picked child\'s tuft, the same one (' + same + ' of ' + n + ')');
ok(one === m, 'of every four siblings exactly one is the next level\'s (' + one + ' of ' + m + ')');

/* ---- the grass under the zoom: ground-life.js mapNest, run here ---- */
const consts = (GL.match(/const NEST_CS0\s*=[^;]+;/) || [''])[0], fnNest = grab(GL, 'function mapNest(k){', '\n}');
const mapNest = new Function(consts + '\n' + fnNest + '\nreturn mapNest;')();
const N = { cs0: +consts.match(/NEST_CS0=([\d.]+)/)[1], kLo: +consts.match(/NEST_KLO=([\d.]+)/)[1], kHi: +consts.match(/NEST_KHI=([\d.]+)/)[1] };
/* the tufts drawn a square metre: a quarter of the level's cells are the next level's and stand; the rest stand by their
   rank r (vis = 1 - clamp((u - .8 r) / .2)), all of them by the share drawn (vis = clamp((a - .8 r2) / .2)); means over r */
const mean = (f) => { let s = 0; for (let i = 0; i < 400; i++) s += f((i + .5) / 400); return s / 400; };
const clamp = (v) => Math.max(0, Math.min(1, v));
const density = (k) => { const z = mapNest(k), rest = mean((r) => 1 - clamp((z.t - .8 * r) / .2)), all = mean((r) => clamp((z.all - .8 * r) / .2));
  return (.25 + .75 * rest) * all / (z.cs * z.cs); };
const oldDensity = (k) => k >= 14 ? 1 / Math.max(.45, Math.min(1.2, 9 / k)) ** 2 : 0;
const ks = []; for (let k = 4; k <= 80; k *= 1.01) ks.push(k);
/* the largest change for a 1% turn of the wheel, as a share of the most there ever is */
const steps = (fn) => { let worst = 0, top = 0; for (const k of ks) top = Math.max(top, fn(k)); for (let i = 1; i < ks.length; i++) worst = Math.max(worst, Math.abs(fn(ks[i]) - fn(ks[i - 1])) / top); return worst; };
const wNew = steps(density), wOld = steps(oldDensity);
console.log('     tufts a square metre at 6, 8, 11, 14, 22, 43 px a metre: ' + [6, 8, 11, 14, 22, 43].map((k) => density(k).toFixed(2)).join(', ') +
  ' (7.37.2: ' + [6, 8, 11, 14, 22, 43].map((k) => oldDensity(k).toFixed(2)).join(', ') + ')');
console.log('     the largest change for 1% of zoom, of the most there is: ' + (wNew * 100).toFixed(1) + '% (7.37.2: ' + (wOld * 100).toFixed(0) + '%)');
ok(wOld > .4 && wNew < .05, 'no step: a 1% turn of the zoom changes the grass by under 5% of its most (7.37.2: half of it at once, at 14 px a metre)');
ok(density(N.kLo) === 0 && density(N.kHi + 1) > 0 && density(10) > 0 && oldDensity(10) === 0, 'the grass comes in from ' + N.kLo + ' px a metre (it came at 14)');
/* a tuft seen at one zoom is at the same place at every nearer zoom: its root is its level-0 cell's (down), and the
   level only ever gets finer as k grows */
let finer = true; for (let i = 1; i < ks.length; i++) if (mapNest(ks[i]).L > mapNest(ks[i - 1]).L) finer = false;
const rootsOld = (k) => { const cs = Math.max(.45, Math.min(1.2, 9 / k)), out = new Set(); for (let x = 0; x < 20; x++) for (let y = 0; y < 20; y++) out.add(((x + gh(x, y)) * cs).toFixed(3) + ',' + ((y + gh(x, y + 17.31)) * cs).toFixed(3)); return out; };
const a = rootsOld(16), b = rootsOld(16 * 1.05); let kept0 = 0; for (const r of a) if (b.has(r)) kept0++;
ok(finer && kept0 === 0, 'the level never coarsens as the map is pulled closer, so no tuft moves (7.37.2 moved every one of 400 at a 5% turn)');

/* ---- the sward on the ground reads what the blades read ---- */
const fsT = grab(GC, 'const TERRAIN_FS=', '}`;');
const SAME = ['float stand=1.-.55*uGrassC.z*(1.-K.z);', 'mix(.25,1.,tu)', 'min(K.x,uGrassC.w/stand)*(.55+.45*tu)', 'smoothstep(.28,.72,tn(q*.55+3.7))'];
const blades = ['float stand=1.-.55*uGrassC.z*(1.-K.z);', 'mix(.25,1.,tus)', 'min(K.x,uGrassC.w/stand)*(.55+.45*tus)', 'smoothstep(.28,.72,tn(root*.55+3.7))'];
ok(SAME.every((s) => fsT.includes(s)) && blades.every((s) => vs.includes(s)), 'the ground\'s sward stands as high and as thick as the blades do (the same lines, the same noise)');
ok(fsT.includes('if(uSwardMap.z>.5)base=swardLook(k,base,vPos.xy,px);') && /far:true/.test(GL), 'the ground draws it where the living ground\'s grass is on (S.livingGround.far, on by default)');

console.log(fail ? fail + ' FAILED' : 'all ok');
process.exit(fail ? 1 : 0);

/* Plume 7.280: smoke drawn as billows of the field's own smoke, without the grid. Shape and direction, a second, no
   battle and no page (drawing only, but for the field's footprints: the battle reads those). Reads the files
   the page runs:
   - smoke-look.js: the walk reads each step at its middle, the whole run of steps shifted by the pixel's jitter, so the
     error of one step is the other way to its neighbour's; run here as JavaScript across a billowed cloud, the dither
     from pixel to pixel is a small part of what it was when each step was read at the pixel's own fraction of it
   - smoke-look.js: a step holds at most 0.35 of an optical depth of the smoke the last one met while the light is all
     there, and more as less is left (0.35 / sqrt(T)), so a thick cloud goes dark in half the steps
   - smoke-look.js: a ray from above comes down to the smoke in a step, by how high the smoke reaches in each tile, before
     its first look along the way; up to thirty steps through a thick cloud
   - smoke-look.js: the walk's jitter comes from a tile of blue noise, each of its values once, every patch of it even and
     no way across it favoured (the formula it replaced ran in diagonal lines, drawn as a hatching on lit faces)
   - smoke-look.js: each walk sample is shared with the eight round it on its own surface, run here from the shader's
     own lines: the ground running away shares along itself, a man's edge and a pole keep their own; each sample is
     weighed by how far its own ray went, as the march wrote it
   - smoke-look.js: no step is longer than a third of the coarse billows' lattice (LOOK.lo / 12, 2 m): walked as the walk
     does from an eye through 60 m of billowed haze, its steps growing to 8 m let through too much light on average (the
     exponential curves upward), and capped at 2 m a small part of that
   - smoke-field.js, smoke.js: a footprint is laid in one pass by its weights, the same cells and the same amounts as one
     inject for each cell, under a roof too
   - ground-kind.js, gl-world.js: the ground's kinds are sent by the rows painted since the last time
   node tests/test-plume-7280.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path'), D = GAME;
const read = (f) => fs.readFileSync(path.join(D, f), 'utf8');
const SL = read('smoke-look.js'), SM = read('smoke.js'), GW = read('gl-world.js');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sum = (f, a, b, n = 400) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h) * h; return s; };
const sd = (a) => { const m = a.reduce((x, y) => x + y) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };

/* ---- the walk's sampling ---- */
const walk = SL.slice(SL.indexOf('vec4 walk(vec2 px,ivec2 fp){'), SL.indexOf('The rest of the way'));
ok(walk.includes('float lead=j+.5;') && walk.includes('dt=min(dt,max(.05,cap/max(mPrev,1e-3)))*lead;') && walk.includes('vec3 p=ro+rd*(t+dl*.5);')
  && /vec3 q=cameFrom\(p\);/.test(walk) && /float sig=dense\(q,f,h,ha,hb,foot,lt\.w,mean\);/.test(walk) && SL.includes('mean=profileMean(f.xyz,ha+lift,hb+lift);'),
  'the walk reads each step at its middle (the smoke that came to there, 7.405), the whole run shifted by the pixel\'s jitter, the field\'s mean had over the step');
/* A ray 12 m long through a cloud 2 to 9.5 m along it (the field's mean, m) in billows 2.3 m across (F), in steps of
   0.6 m: what each pixel counts, for its jitter j from 0 to 1, against the exact sum. As it was, each step's mean times F
   at the fraction j of the step; now the run shifted by j and a half, F at each step's middle. */
const m = (t) => ss(2, 3.5, t) * (1 - ss(8, 9.5, t)), F = (t) => Math.exp(0.9 * Math.sin(2 * Math.PI * t / 2.3 + 0.4) - 0.3);
const L = 12, exact = sum((t) => m(t) * F(t), 0, L, 200000);
function counted(j, dt, centred) {
  let t = 0, tau = 0, lead = centred ? j + 0.5 : 1;
  while (t < L) {
    const step = dt * lead, dl = Math.min(step, L - t); lead = 1;
    tau += sum(m, t, t + dl) / dl * F(centred ? t + dl * 0.5 : t + dl * j) * dl; t += step;
  }
  return tau;
}
const was = [], now = [];
for (let k = 0; k < 200; k++) { const j = (k + 0.5) / 200; was.push(counted(j, 0.6, false)); now.push(counted(j, 0.6, true)); }
const rms = (a) => Math.sqrt(a.reduce((x, y) => x + (y - exact) ** 2, 0) / a.length);
console.log(`     optical depth ${exact.toFixed(3)}: from pixel to pixel it differed by ${sd(was).toFixed(4)}, now ${sd(now).toFixed(4)}; off the truth by ${rms(was).toFixed(4)}, now ${rms(now).toFixed(4)}`);
ok(sd(now) < sd(was) / 8 && rms(now) < rms(was) / 4, 'across a billowed cloud the dither from pixel to pixel is under an eighth of what it was, and the count nearer the truth');

/* ---- the step and the light left ---- */
ok(walk.includes('float cap=.35*inversesqrt(max(T,.02));') && walk.includes('if(sig*dl>2.*cap&&dl>.075){mPrev=sig;continue;}'),
  'a step holds at most 0.35 of an optical depth while the light is all there, more as less is left, and one that met twice that is walked again');
function steps(sig, grows) {
  let T = 1, n = 0;
  while (T >= 0.02 && n < 500) { const cap = grows ? 0.35 / Math.sqrt(Math.max(T, 0.02)) : 0.35; T *= Math.exp(-sig * Math.max(0.05, cap / sig)); n++; }
  return n;
}
const k1 = steps(1, false), k2 = steps(1, true), k8 = steps(8, true);
console.log(`     steps until 2% of the light is left, in smoke of 1/m: ${k1} at 0.35 each, ${k2} as the light left allows (8/m: ${k8})`);
ok(k2 <= k1 / 2 && k8 <= k1 / 2, 'a thick cloud goes dark in half the steps: the steps are spent where the light is');

/* ---- the way down to the smoke ---- */
/* A tile of the field with a column of each kind: the ground slab alone, the middle slab, and the top slab at two
   shares of the middle (its top's ramp to Z + 0.4, Z from 2.85 to 7.6 m), the ground highest where there is no smoke at
   all: the tile's bound is its highest ground and its highest top, as the walk's own test reads a column's top */
const LK = require(path.join(D, 'smoke-look.js'));
const tileF = { smoke: { dir: [0], cur: new Float32Array(768), ground: new Float32Array(256) }, dust: null };
const cell = (c, a, b, e, g) => { tileF.smoke.cur[c] = a; tileF.smoke.cur[c + 256] = b; tileF.smoke.cur[c + 512] = e; tileF.smoke.ground[c] = g; };
cell(0, 0.2, 0, 0, 1); cell(1, 0.1, 0.3, 0, 1.5); cell(2, 0, 0.4, 0.2, 0.8); cell(9, 0, 0, 0, 4);
const tA = LK.packTile(tileF, 0, new Float32Array(1024), null);
cell(3, 0, 0.1, 0.5, 0.5);
const tB = LK.packTile(tileF, 0, new Float32Array(1024), null);
console.log(`     tile tops: ${tA.top.toFixed(2)} m with a top slab half the middle's, ${tB.top.toFixed(2)} m with one past it; highest ground ${tB.hi} m`);
ok(Math.abs(tA.top - (2.2 + 5.4 * 0.5 + 0.4)) < 1e-6 && Math.abs(tB.top - 8) < 1e-6 && tB.hi === 4
  && /for\(int k=0;k<6;k\+\+\)\{[\s\S]{0,80}float over=q\.z-textureLod\(uTop,fuv\(q\.xy\),0\.\)\.r;/.test(walk)
  && walk.indexOf('float over=q.z') < walk.indexOf('A first look along the way')
  && /float n=6\.\+\(float\(uSteps\)-6\.\)\*sqrt/.test(walk) && LK.model.steps === 30,
  'a ray from above comes down to the smoke in a step by the tile\'s bound (its highest ground and top), before its first look, and walks it in up to thirty steps');

/* ---- the walk's jitter ---- */
/* The tile made as the page makes it, against a white shuffle of the same values and the formula the walk had
   (interleaved gradient noise, at the walk pixel's middle): how alike a value is to its neighbour each way across */
const tile = (() => { const job = LK.blueJob(64, 41); let r = job.next(); while (!r.done) r = job.next(); return r.value; })();
const sortedT = Array.from(tile).sort((x, y) => x - y);
const eachOnce = sortedT.every((v, i) => Math.abs(v - (i + 0.5) / 4096) < 1e-6);
const patchSd = (a) => { const ms = []; for (let by = 0; by < 64; by += 4) for (let bx = 0; bx < 64; bx += 4) { let q = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) q += a[(by + y) * 64 + bx + x]; ms.push(q / 16); } return sd(ms); };
let seedW = 7; const rndW = () => { seedW = (seedW * 1103515245 + 12345) % 2147483648; return seedW / 2147483648; };
const white = Float32Array.from(tile); for (let i = white.length - 1; i > 0; i--) { const k = Math.floor(rndW() * (i + 1)); [white[i], white[k]] = [white[k], white[i]]; }
const formula = new Float32Array(4096);
for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = (x + 0.5) * 0.06711056 + (y + 0.5) * 0.00583715, g = 52.9829189 * (v - Math.floor(v)); formula[y * 64 + x] = g - Math.floor(g); }
const ways = [[1, 0], [0, 1], [1, 1], [1, -1]];
const alike = (a) => ways.map(([dx, dy]) => { let q = 0; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) q += Math.abs(a[y * 64 + x] - a[((y + dy + 64) % 64) * 64 + (x + dx + 64) % 64]); return q / 4096; });
const spread = (v) => Math.max(...v) / Math.min(...v);
const aB = alike(tile), aF = alike(formula);
console.log(`     jitter tile: 4 x 4 patches' means spread ${patchSd(tile).toFixed(4)} (a white shuffle ${patchSd(white).toFixed(4)}); a value's difference from its neighbour, right, down and the two diagonals: ${aB.map((v) => v.toFixed(2)).join(', ')} (the formula's ${aF.map((v) => v.toFixed(2)).join(', ')})`);
ok(eachOnce && patchSd(tile) < patchSd(white) / 2 && spread(aB) < 1.15 && spread(aF) > 1.5
  && walk.includes('float j=fract(texelFetch(uBlue,ivec2(px)&ivec2(63),0).r+uJit);') && !SL.includes('float ign(')
  && SL.includes('const blue = yield* blueJob(64, 41);') && SL.includes('gl.uniform1i(u.uBlue, 15);'),
  "the walk's jitter comes from a tile of blue noise: each value once, every patch even, no way across it favoured");

/* ---- the walk's answer shared ---- */
const share = SL.slice(SL.indexOf('const SHARE_FS'), SL.indexOf('const UP_FS'));
const glsl = (re) => { const m = share.match(re); return m ? m[1] : 'NaN'; };
const js = (g) => g.replace(/abs\(/g, 'Math.abs(').replace(/exp\(/g, 'Math.exp(').replace(/(\d)\.(?!\d)/g, '$1');
const minmod = new Function('a', 'b', 'return ' + js(glsl(/float minmod\(float a,float b\)\{return ([^;]+);\}/)) + ';');
const tolOf = new Function('uPersp', 'z0', 'return ' + js(glsl(/float tol=([^;]+);/)) + ';');
const eOf = new Function('zk', 'z0', 'sx', 'sy', 'o', 'tol', 'return ' + js(glsl(/float e=([^;]+);/)).replace('z[k]', 'zk') + ';');
const wOf = new Function('o', 'e', 'return ' + js(glsl(/float w=([^;]+);/)) + ';');
/* the nine weights for nine depths (k: x = k % 3 - 1, y = floor(k / 3) - 1, as the shader has them), each over its tent */
const shareOf = (z) => {
  const z0 = z[4], sx = minmod(z[5] - z0, z0 - z[3]), sy = minmod(z[7] - z0, z0 - z[1]), tol = tolOf(1, z0);
  return z.map((zk, k) => { const o = { x: k % 3 - 1, y: Math.floor(k / 3) - 1 }; return wOf(o, eOf(zk, z0, sx, sy, o, tol)) / ((2 - Math.abs(o.x)) * (2 - Math.abs(o.y))); });
};
const ground = shareOf([38, 38, 38, 40, 40, 40, 42.1, 42.1, 42.1]);   // the ground running away from the eye, a little curved
const edge = shareOf([40, 40, 52, 40, 40, 52, 40, 40, 52]);           // a man at 40 m, the wall 12 m behind him to his right
const pole = shareOf([60, 20, 60, 60, 20, 60, 60, 20, 60]);           // a pole at 20 m, the field 40 m behind it both sides
console.log(`     the ground's least ${Math.min(...ground).toFixed(3)} of its tent; the wall beside a man ${Math.max(edge[2], edge[5], edge[8]).toExponential(0)}, the field beside a pole ${Math.max(pole[0], pole[2]).toExponential(0)}`);
ok(Math.min(...ground) > 0.95 && Math.max(edge[2], edge[5], edge[8]) < 1e-9 && Math.min(edge[0], edge[1], edge[3], edge[4]) > 0.999
  && Math.max(pole[0], pole[2], pole[3], pole[5], pole[6], pole[8]) < 1e-9 && share.includes('outColor=acc/ws;'),
  "a walk sample is shared on its own surface: the ground running away shares along itself, a man's edge and a pole keep their own, the weights sum to one");
ok(walk.includes('float tEnd=length(rd);walkLen=tEnd;') && SL.includes('outZ=uZf>.5?vec4(walkLen,walkMid,0.,0.):zPack(walkLen);')
  && SL.includes('float zk=walkZ(walkTexel(h0,k));') && share.includes('z[k]=walkZ(hk);') && SL.includes('float zk=walkZ(hk);') && !SL.includes('walkPixel(')
  && SL.includes("share: make(QUAD_VS, SHARE_FS, 'smoke share')") && SL.includes('gl.bindTexture(gl.TEXTURE_2D, walked.tex); gl.uniform1i(Q.u.uVol, 12);'),
  'each walk sample is weighed by how far its own ray went (the march writes it beside its answer), and the shared answer is laid over the frame');

/* ---- (Plume) the longest step ---- */
/* From an eye 60 m through haze (the field's mean 0.03 a metre) in billows of gradient noise on the coarse octaves'
   lattices (6, 3 and 1.5 m, weighed as the look weighs them; a lump up to five times the mean, s 1.25), walked by the
   walk's own rule: steps of 0.3 m and g more a metre, at most 0.35 of an optical depth by the smoke the last one met
   (more as the light left falls), one that met twice that walked again, done at a twentieth of the light and the rest the
   plain mean. Against centimetre steps, over 300 rays (each its own stretch of billows and its own jitter). */
/* (Through the gaps 7.290) lo is the battle's billows' (smoke-billows.ts), read through LOOK */
const CAP = SL.includes('LOOK.lo / 12') && walk.includes('float dt=min(persp>.5?max(.3+g*t,.3):dEven,uLookK2.y);') ? LK.model.lo / 12 : NaN;
let seed = 7;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const GR = Array.from({ length: 8192 }, () => rnd() * 2 - 1);
const grad1 = (x) => { const i = Math.floor(x), u = x - i, a = GR[i & 8191] * u, b = GR[(i + 1) & 8191] * (u - 1); return a + (b - a) * u * u * u * (u * (u * 6 - 15) + 10); };
const zr = (t, q) => grad1(t / 6 + q) + 0.62 * grad1(t / 3 + 2.3 * q + 11) + 0.38 * grad1(t / 1.5 + 3.1 * q + 29);
let zm = 0, zv = 0, zn = 0, zM = 0;
for (let x = 0; x < 20000; x += 0.07) { const z = zr(x, 0); zm += z; zv += z * z; zn++; }
zm /= zn; const zs = Math.sqrt(zv / zn - zm * zm);
for (let x = 0; x < 20000; x += 0.07) zM += Math.exp(1.25 * (zr(x, 0) - zm) / zs);
zM /= zn;
const sigAt = (t, q) => 0.03 * Math.exp(1.25 * (zr(t, q) - zm) / zs) / zM;
function lightThrough(q, j, longest) {
  const n = 6 + 24 * Math.sqrt(Math.min(0.03 * 60, 4) / 4), g = Math.log(61) / n;
  let t = 0, T = 1, mPrev = 0, lead = j + 0.5;
  for (let i = 0; i < 400 && t < 60 && T >= 0.05; i++) {
    const cap = 0.35 / Math.sqrt(Math.max(T, 0.02));
    const dt = Math.min(Math.min(Math.max(0.3 + g * t, 0.3), longest), Math.max(0.05, cap / Math.max(mPrev, 1e-3))) * lead;
    const dl = Math.min(dt, 60 - t), sg = sigAt(t + dl * 0.5, q);
    if (sg * dl > 2 * cap && dl > 0.075) { mPrev = sg; continue; }
    T *= Math.exp(-sg * dl); mPrev = sg; lead = 1; t += dt;
  }
  return t < 60 ? T * Math.exp(-0.03 * (60 - t)) : T;
}
let fineT = 0, b8 = 0, bC = 0, e8 = 0, eC = 0;
for (let k = 0; k < 300; k++) {
  const q = k * 13.37, j = (k * 0.618034) % 1;
  let tau = 0; for (let t = 0.005; t < 60; t += 0.01) tau += sigAt(t, q) * 0.01;
  const f = Math.exp(-tau), a = lightThrough(q, j, 8) - f, c = lightThrough(q, j, CAP) - f;
  fineT += f / 300; b8 += a / 300; bC += c / 300; e8 += a * a / 300; eC += c * c / 300;
}
console.log(`     light through 60 m of billowed haze: ${fineT.toFixed(3)} in centimetre steps (even smoke of the same mean: ${Math.exp(-1.8).toFixed(3)}); too much on average by ${b8.toFixed(4)} in steps to 8 m, by ${bC.toFixed(4)} in steps to ${CAP} m; off it by ${Math.sqrt(e8).toFixed(3)} and ${Math.sqrt(eC).toFixed(3)} a ray`);
ok(CAP === 2 && b8 > 0.03 && bC < b8 / 4 && Math.sqrt(eC) < Math.sqrt(e8) / 2,
  'no step is longer than 2 m: a walk whose steps grew to 8 m let through more light than the billows do (a few points miss most of them), and capped it lets through a small part of that too much');

/* ---- the footprint ---- */
require(path.join(D, 'smoke-field.js'));
const Fd = globalThis.CinderSmokeField;
const geo = { groundAt: () => 0, roofedAt: (x, y) => x > 41 && y > 41, solidsIn: () => [], solidity: () => 1 };
/* the weights as smoke.js makes them (footOf): (1 - d^2 / rad^2) for the cells within rad, shared to a whole, each spread
   over the 3 x 3 cells round it */
function weights(rad) {
  const n = Math.ceil(rad), mm = n + 1, side = 2 * mm + 1, w = new Float64Array(side * side);
  let s = 0;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const q = 1 - (i * i + j * j) / (rad * rad); if (q > 0) s += q; }
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const q = 1 - (i * i + j * j) / (rad * rad);
    if (q > 0) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) w[(j + dj + mm) * side + i + di + mm] += q / s / 9;
  }
  return { m: mm, w };
}
let worst = 0, total = 0;
for (const [x, y, rad, dust] of [[40, 40, 3.4, false], [38.6, 41.3, 5.5, true], [44, 39, 1.7, false]]) {
  const a = Fd.create(96, 96, geo), b = Fd.create(96, 96, geo), n = Math.ceil(rad), sh = [0.5, 0.3, 0.2], amount = 40;
  let s = 0;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const q = 1 - (i * i + j * j) / (rad * rad); if (q > 0) s += q; }
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const q = 1 - (i * i + j * j) / (rad * rad);
    if (q > 0) for (let l = 0; l < 3; l++) Fd.inject(a, x + i, y + j, l, amount * q / s * sh[l], dust);
  }
  const K = weights(rad);
  Fd.injectWeights(b, x, y, K.m, K.w, amount * sh[0], amount * sh[1], amount * sh[2], dust);
  const ga = dust ? a.dust : a.smoke, gb = dust ? b.dust : b.smoke;
  for (let t = 0; t < ga.dir.length; t++) {
    const sa = ga.dir[t], sb = gb.dir[t];
    if ((sa >= 0) !== (sb >= 0)) { worst = Infinity; continue; }
    if (sa < 0) continue;
    for (let c = 0; c < 768; c++) {
      const u = ga.cur[sa * 768 + c], v = gb.cur[sb * 768 + c];
      if ((u > 0) !== (v > 0)) worst = Infinity;
      worst = Math.max(worst, Math.abs(u - v) / Math.max(1e-6, Math.abs(u) + Math.abs(v))); total += u;
    }
  }
}
/* the grids are float32: nine shares added one at a time round otherwise than their sum added once, by float32's grain */
console.log(`     three footprints, ${total.toFixed(1)} of smoke a metre laid: the cells the same, the largest difference in one ${worst.toExponential(1)} of it`);
ok(worst < 1e-6 && total > 0 && /Field\.injectWeights\(field, x, y, K\.m, K\.w/.test(SM),
  'a footprint is laid in one pass by its weights: the same cells and the same amounts as one inject a cell, under a roof too');

/* ---- the ground's kinds ---- */
require(path.join(D, 'ground-kind.js'));
const GK = globalThis.CinderGroundKind;
const r0 = GK.takeRows(); GK.touchRows(300, 340); GK.touchRows(320, 360); const r1 = GK.takeRows(), r2 = GK.takeRows(); GK.touch(); const r3 = GK.takeRows();
const kt = GW.slice(GW.indexOf('The ground\'s kinds (unit 9'), GW.indexOf('The ground\'s kinds (unit 9') + 3000);
ok(r0[0] === 0 && r0[1] === GK.height && r1[0] === 300 && r1[1] === 360 && r2[0] >= r2[1] && r3[0] === 0 && r3[1] === GK.height
  && kt.includes('GK.takeRows') && kt.includes('gl.texSubImage2D(') && !kt.includes('GK.canvas'),
  'the ground\'s kinds are sent by the rows painted since the last time (a crater\'s earth a few dozen rows), and as their own bytes');

console.log(fail ? fail + ' FAILED' : 'all ok');
process.exit(fail ? 1 : 0);

/* Carried 7.288: the smoke's walk carried from frame to frame. Shape and direction, a second, no battle and no page.
   Reads smoke-look.js, the file the page runs:
   - the march walks half the rays a frame, a checkerboard drawn into a picture half as wide that changes places every
     frame: over two frames every walk pixel is walked once, and the pass that carries the answer on knows which half
   - each frame's jitter is turned on by the golden ratio's fraction, so the jitters one pixel has over the frames it is
     walked fill its span more evenly than chance would
   - a fifth of each frame's walk to four fifths of the frames before: the grain left is a third of one frame's
   - what is carried is kept within this frame's samples' spread of them, so a change is taken up in a few frames
   - last frame's answer is looked for where this pixel's smoke was seen through last frame's camera, in the walk's own pixels
   - history whose walk length does not fit (a man walking through) is dropped, the ground's is kept
   - the steps are held to 1.5 m with the walk carried, 2 m without
   node tests/test-carried-7288.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path');
const SL = fs.readFileSync(path.join(GAME, 'smoke-look.js'), 'utf8');
const LK = require(path.join(GAME, 'smoke-look.js')), LOOK = LK.model;
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const sd = (a) => { const m = a.reduce((x, y) => x + y) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };
const rng = (s) => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/* ---- half the rays: a checkerboard ---- */
const MARCH = 'if(uChk>0){ivec2 c=ivec2(px);px=vec2(float(2*c.x+((c.y+uPar)&1)),float(c.y))+.5;}';
const WALKED = 'bool walked(ivec2 h){return ((h.x+h.y+uPar)&1)==0;}';
ok(SL.includes(MARCH) && SL.includes(WALKED) && SL.includes('cw = Math.ceil(hw / 2)') && SL.includes('const par = C0 ? 1 - C0.par : 0'),
  'the march walks a picture half as wide, its pixel x the walk pixel 2x or 2x + 1 by the row and the frame');
{
  const hw = 9, hh = 6, cw = Math.ceil(hw / 2), seen = new Uint8Array(hw * hh);
  let agree = true;
  for (const par of [0, 1]) {
    const mine = new Set();
    for (let y = 0; y < hh; y++) for (let x = 0; x < cw; x++) { const hx = 2 * x + ((y + par) & 1); if (hx < hw) { seen[y * hw + hx]++; mine.add(y * hw + hx); } }
    for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) if ((((x + y + par) & 1) === 0) !== mine.has(y * hw + x)) agree = false;
  }
  ok(seen.every((v) => v === 1) && agree, 'over two frames every walk pixel is walked once, and the carrying pass knows which half was walked');
}

/* ---- the jitter turned each frame ---- */
ok(SL.includes('float j=fract(texelFetch(uBlue,ivec2(px)&ivec2(63),0).r+uJit);') && SL.includes('(n * 0.6180339887) % 1'),
  'the jitter is the blue tile\'s value turned on by the golden ratio\'s fraction each frame');
{
  /* the largest gap the first nine jitters a pixel is walked with (every other frame) leave in its span, against chance */
  const gap = (v) => { const s = v.slice().sort((a, b) => a - b); let g = s[0] + 1 - s[s.length - 1]; for (let i = 1; i < s.length; i++) g = Math.max(g, s[i] - s[i - 1]); return g; };
  const r = rng(7); let gTurn = 0, gWhite = 0;
  for (let p = 0; p < 400; p++) {
    const b = r(), t = [], w = [];
    for (let k = 0; k < 9; k++) { t.push((b + 2 * k * 0.6180339887) % 1); w.push(r()); }
    gTurn += gap(t) / 400; gWhite += gap(w) / 400;
  }
  ok(gTurn < 0.6 * gWhite, `the nine jitters of a pixel leave gaps of ${gTurn.toFixed(3)} of its span at most, where chance leaves ${gWhite.toFixed(3)}`);
}

/* ---- the running mean, as CARRY_FS mixes ---- */
const MIX = 'outColor=mix(hist,cur,mix(1.,on?uFresh:uFresh*.5,conf));', CLAMP = 'if(on)hist=clamp(hist,cur-sd*uClip-.004,cur+sd*uClip+.004);';
ok(SL.includes(MIX) && SL.includes(CLAMP) && LOOK.carry > 0 && LOOK.carry < 0.5, 'a share of each frame\'s walk mixed with what was carried, clamped to this frame\'s samples');
{
  /* each frame: the four or five walked samples round a pixel (each with its own grain), their mean this frame's answer
     and their spread the clamp's */
  const a = LOOK.carry, r = rng(11), frame = (t) => { const v = [0, 0, 0, 0, 0].map(() => t + gauss(r) * 2); const m = v.reduce((p, q) => p + q) / 5; return [m, sd(v)]; };
  const run = (truth, clip) => {
    let x = frame(truth(0))[0]; const out = [];
    for (let n = 1; n < 400; n++) { const [c, k] = frame(truth(n)); let h = x; if (clip) h = Math.min(c + k * LOOK.clip, Math.max(c - k * LOOK.clip, h)); x = h + (c - h) * a; out.push(x); }
    return out;
  };
  const s = sd(Array.from({ length: 4000 }, () => frame(0)[0]));
  const left = sd(run(() => 0, false).slice(50)) / s, want = Math.sqrt(a / (2 - a));
  ok(Math.abs(left - want) < 0.05 && left < 0.4, `the grain left is ${left.toFixed(2)} of one frame's (sqrt(a / (2 - a)) = ${want.toFixed(2)})`);
  const leftC = sd(run(() => 0, true).slice(50)) / s;
  /* a billow's edge goes by, ten times the grain: frames until it is within the grain of where it now is */
  const after = (clip) => { const o = run((n) => n >= 100 ? 10 * s : 0, clip); let k = 99; while (k < o.length && Math.abs(o[k] - 10 * s) > 1.5 * s) k++; return k - 98; };
  ok(after(true) <= after(false) / 2 && leftC < 0.5, `clamped, a change of ten times the grain is taken up in ${after(true)} frames, not ${after(false)}; the grain left ${leftC.toFixed(2)}`);
}

/* ---- where last frame had it: the walk's own pixels ---- */
ok(SL.includes('vec2 fp=min(floor((vec2(hp)+.5)*uRatio),uFull-1.)+.5,ndc=fp/uFull*2.-1.;') && SL.includes('vec2 kf=((cp.xy/cp.w*.5+.5)*uFull-.5)/uRatio-.5;')
  && SL.includes('vec3 Xe=A.xyz+rd*z0,X=A.xyz+rd*min(dS,z0);') && !SL.includes('uDrift'),
  'last frame\'s answer is looked for at the smoke\'s middle along the ray, through last frame\'s camera (not put back by the wind: measured worse)');
{
  /* the march's ray through walk pixel hp and the look-up's pixel of a point on it, both from the shader's lines: the
     same camera finds the same pixel, at one and two pixels of the screen to a CSS pixel */
  let worst = 0;
  for (const R of [2, 4]) for (const W of [1280, 2557]) for (let hp = 0; hp < Math.ceil(W / R); hp += 7) {
    const fp = Math.min(Math.floor((hp + 0.5) * R), W - 1) + 0.5, ndc = fp / W * 2 - 1, kf = ((ndc * 0.5 + 0.5) * W - 0.5) / R - 0.5;
    if (Math.floor((hp + 0.5) * R) <= W - 1) worst = Math.max(worst, Math.abs(kf - hp));
  }
  ok(worst < 1e-9, 'a point on a walk pixel\'s ray is found again in that walk pixel by last frame\'s camera, the camera unmoved');
}

/* ---- history that does not fit ---- */
ok(SL.includes('float tolH=(uPersp>.5?.03*zE+.1:.25)+1.5*(abs(sx)+abs(sy));') && SL.includes('float e=(texelFetch(uHistZ,hk,0).r-zE)/tolH,a=exp(-e*e);'),
  'last frame\'s samples are weighed by how near their walk length is to what this pixel\'s ray stops at, seen from last frame');
{
  const w = (zh, zE, slope) => { const tol = 0.03 * zE + 0.1 + 1.5 * slope, e = (zh - zE) / tol; return Math.exp(-e * e); };
  ok(w(12, 40, 0) < 1e-6 && w(40, 12, 0) < 1e-6 && w(40.3, 40, 0) > 0.9 && w(41, 40, 0.8) > 0.8,
    'a man walking through (12 m where the ground behind was 40) is not carried, nor the ground where he was; the ground is, sloping too');
}


/* ---- the steps ---- */
ok(SL.includes('carry ? LOOK.lo / 16 : LOOK.lo / 12') && LOOK.lo / 16 === 1.5 && LOOK.lo / 12 === 2,
  'no step longer than 1.5 m with the walk carried (a quarter of the coarse billows\' period), 2 m without');

console.log(fail ? fail + ' FAILED' : 'all ok');
process.exit(fail ? 1 : 0);

/* The last step 7.64.1: smoke lying close to the eye over open ground is not drawn in bands. The picture's smoke is added
   up along each pixel's ray in steps, and the step that reached what the ray stops at was counted whole, so the smoke
   counted ran on past the surface by up to a step: a sawtooth in the ray's length, one band for each whole step.
   Shape and direction, a second, no battle and no page (drawing only: the battle reads none of it). Reads the file the
   page runs (smoke-look.js) and runs the walk's own lines of stepping here, as JavaScript, through even smoke.
   node tests/test-laststep-7641.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path');
const SL = fs.readFileSync(path.join(GAME, 'smoke-look.js'), 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const grab = (src, start, end) => { const a = src.indexOf(start), b = src.indexOf(end, a + start.length); return a < 0 || b < 0 ? '' : src.slice(a, b + end.length); };

/* ---- the walk's lines ---- */
const walk = grab(SL, 'vec4 walk(vec2 px,ivec2 fp){', 'The rest of the way');
const STEP = 'float dt=min(persp>.5?max(.3+g*t,.3):dEven,uLookK2.y);', LAST = 'float dl=min(dt,t1-t);', SAMPLE = 'vec3 p=ro+rd*(t+dl*.5);', THROUGH = 'float Ts=exp(-sig*dl);', ON = 't+=dt;';
ok([STEP, LAST, SAMPLE, THROUGH, ON].every((s) => walk.includes(s)) && walk.indexOf(STEP) < walk.indexOf(LAST) && walk.indexOf(LAST) < walk.indexOf(SAMPLE),
  'the walk has the lines run below: the step, the last step cut to what is left of the way, its sample inside that part');
ok(walk.length > 0 && !walk.includes('exp(-sig*dt)') && !walk.includes('t+dt*j'), 'no step is counted whole any more, and no sample is taken a whole step on');

/* ---- the same lines as JavaScript, through even smoke (sigma 1 a metre: what is counted is then a length) ---- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* (Plume) the eye's steps: .3 m and g more a metre, from .3 m, and never longer than the longest step the page hands
   the walk (uLookK2.y: LOOK.lo / 12, 2 m); g is the ray's own (as many steps as its smoke needs span the stretch), .05
   here */
/* (Through the gaps 7.290) lo is the battle's billows' (smoke-billows.ts MODEL), which the page reads through LOOK */
const G = .05, M = STEP.match(/max\(([\d.]+)\+g\*t,([\d.]+)\)/) || [], LO = require(path.join(GAME, 'smoke-billows.js')).MODEL.lo;
const C = [+M[1], G, +M[2], SL.includes('LOOK.lo / 12') ? LO / 12 : NaN];
/* what the walk counts for a ray that meets its surface after L metres of smoke, and how far beyond the surface the end
   of its last step lies (its sample is somewhere in that step, by the pixel's noise j from 0 to 1) */
function counted(L, cut) {
  let t = 0, sum = 0, past = 0;
  for (let i = 0; i < 200 && t < L; i++) {
    const dt = clamp(C[0] + C[1] * t, C[2], C[3]), dl = cut ? Math.min(dt, L - t) : dt;
    sum += dl; past = Math.max(past, t + dl - L); t += dt;
  }
  return { sum, past };
}
let worstNew = 0, worstOld = 0, jumpNew = 0, jumpOld = 0, pastNew = 0, pastOld = 0, bands = 0, prevOld = null, prevNew = null, prevSur = 0;
for (let k = 5; k <= 3000; k++) {
  const L = k / 100, a = counted(L, true), b = counted(L, false);
  worstNew = Math.max(worstNew, Math.abs(a.sum - L)); worstOld = Math.max(worstOld, b.sum - L);
  pastNew = Math.max(pastNew, a.past); pastOld = Math.max(pastOld, b.past);
  if (prevNew != null) { jumpNew = Math.max(jumpNew, Math.abs(a.sum - prevNew)); jumpOld = Math.max(jumpOld, Math.abs(b.sum - prevOld)); }
  const sur = b.sum - L; if (sur > prevSur + .2) bands++;       // the surplus climbs back by a step: one more band
  prevNew = a.sum; prevOld = b.sum; prevSur = sur;
}
console.log('     counted beyond the ray, at most: ' + worstNew.toExponential(1) + ' m (as it was: ' + worstOld.toFixed(2) + ' m)');
console.log('     a centimetre more of ray adds at most ' + (jumpNew * 100).toFixed(1) + ' cm of smoke (as it was: ' + (jumpOld * 100).toFixed(0) + ' cm at once, ' + bands + ' times in 30 m)');
ok(worstNew < 1e-9 && worstOld > .35, 'through even smoke the walk counts the length of the ray, to the surface and no further (it ran on by up to ' + worstOld.toFixed(2) + ' m)');
ok(jumpNew < .0101 && jumpOld > .35 && bands > 20, 'no bands: a centimetre more of ray is never more than a centimetre more of smoke (it was a whole step at once, band after band)');
ok(pastNew < 1e-9 && pastOld > .35, 'no step of the walk reaches beyond what the ray stops at (one reached ' + pastOld.toFixed(2) + ' m beyond it, and its sample with it)');

console.log(fail ? fail + ' FAILED' : 'all ok');
process.exit(fail ? 1 : 0);

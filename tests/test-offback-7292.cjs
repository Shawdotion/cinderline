/* Off the page's back 7.292: the page goes on while the 3D view's shaders compile, and the motorway's easing asks only
   the points that moved. Shape and direction:
   - a program is handed back before the driver has built it (gl-core.js program): nothing asked of it that waits, one
     program for the same two sources asked twice, its uniforms looked up once, the first time they are read; how many
     are still compiling asked without waiting (programsLeft); with no KHR_parallel_shader_compile, built at once
   - the page (gl-world.js), its programs compiling: it comes up having waited on none, a frame is a card and not the 2D
     map, the 3D view asked for waits on nothing and comes on by itself when the driver is done, and 2D asked for
     meanwhile is the 2D map
   - the motorway's easing (motorway.js relax): the same line to the bit as asking every point each pass, in less time
   node tests/test-offback-7292.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);

/* The page, headless (gl-stub.cjs), its drawing files run once the stub's WebGL2 answers as a driver that compiles side
   by side does: no program done until the test says the driver is, and each question that waits for one counted. */
const R = require(path.join(TREE, '../tests/gl-stub.cjs')).load(TREE, { mem: false, draw: [] });
const gl = R.gl, X = { COMPLETION_STATUS_KHR: gl.COMPLETION_STATUS_KHR }, drv = { done: false, waits: 0 };
const COMPILE = gl.COMPILE_STATUS, LINK = gl.LINK_STATUS, ACTIVE = gl.ACTIVE_UNIFORMS, DONE = X.COMPLETION_STATUS_KHR;
gl.getExtension = (n) => (n === 'KHR_parallel_shader_compile' ? X : null);
gl.getShaderParameter = (s, k) => (k === COMPILE ? (drv.waits++, true) : k === DONE ? drv.done : true);
gl.getProgramParameter = (p, k) => (k === LINK ? (drv.waits++, true) : k === DONE ? drv.done : k === ACTIVE ? 0 : true);
document.documentElement = { classList: { add() {}, remove() {}, contains: () => false } };
/* the 2D map (district.js render), counted and not drawn: the stub has no 2D map to draw (its ground wants the page's
   own pictures), and gl-world.js keeps it as the render it falls back on */
R.run('globalThis.__maps=0;render=function(){globalThis.__maps++;};');
for (const f of ['gl-core.js', 'ragdoll.js', 'gl-world.js', 'gore-fx.js', 'places-fx.js'])
  vm.runInThisContext(fs.readFileSync(path.join(TREE, f), 'utf8'), { filename: path.join(TREE, f) });
const C = globalThis.CinderGLCore, GL = globalThis.CinderGL, S = CinderSim.Simulation, MW = CinderWar.motorwayModel;
const loadWaits = drv.waits;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* a WebGL2 of the test's own, for gl-core alone: a driver that compiles side by side (or cannot say), counting the
   programs made and the questions that wait for one */
function driver(parallel) {
  const T = { made: 0, waits: 0, done: false }, CS = 0x91b1;
  const g = { VERTEX_SHADER: 1, FRAGMENT_SHADER: 2, COMPILE_STATUS: 3, LINK_STATUS: 4, ACTIVE_UNIFORMS: 5,
    getExtension: (n) => (parallel && n === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: CS } : null),
    createProgram: () => ({ n: ++T.made }), createShader: (t) => ({ t }),
    shaderSource() {}, compileShader() {}, attachShader() {}, linkProgram() {}, deleteShader() {},
    getShaderParameter: (s, k) => (k === 3 ? (T.waits++, true) : k === CS ? T.done : true),
    getProgramParameter: (p, k) => (k === 4 ? (T.waits++, true) : k === CS ? T.done : k === 5 ? 1 : true),
    getActiveUniform: () => ({ name: 'uSun' }), getUniformLocation: (p, n) => ({ p, n }),
    getShaderInfoLog: () => '', getProgramInfoLog: () => '' };
  return { g, T };
}

test('a program is handed back before the driver has built it, and asked how it went the first time it is used', () => {
  const { g, T } = driver(true);
  const a = C.program(g, 'VS', 'FS', 'ground');
  assert.ok(a.p && T.made === 1 && T.waits === 0, 'handed back with nothing waited on: ' + JSON.stringify(T));
  const b = C.program(g, 'VS', 'FS', 'ground again');
  assert.ok(b.p === a.p && T.made === 1, 'the same two sources asked for twice are one program');
  assert.equal(C.programsLeft(g), 1, 'one still compiling, said without waiting');
  T.done = true;
  assert.equal(C.programsLeft(g), 0, 'and none when the driver is done');
  assert.ok(a.u.uSun && T.waits > 0, 'its uniforms looked up when first read');
  const w = T.waits;
  assert.ok(b.u.uSun === a.u.uSun && T.waits === w, 'the second asks nothing again, and has the first one\'s locations');
  const old = driver(false);
  C.program(old.g, 'VS', 'FS', 'ground');
  assert.ok(old.T.waits >= 3, 'a browser that cannot say whether it is done builds it at once, as it always did');
});

test('the page goes on while the 3D view\'s shaders compile: a card, not the 2D map, and the view on by itself', async () => {
  assert.ok(GL.preparing && GL.wanted && !GL.active && loadWaits === 0,
    'the page comes up with its programs compiling, having waited on none: ' + JSON.stringify({ preparing: GL.preparing, wanted: GL.wanted, active: GL.active, loadWaits }));
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 0, factions: ['coalition', 'federation'],
    environment: 'woodland', mode: 'skirmish', mapSize: 240, squads: 2, armour: 'none', transport: 'none', fireSupport: 'none' };
  const sim = new S(3); sim.setAutoplay(true); R.use(sim); for (let i = 0; i < 3; i++) R.step();
  const said = []; __stubField.getContext('2d').fillText = (t) => { said.push(String(t)); };
  const w0 = drv.waits;
  R.frame();
  assert.ok(said.some((t) => /shaders are compiling/.test(t)) && __maps === 0, 'a frame is the card, not the map: ' + said.join(' | '));
  assert.equal(GL.setActive(true), false, 'the 3D view asked for (a man\'s eye, the director\'s cut) is not on yet');
  assert.ok(GL.on3D() && drv.waits === w0, 'and is wanted, no program waited on: ' + (drv.waits - w0));
  GL.setActive(false); R.frame();
  assert.equal(__maps, 1, '2D asked for meanwhile: the 2D map');
  GL.setActive(true);
  await new Promise((r) => setTimeout(r, 350));
  assert.ok(GL.preparing && !GL.active && drv.waits === w0, 'still compiling: the page still asks without waiting');
  drv.done = true;
  for (let k = 0; k < 60 && !GL.active; k++) await new Promise((r) => setTimeout(r, 50));
  assert.ok(GL.active && !GL.preparing, 'the driver done, the 3D view comes on by itself');
  const d0 = R.stats.draws, m0 = __maps; R.frame();
  assert.ok(R.stats.draws > d0 && __maps === m0, 'and draws, the 2D map not drawn: ' + (R.stats.draws - d0) + ' draws');
});

/* the easing as 7.291 had it, every point's curvature asked again each pass, and the line laid out at ds again: the
   reference the new one must equal to the bit */
function menger(ax, ay, bx, by, cx, cy) {
  const ux = bx - ax, uy = by - ay, vx = cx - bx, vy = cy - by, wx = cx - ax, wy = cy - ay;
  const d = Math.hypot(ux, uy) * Math.hypot(vx, vy) * Math.hypot(wx, wy);
  return d > 1e-12 ? 2 * (ux * vy - uy * vx) / d : 0;
}
function easedAskingEvery(L0, kmax) {
  const n = L0.length, X = Float64Array.from(L0, (p) => p[0]), Y = Float64Array.from(L0, (p) => p[1]), mark = new Uint8Array(n);
  const reach = Math.round(MW.relaxReach / MW.ds);
  let passes = 0, worst = 0;
  for (; passes < MW.relaxPasses; passes++) {
    mark.fill(0); let any = false; worst = 0;
    for (let i = 1; i + 1 < n; i++) {
      const k = Math.abs(menger(X[i - 1], Y[i - 1], X[i], Y[i], X[i + 1], Y[i + 1]));
      if (k > worst) worst = k;
      if (k > kmax) { any = true; for (let j = Math.max(1, i - reach); j <= Math.min(n - 2, i + reach); j++) mark[j] = 1; }
    }
    if (!any) break;
    for (let i = 1; i + 1 < n; i++) if (mark[i]) { X[i] += 0.5 * ((X[i - 1] + X[i + 1]) / 2 - X[i]); Y[i] += 0.5 * ((Y[i - 1] + Y[i + 1]) / 2 - Y[i]); }
  }
  const out = [[X[0], Y[0]]];
  let carry = 0;
  for (let i = 0; i + 1 < n; i++) {
    const L = Math.hypot(X[i + 1] - X[i], Y[i + 1] - Y[i]); if (!(L > 1e-9)) continue;
    let t = MW.ds - carry;
    while (t <= L) { out.push([X[i] + (X[i + 1] - X[i]) * t / L, Y[i] + (Y[i + 1] - Y[i]) * t / L]); t += MW.ds; }
    carry = L - (t - MW.ds);
  }
  if (Math.hypot(X[n - 1] - out[out.length - 1][0], Y[n - 1] - out[out.length - 1][1]) > 0.5) out.push([X[n - 1], Y[n - 1]]);
  return { line: out, passes, worst };
}

test('the motorway\'s easing asks only the points that moved: the same line to the bit, in less time', () => {
  /* three straights of 3 km, two corners far too tight for the design speed */
  const L0 = []; let x = 0, y = 0, h = 0;
  for (const [len, turn] of [[3000, 0.35], [3000, -0.5], [3000, 0]]) {
    for (let s = 0; s < len; s += MW.ds) { L0.push([x, y]); x += MW.ds * Math.cos(h); y += MW.ds * Math.sin(h); }
    h += turn;
  }
  L0.push([x, y]);
  const kmax = 1 / (MW.Rmin() * 1.1);
  const best = (f) => { let t = Infinity, r; for (let k = 0; k < 5; k++) { const a = performance.now(); r = f(); t = Math.min(t, performance.now() - a); } return [r, t]; };
  const [now, tNow] = best(() => MW.kit.relax(L0, kmax)), [ref, tRef] = best(() => easedAskingEvery(L0, kmax));
  assert.ok(now.passes > 100 && now.passes === ref.passes && now.worst === ref.worst, 'the same passes and the same worst bend: ' + now.passes + ' / ' + ref.passes);
  assert.equal(now.line.length, ref.line.length, 'as many points');
  for (let i = 0; i < ref.line.length; i++)
    assert.ok(now.line[i][0] === ref.line[i][0] && now.line[i][1] === ref.line[i][1], 'point ' + i + ' the same to the bit');
  console.log('  ' + L0.length + ' points, ' + now.passes + ' passes: ' + tRef.toFixed(1) + ' ms asking every point, ' + tNow.toFixed(1) + ' ms asking the moved');
  assert.ok(tNow < tRef * 0.7, 'in less time: ' + tNow.toFixed(1) + ' against ' + tRef.toFixed(1) + ' ms');
});

(async () => {
  let n = 0;
  for (const [name, f] of tests) { await f(); console.log('PASS ' + name); n++; }
  console.log(n + '/' + tests.length);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });

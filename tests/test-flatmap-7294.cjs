/* The flat map 7.294: the page opens in the 3D view wherever the browser can draw one, and nothing kept in the browser
   puts it on the 2D map. Shape and direction:
   - a '2d' an earlier edition kept (cinderline.renderer) does not decide the view, and is let go
   - a switch to 2D, by the button or by a lost WebGL context, is this page's alone: nothing is written to keep
   - a lost context puts the page on the 2D map and says so on the screen
   - `?renderer=2d` in the address still opens the 2D map (the tools ask for a view that way)
   - a browser that cannot start the 3D view at all is on the 2D map and is told so, once
   node tests/test-flatmap-7294.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);

/* the page, headless (gl-stub.cjs), with a browser that kept '2d' as his did, and a canvas that keeps its listeners */
const R = require(path.join(TREE, '../tests/gl-stub.cjs')).load(TREE, { mem: false, draw: [] });
const kept = new Map([['cinderline.renderer', '2d']]), writes = [];
globalThis.localStorage = { getItem: (k) => (kept.has(k) ? kept.get(k) : null), setItem: (k, v) => { writes.push(k + '=' + v); kept.set(k, String(v)); },
  removeItem: (k) => { kept.delete(k); } };
const make = document.createElement;
document.createElement = (t) => { const c = make(t); c.on = {}; c.addEventListener = (n, f) => { c.on[n] = f; }; return c; };
const run = (f) => vm.runInThisContext(fs.readFileSync(path.join(TREE, f), 'utf8'), { filename: path.join(TREE, f) });
for (const f of ['gl-core.js', 'ragdoll.js', 'gl-world.js']) run(f);
const GL = globalThis.CinderGL;
const tests = []; const test = (n, f) => tests.push([n, f]);

test('a 2D map an earlier edition kept does not decide the view, and is let go', () => {
  assert.ok(GL.available && GL.active, 'the page opens in the 3D view: ' + JSON.stringify({ available: GL.available, active: GL.active }));
  assert.ok(!kept.has('cinderline.renderer'), 'what was kept is let go: ' + kept.get('cinderline.renderer'));
});

test('a switch to 2D is this page\'s alone: nothing written to keep it', () => {
  assert.equal(GL.setActive(false), false, 'the button\'s 2D');
  assert.equal(GL.setActive(true), true, 'and back');
  assert.deepEqual(writes, [], 'nothing kept for the next load');
});

test('a lost context: the 2D map, said on the screen, and nothing kept', () => {
  const said = [];
  globalThis.CinderDirectorUI = { toast: (t, k) => said.push([t, k]) };
  GL.canvas.on.webglcontextlost({ preventDefault() {} });
  assert.ok(!GL.active && !GL.available && GL.lost, 'this page on the 2D map');
  assert.ok(said.length === 1 && said[0][1] === 'bad' && /[Rr]eload/.test(said[0][0]), 'said, with what to do: ' + JSON.stringify(said));
  assert.equal(GL.setActive(true), false, 'no 3D view to switch to on this page');
  assert.deepEqual(writes, [], 'and nothing kept: a reload has the 3D view again');
});

test('?renderer=2d in the address still opens the 2D map', () => {
  location.search = '?renderer=2d';
  run('gl-world.js');
  const G2 = globalThis.CinderGL;
  assert.ok(G2 !== GL && G2.available && !G2.active, 'asked for in the address, the 2D map: ' + JSON.stringify({ available: G2.available, active: G2.active }));
  assert.deepEqual(writes, [], 'nothing kept');
});

test('a browser that cannot start the 3D view is on the 2D map, and is told so', async () => {
  const said = [];
  globalThis.CinderDirectorUI = { toast: (t, k) => said.push([t, k]) };
  location.search = '';
  document.createElement = (t) => { const c = make(t); c.getContext = (k) => (k === 'webgl2' ? null : make(t).getContext(k)); c.addEventListener = () => {}; return c; };
  run('gl-world.js');
  const G3 = globalThis.CinderGL;
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(!G3.available && !G3.active, 'the 2D map');
  assert.ok(said.length === 1 && said[0][1] === 'bad' && /could not start the 3D view/.test(said[0][0]), 'said once, with what may help: ' + JSON.stringify(said));
});

(async () => {
  let n = 0;
  for (const [name, f] of tests) {
    try { await f(); console.log('PASS ' + name); n++; } catch (e) { console.log('FAIL ' + name + '\n  ' + e.message); }
  }
  console.log(n + '/' + tests.length);
  process.exit(n === tests.length ? 0 : 1);
})();

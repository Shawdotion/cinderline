/* A core of its own 7.334: a watched battle fought in a worker (battle-worker.js, paced by the page), the page drawing its
   ghost (ghost.js, ghost-relay.js, ghost-thread.js). Shape and direction, not numbers.
   One battle, headless: the real ghost-thread.js on a stand-in page (no document of its own, the link over Node's
   worker_threads) and the real battle-worker.js in a worker, as the page would have them. */
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const { Worker } = require('worker_threads');
const GAME = process.env.TREE ? path.resolve(process.env.TREE) : path.join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation;
require(path.join(GAME, 'atlas-place.js')); S.runOnHere = true; require(path.join(GAME, 'run-on.js'));
let n = 0;
const test = (name, f) => { f(); console.log('PASS ' + name); n++; };

test('The ghost loads with the battle, its relay after the points it watches, the switch last of the page\'s', () => {
  const list = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  const at = list.indexOf('portraits.js');
  assert(list.indexOf('ghost.js') >= 0 && list.indexOf('ghost.js') < at, 'ghost.js with the battle');
  /* the relay watches the battle at the outlet's points (outlet.ts) and wraps nothing, so a script of the battle may come
     after it: covered.js (7.395) and fought.js (Already fought 7.407), which writes a battle down through it, do */
  const relay = list.indexOf('ghost-relay.js');
  assert(relay > list.indexOf('ghost.js') && relay > list.indexOf('outlet.js') && list.indexOf('outlet.js') >= 0 && relay < at, 'ghost-relay.js after ghost.js and outlet.js, with the battle');
  assert.equal(list[list.length - 1], 'ghost-thread.js');
});

/* a 360 m skirmish of twelve sections a side, armour, transport and fire support */
const CASE = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off', drones: 1, factions: ['coalition', 'federation'],
  environment: 'woodland', mode: 'skirmish', mapSize: 360, squads: 12, armour: 'auto', transport: 'seeded', fireSupport: 'combined' };

test('A battle names its tasks from the first, whatever was fought before it in the same page', () => {
  S.settings = JSON.parse(JSON.stringify(CASE));
  const a = new S(7), first = S._newTask('DEFEND', { x: 0, y: 0 }, {}).id;
  for (let k = 0; k < 60; k++) a.step(a.stepSeconds || 1 / 60);
  S.settings = JSON.parse(JSON.stringify(CASE));
  new S(7);
  assert.equal(S._newTask('DEFEND', { x: 0, y: 0 }, {}).id, first);
});

/* the stand-in page: a document that has nothing, nothing kept, the battle fought in a Node worker */
let sounds = 0, soundsBefore = 0;
globalThis.document = { readyState: 'complete', querySelector: () => null, addEventListener() {} };
globalThis.localStorage = { getItem: () => null, setItem() {} };
const DUMPS = new Map();
globalThis.CinderLink = { why: () => null, start(spec, hooks) {
  return new Promise((resolve) => {
    const w = new Worker(path.join(GAME, 'battle-worker.js'), { workerData: { root: GAME } });
    const handle = { ready: null,
      call(op, args, touched) { w.postMessage(touched ? { t: 'call', op, args, touched } : { t: 'call', op, args }); },
      ack(step, lead) { w.postMessage({ t: 'ack', step, lead }); },
      stop() { w.postMessage({ t: 'stop' }); setTimeout(() => w.terminate(), 100); } };
    w.on('message', (m) => {
      /* the hot fields every 30 steps; every 120, everything sent again and every field compared */
      if (m.t === 'loaded') { w.postMessage({ proto: 1, ...spec, ghostCheck: 30, ghostCheckLevel: 0, ghostFull: 120, t: 'start' }); return; }
      if (m.t === 'ready') { handle.ready = m; resolve({ handle, reason: null }); return; }
      if (m.t === 'stepped') { if (m.ghostDump) DUMPS.set(m.step, m.ghostDump); hooks.stepped(m); return; }
      if (m.t === 'error') { console.error('FAIL the worker failed: ' + m.message); process.exit(1); }
    });
    w.on('error', (e) => { console.error('FAIL the worker failed: ' + e.message); process.exit(1); });
  });
} };
globalThis.launchOperation = function (seed, auto) { S.settings = JSON.parse(JSON.stringify(CASE)); const g = new S(seed); g.onSound = () => { sounds++; }; g.setAutoplay(auto); globalThis.sim = g; return g; };
/* the page's radio watches what goes over the net (the relay brings over only what the page watches) */
S.outlet.watch('transmit', { after() { } });
require(path.join(GAME, 'ghost-thread.js'));
const TH = globalThis.CinderThread;

test('By its size: a battle of fewer men than the line is fought on the page, as before', () => {
  assert.equal(S.threadModel.on, false);
  assert.equal(S.threadModel.auto, true);
  const g = launchOperation(7, true);
  assert(g.units.length < S.threadModel.autoMen, g.units.length + ' men');
  assert.equal(TH.sim, null);
});

/* the same battle fought headless to the step of the order, for its sounds */
const ORDER_AT = 4, END = 8;
S.settings = JSON.parse(JSON.stringify(CASE));
const alone = new S(7); alone.setAutoplay(true);
let heard = 0; alone.onSound = () => { heard++; };
const h = alone.stepSeconds || 1 / 60;
let K = 0;
while (alone.time < ORDER_AT - 1e-9) { alone.step(h); K++; }

S.threadModel.on = true;
launchOperation(7, true);
const ghost = globalThis.sim;
let checks = 0, fulls = 0, bad = null, ordered = false, answer = null;
function frame() {
  if (S.threadModel.stats.why && !TH.sim) { console.error('FAIL fell back to the page: ' + S.threadModel.stats.why); process.exit(1); }
  for (let k = 0; k < 2 && TH.due(); k++) {
    TH.lay();
    const d = DUMPS.get(TH.state.laid);
    if (d) {
      DUMPS.delete(TH.state.laid);
      if (d.level === 2) fulls++; else checks++;
      const x = S.ghostCompare(d, ghost.ghostDump(d.level), 3, d.level === 2);
      if (x.length && !bad) bad = { t: ghost.time, level: d.level, x };
    }
    if (TH.state.laid === K) soundsBefore = sounds;
  }
  if (!ordered && ghost.time >= ORDER_AT - 1e-9) {
    ordered = true;
    ghost.setAutoplay(false);
    const mine = ghost.units.filter((u) => u && u.alive && u.team === 0 && !u.zombie).slice(0, 6).map((u) => u.id);
    const c = ghost.units[mine[0]], pt = { x: Math.min(ghost.map.w - 2, c.x + 12), y: Math.min(ghost.map.h - 2, c.y + 4) };
    ghost.command(mine, 'move', pt);
    /* a forced assault goes over the net: said once, on the page, when given */
    const more = ghost.units.filter((u) => u && u.alive && u.team === 0 && !u.zombie).slice(6, 12).map((u) => u.id);
    answer = ghost.groupOrder(more, 'assault', pt, { force: true });
  }
  if (ghost.time >= END) return finish();
  setImmediate(frame);
}
function finish() {
  test('The ghost and the battle set up the same (the seed it was launched with), and the worker stays a few steps ahead', () => {
    assert.equal(S.threadModel.stats.why, null);
    assert(TH.state.lead >= 3 && TH.state.lead <= S.threadModel.leadMax, 'lead ' + TH.state.lead);
  });
  test('The ghost is the battle: the hot fields at every check, every field after everything is sent again', () => {
    assert(checks >= 8 && fulls >= 2, checks + ' checks, ' + fulls + ' full');
    assert(!bad, bad && 'at ' + bad.t.toFixed(2) + ' s, level ' + bad.level + ': ' + JSON.stringify(bad.x).slice(0, 400));
    assert.equal(S.threadModel.stats.orders, 3);
    assert.equal(ghost.autoplay, false);
  });
  test('An order has its answer on the page at once, and what it said over the net is not said again by the worker', () => {
    assert(answer && answer.forced === true && answer.men > 0, 'answer ' + JSON.stringify(answer));
    assert(S.ghostModel.relayStats.skipped >= 1, 'the assault\'s transmission was replayed');
  });
  test('The ghost plays the sounds the battle makes, each once', () => {
    assert(heard > 0, 'no sound in the first ' + ORDER_AT + ' s');
    assert.equal(soundsBefore, heard);
  });
  test('A man the player would take is held back while the battle is fought on its own core, and it stays there', () => {
    const u = ghost.units.find((x) => x && x.alive && x.team === 0 && !x.zombie);
    assert.equal(ghost.possess(u), false);
    assert.equal(S.threadModel.stats.held, 1);
    assert.equal(TH.sim, ghost);
  });
  TH.stop(null);
  console.log(n + ' passed');
  setTimeout(() => process.exit(0), 300);
}
setImmediate(frame);

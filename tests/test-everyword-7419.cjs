/* Every word 7.419: the page's copy of a battle fought on a thread of its own has the radio's log call by call (ghost.ts
   callsDiff), and a battle of the draw is fought there (ghost-thread.ts, battle-worker.ts: said). Shapes and directions:
   - a page that asks the log for what is newer than the last call it heard hears every call, however it was put on the net
   - what becomes of a call (dropped, stopped) is on the copy in the step it happens
   - when the log is full a new call sends itself, and not the log again
   - a call an order said on the page gives way, whole, to the battle's own of that id
   - a launch that writes its line in the log keeps its thread, and the line is there once, before the battle's first step and after
   node tests/test-everyword-7419.cjs */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { Worker } = require('node:worker_threads');
const GAME = process.env.TREE ? path.resolve(process.env.TREE) : path.join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, DT = 1 / 30, quiet = console.info;
let n = 0, bad = 0; const test = (name, f) => { try { f(); console.log('PASS ' + name); n++; } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n')[0]); } };
const SET = { aiProfile: 'tactical', mode: 'skirmish', environment: 'barren', mapSize: 260, squads: 2, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', fires: 'off',
  drones: 0, factions: ['coalition', 'federation'], armour: 'none', transport: 'none', fireSupport: 'none', trees: 'none' };
const battle = () => { S.settings = JSON.parse(JSON.stringify(SET)); const s = new S(7); s.setAutoplay(true); return s; };

const A = battle(), B = battle(), size = [];
const step = () => { A.step(DT); const D = A.ghostDiff(); size.push(D.mem.radioLog ? JSON.stringify(D.mem.radioLog).length : 0); B.ghostApply(structuredClone(D)); };
let k = 0;
/* a call of the test's own, from a station (no hands to be busy), on a net nobody else is on, so that nothing puts it off */
const STATION = { id: 'test:guns', station: true, alive: true, team: 0, callsign: 'HAMMER' };
const call = (o) => A.transmit({ from: STATION, net: 'TEST:' + k++, text: 'ALL STATIONS, WAIT. OUT.', type: 'TEST', priority: 'flash', ...o });

test('A call said at once is heard on the copy, though a later one was heard before it could have come', () => {
  const heard = { up: -1, ids: new Set() }, said = [];
  const poll = () => { const f = B.radioTraffic('all', heard.up); if (f.length) heard.up = Math.max(heard.up, ...f.map((r) => r.time)); for (const r of f) heard.ids.add(r.id); };
  for (let i = 0; i < 90; i++) { if (i % 7 === 3) said.push(call()); step(); if (i % 8 === 0) poll(); }
  for (let i = 0; i < 9; i++) step(); poll();
  assert(said.length > 10 && said.every(Boolean));
  const lost = said.filter((r) => !heard.ids.has(r.id)); assert.equal(lost.length, 0, lost.length + ' of ' + said.length + ' never heard');
});
test('What becomes of a call is on the copy in the same step', () => {
  const a = call(), b = call(); step(); const on = (r) => B.radioLog.find((x) => x.id === r.id);
  assert(on(a) && !on(a).dropped && !on(b).stop);
  a.time = Infinity; a.dropped = true; b.stop = { at: .4, hold: .2, why: 'hit' }; step();
  assert.equal(on(a).time, Infinity); assert.equal(on(a).dropped, true); assert.deepEqual(on(b).stop, b.stop);
});
test('With the log full, a new call sends itself and not the log', () => {
  for (let i = 0; i < 260 && A.radioLog.length < 240; i++) call(); assert.equal(A.radioLog.length, 240); step(); for (let i = 0; i < 5; i++) step();
  const whole = JSON.stringify(A.radioLog).length; call(); step();
  assert(size.at(-1) > 0 && size.at(-1) < whole / 20, size.at(-1) + ' of ' + whole + ' characters');
  assert.deepEqual(B.radioLog.map((r) => [r.id, String(r.time), r.text]), A.radioLog.map((r) => [r.id, String(r.time), r.text]));
});
test('A call an order said on the page gives way to the battle\'s of the same number, and leaves nothing on it', () => {
  B.radioLog.push({ id: A.radioSerial, time: B.time, text: 'SAID ON THE PAGE', cut: true, page: 1 });
  const r = call(); A.ghostForget({ mem: ['radioLog'] }); step(); const on = B.radioLog.find((x) => x.id === r.id);
  assert.equal(on.text, r.text); assert(!on.cut && !('page' in on)); assert.equal(B.radioLog.length, A.radioLog.length);
});

test('A call the page also holds elsewhere is not written over when what holds it moves on to another', () => {
  const r = call(); step(); const it = B.radioLog.find((x) => x.id === r.id);
  B.radioLog[B.radioLog.indexOf(it)] = { ...it }; B._onAirHere = B.radioLog.find((x) => x.id === r.id);      // one record in two places, as a setup makes it
  A.ghostForget({ mem: ['radioLog'] }); step(); B._onAirHere.text = 'THE NEXT CALL';
  assert.equal(B.radioLog.find((x) => x.id === r.id).text, r.text);
});

/* the stand-in page, as test-owncore-7334.cjs has it: no document of its own, the battle in a Node worker */
globalThis.document = { readyState: 'complete', querySelector: () => null, addEventListener() {} };
globalThis.localStorage = { getItem: () => null, setItem() {} };
let worker = null;
globalThis.CinderLink = { why: () => null, start: (spec, hooks) => new Promise((resolve) => {
  const w = worker = new Worker(path.join(GAME, 'battle-worker.js'), { workerData: { root: GAME } });
  const handle = { ready: null, call() {}, ack(s, lead) { w.postMessage({ t: 'ack', step: s, lead }); }, stop() { w.terminate(); } };
  w.on('message', (m) => { if (m.t === 'loaded') w.postMessage({ proto: 1, ...spec, extras: [], t: 'start' }); else if (m.t === 'ready') { handle.ready = m; resolve({ handle, reason: null }); } else if (m.t === 'stepped') hooks.stepped(m); else if (m.t === 'error') { console.log('FAIL the worker: ' + m.message); process.exit(1); } });
}) };
const LINE = ['THE DRAW', 'A TEST OF THE LAUNCH · Two sections meet.'];
globalThis.launchOperation = (seed) => { S.settings = JSON.parse(JSON.stringify(SET)); const g = new S(seed); g.setAutoplay(true); globalThis.sim = g; g.randomSkirmish = { said: LINE }; g.log(...LINE); };
console.info = () => {}; require(path.join(GAME, 'ghost-thread.js')); S.threadModel.on = true; launchOperation(7);
const g = globalThis.sim, lines = () => g.events.filter((e) => e.title === LINE[0]), first = lines().length, from = Date.now();
(function frame() {
  const TH = globalThis.CinderThread, why = S.threadModel.stats.why;
  while (TH.due() && g.time < 1) TH.lay();
  if (!why && g.time < 1 && Date.now() - from < 90000) return void setTimeout(frame, 5);
  console.info = quiet;
  test('A battle of the draw is fought on a thread of its own, and says its line once', () => {
    assert.equal(why, null); assert.equal(TH.sim, g); assert(g.time >= 1, 'it did not run');
    assert.equal(first, 1); assert.equal(lines().length, 1); assert.equal(lines()[0].body, LINE[1]);
  });
  console.log(n + ' passed' + (bad ? ', ' + bad + ' failed' : '')); if (worker) worker.terminate(); process.exit(bad ? 1 : 0);
})();

/* Seed 7.1, the battle off the main thread (stage 1): shape and direction, in seconds.
   1. a headless battle has no publish hook and runs nothing new; attaching a snapshot puts the hook last of the step
   2. the engine reports a publish system that writes
   3. after a step the table's rows are the live men (place, side, flags), and the reader copies them whole
   4. a household trial fought in a worker thread through the protocol gives the same outcome, to the JSON, as the
      same trial fought on this thread; the worker's schema hashes agree with this thread's
   The 30-second big battle, and the measures, are harness/thread-proof.cjs. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const { Worker } = require('node:worker_threads');
const ROOT = GAME;
for (const [, f] of fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(ROOT, f)); }
const S = CinderSim.Simulation, CS = CinderSnapshot, E = CinderEngine;
let failed = 0;
const ok = (cond, what) => { console.log((cond ? 'PASS ' : 'FAIL ') + what); if (!cond) failed++; };

function battle(settings, seed) {
  const keep = S.settings;
  try { S.settings = JSON.parse(JSON.stringify(settings)); const s = new S(seed); s.setAutoplay(true); return s; } finally { S.settings = keep; }
}

/* 1. headless: no hook; attached: the hook, last */
const house = { squads: 3, mapSize: 120, mode: 'survival', scenario: 'house' };
const a = battle(house, 2);
a.step(1 / 30);
ok(!S.stepFrame.end.some((h) => h.name === 'enginePublish'), 'a headless battle has no publish hook');
const snap = CS.attach(a, CS.create(a.units.length, CS.countObjects(a), { shared: true }));
const names = S.stepFrameOrder().end;
ok(names[names.length - 1] === 'enginePublish', 'with a snapshot attached the publish hook is the last of the step (' + names.length + ' end hooks)');

/* 2. a publish system may not write */
E.system({ name: 'test.badPublish', phase: 'publish', writes: ['units'], when: () => false, run() {} });
ok(E.check().conflicts.some((c) => c.startsWith('test.badPublish')), 'check() reports a publish system that writes');
E.system({ name: 'test.badPublish', phase: 'publish', writes: [], when: () => false, run() {} });

/* 3. rows equal live men; the reader copies them whole */
for (let i = 0; i < 30; i++) a.step(1 / 30);
const pic = CS.picture(snap);
ok(pic.read(0), 'the reader takes a new snapshot');
const f = pic.cur;
let same = f.menRows === a.units.length;
for (let i = 0; i < a.units.length && same; i++) {
  const u = a.units[i];
  same = f.men.col.id[i] === u.id && f.men.col.x[i] === u.x && f.men.col.y[i] === u.y && f.men.col.team[i] === u.team && !!(f.men.col.flags[i] & CS.FLAG.alive) === !!u.alive;
}
ok(same, 'after a step the rows are the live men (' + f.menRows + ' rows, step ' + f.step + ', t ' + f.time.toFixed(3) + ')');
ok(f.time === a.time && snap.header[CS.HEADER.publishes] === 31, 'one publish at attach and one for each of the 30 steps since');
CS.detach(a);

/* 4. a trial in the worker = the trial here */
const H = S.householdNew({ seed: 7, name: 'Test', lord: 'Sir T' });
const men = H.market.slice(0, 2).map((m) => { S.householdHire(H, m.id); return m.id; });
H.purse = 9999;
const trial = { kind: 'lists', men: [H.men[0].id], rung: 3, arms: 'blunts', n: 2, waves: 2, place: 'green' };
const settings = S.householdTrialSettings(H, trial);
const here = battle(settings, 11);
for (let i = 0; i < 900 * 30 && !here.result; i++) here.step(1 / 30);
const want = JSON.stringify(here.householdOutcome());

const w = new Worker(path.join(ROOT, 'battle-worker.js'), { workerData: { root: ROOT } });
const t0 = Date.now();
let ready = null;
w.on('message', (m) => {
  if (m.t === 'ready') ready = m;
  else if (m.t === 'result') w.postMessage({ t: 'ask', id: 1, view: 'householdOutcome' });
  else if (m.t === 'answer') {
    ok(ready && ready.hashes.men === CS.hashes.men && ready.hashes.objects === CS.hashes.objects, 'the worker\'s schema hashes agree with this thread\'s');
    ok(JSON.stringify(m.value) === want, 'a trial fought in the worker has the same outcome as here (' + (m.value && m.value.result) + ', ' + men.length + ' hired, ' + (Date.now() - t0) + ' ms)');
    w.postMessage({ t: 'stop' });
  } else if (m.t === 'error') { ok(false, 'worker error: ' + m.message); w.terminate(); }
});
w.on('exit', () => { console.log(failed ? failed + ' FAILED' : 'all passed'); process.exit(failed ? 1 : 0); });
w.postMessage({ t: 'start', proto: 1, settings, seed: 11, autoplay: true, h: 1 / 30, steps: 900 * 30, clocked: false, onSound: false, snapshot: true });

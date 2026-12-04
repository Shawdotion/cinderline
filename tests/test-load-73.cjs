/* Speed 7.3, loading: shapes and directions, in seconds.
   1. a battle worker says 'loaded' once its scripts are in, before it is given anything
   2. a spare worker that waited after loading fights the same battle, to the digest, as one given it at once
   3. CinderLink has prewarm, which makes no spare where no worker can be used, and the loading switch is on
   node tests/test-load-73.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const { Worker } = require('node:worker_threads');
const ROOT = GAME;
let failed = 0;
const ok = (cond, what) => { console.log((cond ? 'PASS ' : 'FAIL ') + what); if (!cond) failed++; };

/* A short house battle in a worker; `wait` ms after 'loaded' before it is given the battle (a spare's wait). */
function fight(wait) {
  return new Promise((done, no) => {
    const w = new Worker(path.join(ROOT, 'battle-worker.js'), { workerData: { root: ROOT } });
    const seen = [];
    const settings = { squads: 3, mapSize: 120, mode: 'survival', scenario: 'house' };
    w.on('message', (m) => {
      seen.push(m.t);
      if (m.t === 'loaded') setTimeout(() => w.postMessage({ t: 'start', proto: 1, settings, seed: 4, autoplay: true, h: 1 / 30, steps: 20 * 30, clocked: false, snapshot: false, digest: { every: 30 } }), wait);
      else if (m.t === 'result') w.postMessage({ t: 'ask', id: 1, view: 'proofLine' });
      else if (m.t === 'answer') { w.postMessage({ t: 'stop' }); done({ seen, line: m.value }); }
      else if (m.t === 'error') { w.terminate(); no(new Error(m.message)); }
    });
    w.on('error', no);
  });
}

(async () => {
  const [now, spare] = await Promise.all([fight(0), fight(1500)]);
  ok(now.seen[0] === 'loaded' && spare.seen[0] === 'loaded', 'a worker says it has loaded before it is given anything');
  ok(now.line.digest && now.line.digest === spare.line.digest && now.line.steps === spare.line.steps,
    'a spare that waited fights the battle a worker started at once fights (' + now.line.steps + ' steps, ' + now.line.digest.split(' ').length + ' digests)');

  for (const [, f] of fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(ROOT, f)); }
  require(path.join(ROOT, 'battle-link.js'));
  const L = globalThis.CinderLink, S = CinderSim.Simulation;
  ok(typeof L.prewarm === 'function' && L.prewarm() === false && L.spare() === 'none', 'no spare where no worker can be used (' + L.why() + ')');
  ok(S.speedLoad && S.speedLoad.on === true && S.speedLoad.prewarm === true, 'the loading switch is on');
  console.log(failed ? failed + ' FAILED' : 'all passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.log('FAIL ' + (e && e.stack || e)); process.exit(1); });

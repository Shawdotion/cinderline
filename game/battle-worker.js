/* GENERATED from src/battle-worker.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* battle-worker.ts (Seed 7.1, the battle off the main thread, stage 1): a battle fought on a thread of its own.

   It loads the battle exactly as the headless proofs do, index.html's scripts up to portraits.js, so there is no second
   list to drift; it builds the battle from a seed and settings, paces it, writes its picture into shared tables
   (snapshot.ts) after every step, and answers the page in messages. Battle objects never cross the line, only ids and
   plain data. The same file runs as a browser worker (battle-link.ts starts it) and under Node's worker_threads
   (harness/thread-proof.cjs, the tests), so the proof fights the very code the page does.

   Protocol version 1.
     page -> worker  start {proto, settings, seed, autoplay, h?, steps?, clocked, onSound, snapshot, digest?}
                     clock {speed, paused, timeScale}     latest wins
                     call  {op, args}                      a whitelisted battle method, at the next step boundary, logged
                     watch {ids}                           men whose card is wanted with every 'stepped'
                     ask   {id, view, args}                a named read, run where the battle is
                     stop  {}
     worker -> page  loaded {proto, edition}                 the scripts are in, waiting for 'start' (Speed 7.3: a spare
                                                           worker says when it is ready to be given a battle)
                     ready {proto, edition, hashes, words, men, objects, buffers, h, map, sight}
                     tables {buffers}                      a table grew: read these instead
                     stepped {step, time, events, words, cards}     at most one each 16 ms of wall
                     answer {id, value | error}
                     result {result, reason, time, step}
                     error {message, stack}

   The battle reads no wall clock (the engine's clock only times), and the same V8 runs every thread, so a battle here
   is the battle the page or the proofs would fight from the same seed and settings. */
(function (root     ) {
  'use strict';
  const PROTO = 1;

  /* ---- where we are, and how to talk ---------------------------------------------------------------------------- */

  const isNode = typeof root.process !== 'undefined' && !!(root.process.versions && root.process.versions.node) && typeof root.importScripts === 'undefined';
  let post                     = () => {};
  let gameRoot = '';

  /* index.html's scripts up to portraits.js, in order: the proof's own rule, read from the same text. */
  function battleScripts(html        )           {
    const list = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    const stop = list.indexOf('portraits.js');
    return list.slice(0, stop < 0 ? list.length : stop);
  }
  /* Which edition these scripts are, as edition.js says (a page file, so read rather than run): a worker answering
     with another edition than the page's is a stale cached script, and the page will not trust it. */
  const editionIn = (text        )                => { const m = /const EDITION='([^']+)'/.exec(text); return m ? m[1] : null; };

  let edition                = null;
  function load()       {
    if (isNode) {
      const wt = require('node:worker_threads'), path = require('node:path'), fs = require('node:fs'), process = root.process;
      if (wt.isMainThread || !wt.parentPort) return;   // required by a test on the main thread: a library, not a worker
      gameRoot = wt.workerData && wt.workerData.root ? wt.workerData.root : process.cwd();   // the starter says where the game is
      for (const f of battleScripts(fs.readFileSync(path.join(gameRoot, 'index.html'), 'utf8'))) require(path.join(gameRoot, f));
      try { edition = editionIn(fs.readFileSync(path.join(gameRoot, 'edition.js'), 'utf8')); } catch (e) { edition = null; }
      const port = wt.parentPort;
      post = (msg) => port.postMessage(msg);
      port.on('message', (m     ) => receive(m));
      post({ t: 'loaded', proto: PROTO, edition });
      return;
    }
    const get = (url        )         => { const x = new XMLHttpRequest(); x.open('GET', url, false); x.send(null); return String(x.responseText); };
    root.importScripts(...battleScripts(get('index.html')));
    try { edition = editionIn(get('edition.js')); } catch (e) { edition = null; }
    post = (msg) => root.postMessage(msg);
    root.onmessage = (e              ) => receive(e.data);
    post({ t: 'loaded', proto: PROTO, edition });
  }

  /* ---- the battle and its pace ---------------------------------------------------------------------------------- */

                       
                                                                               
                                                                                                             
                                                                                                
                                                                                                                       
                                                                                                                          
                                                                     
                                                                                                  
                                                                                                                
   
                                                                       

  let sim      = null;
  let spec                   = null;
  let snap      = null;
  let h = 1 / 30;
  let steps = 0;
  let over = false;
  let setupMs = 0, runMs = 0;
  const clock        = { speed: 1, paused: false, timeScale: 1 };
  let acc = 0, lastWall = 0;
  const tally = { battle: 0, wall: 0, ms: 0, n: 0 };
  const pendingCalls                                     = [];
  const callLog                                                   = [];
  let watched           = [];
  let events        = [];
  let eventsDropped = 0;
  let lastPost = 0;

  const now               = typeof performance !== 'undefined' ? () => performance.now() : () => Date.now();

  /* The calls a page may make. Each is a method the page's own controls already call between steps; anything else is
     refused, so a message can never reach into the battle further than a click could. */
  const CALLS = new Set(['setAutoplay', 'command', 'postOrder']);   // postOrder: the ops room's plot table (post.ts)

  /* A man or a vehicle crosses the line as {man: id} or {vehicle: id}, and is found again here. */
  function resolve(a     )      {
    if (!a || typeof a !== 'object') return a;
    if (Array.isArray(a)) return a.map(resolve);
    if (typeof a.man === 'number' && Object.keys(a).length === 1) return sim.unitById ? sim.unitById(a.man) : sim.units[a.man];
    if (a.vehicle != null && Object.keys(a).length === 1) return (sim.vehicles || []).find((v     ) => v.id === a.vehicle) || (sim.tank && sim.tank.id === a.vehicle ? sim.tank : null);
    return a;
  }

  /* A sound, as the page would have been given it: plain numbers and words, stamped with the battle time. */
  function hear(type        , d     )       {
    if (events.length >= 4096) { events.shift(); eventsDropped++; }
    events.push({ t: sim ? sim.time : 0, type, x: d.x, y: d.y, indoor: !!d.indoor, size: d.size, volume: d.volume, angle: d.angle, material: d.material, voice: d.voice, rate: d.rate });
  }

  /* proof.cjs's digest, kept the same way, so the thread proof can print proof.cjs's own line. */
  const proof = { every: 0, h: 0x811c9dc5 >>> 0, out: []             };
  const f64 = new Float64Array(1), u32 = new Uint32Array(f64.buffer);
  const mixU = (v        )       => { proof.h ^= v; proof.h = Math.imul(proof.h, 16777619) >>> 0; };
  const mixS = (v         )       => { const s = String(v); for (let i = 0; i < s.length; i++) mixU(s.charCodeAt(i)); mixU(0x7f); };
  const mixN = (v         )       => { if (typeof v !== 'number') { mixS(String(v)); return; } f64[0] = v; mixU(u32[0]); mixU(u32[1]); };
  function digestStep()       {
    const s = sim;
    for (const u of s.units) {
      mixN(u.x); mixN(u.y); mixN(u.hp); mixN(u.facing); mixN(u.head); mixN(u.fatigue); mixN(u.suppression);
      mixS(u.alive); mixS(u.posture); mixS(u.intent); mixS(u.aimTarget);
    }
    for (const v of s.vehicles || []) { mixN(v.x); mixN(v.y); mixN(v.angle); mixN(v.hp); }
    for (const o of s.objects) mixN(o.hp);
    mixN((s.projectiles || []).length); mixN(s.units.length); mixN(s.objects.length);
    proof.out.push(Math.round(s.time) + ':' + proof.h.toString(16));
  }

  function start(m           )       {
    if (m.proto !== PROTO) throw new Error('battle worker speaks protocol ' + PROTO + ', not ' + m.proto);
    spec = m;
    const S = root.CinderSim.Simulation;
    /* The sight workers give the same answers as none (sight-workers.js checks the first batches line for line), so
       whether to have them is only a question of time: four more copies of the battle's scripts loading on the
       machine's cores cost more than a duel's few sight lines can ever win back. */
    if (m.sight === false && S.sightWorkerPool && !S.sightWorkerPool.started) S.sightWorkerPool.started = true;
    const t0 = Date.now();
    /* The battle's settings stay the worker's for as long as it fights, as the page's stay the form's and proof.cjs's
       stay the case's. Some rules read S.settings while the battle runs, not only while it is set up (the smoke
       field's ground roughness; the season a grapple or a wound is fought in), so putting the worker's defaults back
       after setting up fought another battle from the moment one of them was asked (Seed 7.1 integration: big480
       seed 3 parted from proof.cjs at 20 s, when the first fire's smoke was spread over the wrong ground). */
    S.settings = JSON.parse(JSON.stringify(m.settings));
    sim = new S(m.seed);
    sim.setAutoplay(m.autoplay !== false);
    setupMs = Date.now() - t0;
    if (m.onSound) sim.onSound = hear;
    h = m.h || sim.stepSeconds || 1 / 60;
    if (m.digest && m.digest.every > 0) proof.every = m.digest.every;
    if (m.snapshot !== false) {
      const CS = root.CinderSnapshot;
      snap = CS.create(sim.units.length, CS.countObjects(sim));
      snap.clock[CS.CLOCK.h] = h;
      snap.onGrow = (s     ) => post({ t: 'tables', buffers: CS.buffers(s) });
      CS.attach(sim, snap);
    }
    const CS = root.CinderSnapshot;
    const pool = root.CinderSim.Simulation.sightWorkerPool;
    post({
      t: 'ready', proto: PROTO, edition, hashes: CS.hashes,
      words: snap ? CS.allWords(snap) : null, buffers: snap ? CS.buffers(snap) : null,
      men: sim.units.length, objects: CS.countObjects(sim), h,
      map: sim.map ? { w: sim.map.w, h: sim.map.h } : null,
      sight: pool ? pool.size || 0 : 0,
    });
    if (snap) CS.freshWords(snap);
    lastWall = now();
    schedule();
  }

  /* One step, with the calls that arrived since the last one applied first, at the boundary, as the page applies them. */
  function stepOnce()       {
    while (pendingCalls.length) {
      const c = pendingCalls.shift() ;
      callLog.push({ step: steps, op: c.op, args: c.args });
      sim[c.op].apply(sim, resolve(c.args));
    }
    const t0 = now();
    sim.step(h);
    const ms = now() - t0;
    runMs += ms;
    tally.ms += ms; tally.n++;
    steps++;
    if (proof.every && steps % proof.every === 0) digestStep();
  }

  function finished()          { return !!sim.result || (spec .steps != null && steps >= spec .steps); }

  function report(force         )       {
    const t = now();
    if (!force && t - lastPost < 16) return;
    lastPost = t;
    const CS = root.CinderSnapshot;
    if (snap) {
      const c = snap.clock;
      if (tally.n) c[CS.CLOCK.stepMs] = tally.ms / tally.n;
    }
    const cards = watched.length ? watched.map(card) : null;
    post({ t: 'stepped', step: steps, time: sim.time, events, dropped: eventsDropped, words: snap ? CS.freshWords(snap) : null, cards });
    events = [];
  }

  /* A watched man's card: a little more than the table holds (stage 4 widens it). */
  function card(id        )      {
    const u = sim.unitById ? sim.unitById(id) : sim.units[id];
    if (!u) return { id, gone: true };
    return { id, hp: u.hp, alive: !!u.alive, posture: u.posture, intent: u.intent, weapon: u.weapon, rounds: u.rounds, suppression: u.suppression, fatigue: u.fatigue, morale: u.morale };
  }

  /* ---- the pacing loop ------------------------------------------------------------------------------------------ */
  /* One step per task, and a message read between any two steps. The next task is asked for through a MessageChannel,
     which runs at once; setTimeout(0) would add four milliseconds a step. A watched battle owns its clock here:
     acc += wall x speed x timeScale, a step whenever acc holds one, and a debt over a quarter of a second let go, as the
     page lets it go now. */
  let channel                        = null;   // made at the start, so a test that only requires this file is not kept alive
  let queued = false, timer      = null;
  function schedule(delayMs = 0)       {
    if (over || queued || timer) return;
    if (!channel) { channel = new MessageChannel(); channel.port1.onmessage = () => { queued = false; tick(); }; }
    if (delayMs > 1) { timer = setTimeout(() => { timer = null; tick(); }, delayMs); return; }
    queued = true;
    channel.port2.postMessage(0);
  }

  function tick()       {
    if (over || !sim) return;
    try {
      if (spec .clocked) {
        const t = now();
        const wall = Math.max(0, (t - lastWall) / 1000);
        lastWall = t;
        if (clock.paused) { report(false); return; }
        const ts = sim.timeScale > 0 && sim.timeScale < 1 ? sim.timeScale : 1;
        acc += wall * clock.speed * ts * clock.timeScale;
        if (acc > 0.25) acc = 0.25;
        tally.wall += Math.min(0.25, wall);
        let stepped = false;
        if (acc >= h && !finished()) { stepOnce(); acc -= h; tally.battle += h; stepped = true; }
        if (tally.wall >= 0.5 && snap) {
          snap.clock[root.CinderSnapshot.CLOCK.simRate] = tally.battle / tally.wall;
          tally.battle = tally.wall = tally.ms = tally.n = 0;
        }
        report(false);
        if (finished()) return end();
        schedule(stepped || acc >= h ? 0 : ((h - acc) / Math.max(1e-6, clock.speed * ts * clock.timeScale)) * 1000);
        return;
      }
      if (!finished()) stepOnce();
      report(false);
      if (finished()) return end();
      schedule();
    } catch (e     ) {
      over = true;
      post({ t: 'error', message: String(e && e.message || e), stack: String(e && e.stack || '') });
    }
  }

  function end()       {
    over = true;
    report(true);
    if (snap) snap.header[root.CinderSnapshot.HEADER.state] |= root.CinderSnapshot.STATE.stopped;
    post({ t: 'result', result: sim.result || null, reason: sim.resultReason || sim.reason || null, time: sim.time, step: steps });
  }

  /* ---- the named reads ------------------------------------------------------------------------------------------ */

  const VIEWS                                     = {
    householdOutcome: () => sim.householdOutcome(),
    profile: () => root.CinderEngine.profile(sim),
    calls: () => callLog,
    /* 7.2 The ops room: what a headquarters' screens are shown (ops-board.ts) */
    ops: (args) => sim.opsBoard ? sim.opsBoard(args || {}) : null,
    summary: () => {
      const pool = root.CinderSim.Simulation.sightWorkerPool;
      return { men: sim.units.length, vehicles: (sim.vehicles || []).length, objects: sim.objects.length, time: sim.time, step: steps, result: sim.result || null,
        sight: pool ? { size: pool.size || 0, ready: pool.ready || 0, broken: !!pool.broken, mismatches: pool.mismatches || 0 } : null };
    },
    /* proof.cjs's line, field for field */
    proofLine: () => ({
      steps, result: sim.result || null, men: sim.units.length, vehicles: (sim.vehicles || []).length, objects: sim.objects.length,
      setupMs, runMs: Math.round(runMs), digest: proof.out.join(' '),
    }),
  };

  function receive(m     )       {
    if (!m || typeof m !== 'object') return;
    try {
      switch (m.t) {
        case 'start': if (!sim) start(m); return;
        case 'clock':
          clock.speed = typeof m.speed === 'number' ? m.speed : clock.speed;
          clock.paused = !!m.paused;
          clock.timeScale = typeof m.timeScale === 'number' ? m.timeScale : 1;
          if (snap) { const S = root.CinderSnapshot; if (clock.paused) snap.header[S.HEADER.state] |= S.STATE.paused; else snap.header[S.HEADER.state] &= ~S.STATE.paused; }
          lastWall = now();
          schedule();
          return;
        case 'call':
          if (!CALLS.has(m.op) || typeof sim[m.op] !== 'function') { post({ t: 'error', message: 'call refused: ' + m.op, stack: '' }); return; }
          pendingCalls.push({ op: m.op, args: Array.isArray(m.args) ? m.args : [] });
          return;
        case 'watch': watched = Array.isArray(m.ids) ? m.ids.filter((x     ) => typeof x === 'number') : []; return;
        case 'ask': {
          const view = VIEWS[m.view];
          if (!view || !sim) { post({ t: 'answer', id: m.id, error: 'no such view: ' + m.view }); return; }
          post({ t: 'answer', id: m.id, value: JSON.parse(JSON.stringify(view(m.args) ?? null)) });
          return;
        }
        case 'stop':
          over = true;
          if (timer) clearTimeout(timer);
          if (channel) { channel.port1.close(); channel.port2.close(); }
          if (sim && root.CinderSnapshot) root.CinderSnapshot.detach(sim);
          if (isNode) require('node:worker_threads').parentPort.close();
          else root.close();
          return;
      }
    } catch (e     ) {
      if (m.t === 'ask') post({ t: 'answer', id: m.id, error: String(e && e.message || e) });
      else post({ t: 'error', message: String(e && e.message || e), stack: String(e && e.stack || '') });
    }
  }

  load();
})(typeof globalThis !== 'undefined' ? globalThis : this);

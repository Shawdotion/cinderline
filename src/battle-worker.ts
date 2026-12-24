/* battle-worker.ts (Seed 7.1, the battle off the main thread, stage 1): a battle fought on a thread of its own.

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
     (start may ask for the ghost: {ghost: true, ghostCheck?: n}; then 'stepped' carries ghost, ghost.ts's diff, and every n
      reports ghostDump, the battle's own dump to check against)
     (the watched battle, the ghost battle's switch: {paced: 'page', lead, extras, setupDump, relay}. The page keeps the clock:
      the worker steps at most `lead` steps past the last the page has laid, one 'stepped' with its diff for each step, and
      waits; the page says what it has laid with ack {step, lead?}. A call may carry touched {men, sim, mem}: what running
      it on the ghost changed there, sent whole in the next diff. relay: the points of the battle the page watches through
      its outlet (outlet.ts), whose calls are noted here and told to the page's watchers when their step is laid there.)
     (a battle fought to be kept, Already fought: {keep: {seconds, after}}, or `keep` said to one the page is watching, for the rest
      of it. It is stepped as fast as this thread can and answers
      with 'going', 'part' and 'kept', fought.ts FO.Keeper's, till it is over or the page says enough {}; clock {paused} holds it.)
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
(function (root: any) {
  'use strict';
  const PROTO = 1;

  /* ---- where we are, and how to talk ---------------------------------------------------------------------------- */

  const isNode = typeof root.process !== 'undefined' && !!(root.process.versions && root.process.versions.node) && typeof root.importScripts === 'undefined';
  let post: (msg: any) => void = () => {};
  let gameRoot = '';

  /* index.html's scripts up to portraits.js, in order: the proof's own rule, read from the same text. */
  function battleScripts(html: string): string[] {
    const list = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    const stop = list.indexOf('portraits.js');
    return list.slice(0, stop < 0 ? list.length : stop);
  }
  /* Which edition these scripts are, as edition.js says (a page file, so read rather than run): a worker answering
     with another edition than the page's is a stale cached script, and the page will not trust it. */
  const editionIn = (text: string): string | null => { const m = /const EDITION='([^']+)'/.exec(text); return m ? m[1] : null; };

  let edition: string | null = null;
  function load(): void {
    if (isNode) {
      const wt = require('node:worker_threads'), path = require('node:path'), fs = require('node:fs'), process = root.process;
      if (wt.isMainThread || !wt.parentPort) return;   // required by a test on the main thread: a library, not a worker
      gameRoot = wt.workerData && wt.workerData.root ? wt.workerData.root : process.cwd();   // the starter says where the game is
      for (const f of battleScripts(fs.readFileSync(path.join(gameRoot, 'index.html'), 'utf8'))) require(path.join(gameRoot, f));
      try { edition = editionIn(fs.readFileSync(path.join(gameRoot, 'edition.js'), 'utf8')); } catch (e) { edition = null; }
      const port = wt.parentPort;
      post = (msg) => port.postMessage(msg);
      port.on('message', (m: any) => receive(m));
      post({ t: 'loaded', proto: PROTO, edition });
      return;
    }
    const get = (url: string): string => { const x = new XMLHttpRequest(); x.open('GET', url, false); x.send(null); return String(x.responseText); };
    root.importScripts(...battleScripts(get('index.html')));
    try { edition = editionIn(get('edition.js')); } catch (e) { edition = null; }
    post = (msg) => root.postMessage(msg);
    root.onmessage = (e: MessageEvent) => receive(e.data);
    post({ t: 'loaded', proto: PROTO, edition });
  }

  /* ---- the battle and its pace ---------------------------------------------------------------------------------- */

  interface StartSpec {
    t: 'start'; proto: number; settings: any; seed: number; autoplay?: boolean;
    h?: number;            // the step's length; omitted, the battle's own (sim.stepSeconds), as game.js does
    steps?: number;        // fight at most this many steps (a trial's 900 s, a proof's seconds)
    clocked?: boolean;     // paced by the wall clock (a watched battle); otherwise as fast as it can (an unseen trial)
    onSound?: boolean;     // the page would have given this battle an onSound: give it one, so it takes the same branches
    snapshot?: boolean;    // write the shared picture (default true)
    digest?: { every: number };   // keep proof.cjs's digest as the battle goes (the thread proof)
    sight?: boolean;       // false: no sight workers (a trial of a few men, over before they would have loaded)
    ghost?: boolean;       // send, with each 'stepped', what changed for the page's ghost of this battle (ghost.ts)
    ghostCheck?: number;   // and every this many reports the battle's own dump of it, to check the ghost against (tests)
    ghostCheckLevel?: number;   // that dump's depth (ghost.ts ghostDump): 0 what the drawing reads, 1 and every plain value
    ghostFull?: number;    // every this many reports everything sent whole and dumped whole (ghostDump 2), to check all of it
    paced?: 'page';        // the page keeps the clock (the watched battle): step to `lead` past its last ack, one report a step
    lead?: number;         // how many steps past the page's last ack (default 3)
    extras?: string[];     // page scripts that shape the battle where it is fought (atlas-place.js, run-on.js), loaded first
    said?: string[][];     // what the page's launch wrote in the battle's log once it was set up ([title, words]), written here too
    setupDump?: boolean;   // 'ready' carries the battle's ghostDump as it was set up, for the page to check its ghost against
    relay?: string[];      // the outlet's points the page watches (ghost-relay.ts): each call at them noted for the page
    keep?: { seconds: number; after?: number };   // fought to be kept (fought.ts, FO.Keeper): its file's parts sent as they are done, and nothing else
    from?: any;            // taken up at a step of a battle fought before (fought.ts, FO.takeUp): the parts that lead to it
  }
  interface Clock { speed: number; paused: boolean; timeScale: number }

  let sim: any = null, keeper: any = null;
  let spec: StartSpec | null = null;
  let snap: any = null;
  let h = 1 / 30;
  let steps = 0;
  let over = false;
  let setupMs = 0, runMs = 0;
  const clock: Clock = { speed: 1, paused: false, timeScale: 1 };
  let acc = 0, lastWall = 0;
  const tally = { battle: 0, wall: 0, ms: 0, n: 0 };
  const pendingCalls: Array<{ op: string; args: any[] }> = [];
  const callLog: Array<{ step: number; op: string; args: any[] }> = [];
  let watched: number[] = [];
  let events: any[] = [];
  let eventsDropped = 0;
  let lastPost = 0;
  let reports = 0;
  let acked = 0, lead = 3, resultSent = false;   // paced by the page
  let lastStepMs = 0;

  const now: () => number = typeof performance !== 'undefined' ? () => performance.now() : () => Date.now();

  /* The calls a page may make. Each is a method the page's own controls already call between steps; anything else is
     refused, so a message can never reach into the battle further than a click could. */
  const CALLS = new Set(['setAutoplay', 'command', 'postOrder',   // postOrder: the ops room's plot table (post.ts)
    /* the command panel's orders (command-ui.js), for a watched battle fought here */
    'groupOrder', 'formationOrder', 'mountUp', 'debus', 'setStance', 'setReins', 'setAllReins',
    /* (Word of command 7.380) whose side the player holds, and an order said aloud by the man in his hands
       (word-of-command.ts; ghost-relay.ts GH.orders names both too) */
    'setControl', 'sayOrder',
    /* (The mayfly 7.348) a hover vehicle's orders, the Laboratory's test and the window run, from the page's buttons
       (ghost-relay.ts GH.orders names the same three): the base is 559 people, fought here by its size, and its
       Laboratory's START was refused */
    'mayflyOrder', 'labOrder', 'mayflyRunOrder',
    /* (Green light 7.354) a drop called from the page's control (ghost-relay.ts GH.orders names it too) */
    'requestDrop',
    /* (The Relief Column 7.366) you, booked in at the base's money office (relief-column.ts; GH.orders names it too) */
    'columnOrder',
    /* (At a word 7.373) the field tools and the line, which the page's sandbox panel and bar call between steps
       (GH.orders names the same three) */
    'adminSpawn', 'adminUndo', 'spawnLineCommand']);

  /* A man or a vehicle crosses the line as {man: id} or {vehicle: id}, and is found again here. */
  function resolve(a: any): any {
    if (!a || typeof a !== 'object') return a;
    if (Array.isArray(a)) return a.map(resolve);
    if (typeof a.man === 'number' && Object.keys(a).length === 1) return sim.unitById ? sim.unitById(a.man) : sim.units[a.man];
    if (a.vehicle != null && Object.keys(a).length === 1) return (sim.vehicles || []).find((v: any) => v.id === a.vehicle) || (sim.tank && sim.tank.id === a.vehicle ? sim.tank : null);
    return a;
  }

  /* A sound, as the page would have been given it: plain numbers and words, stamped with the battle time. */
  function hear(type: string, d: any): void {
    if (events.length >= 4096) { events.shift(); eventsDropped++; }
    events.push({ t: sim ? sim.time : 0, type, x: d.x, y: d.y, indoor: !!d.indoor, size: d.size, volume: d.volume, angle: d.angle, material: d.material, voice: d.voice, rate: d.rate });
  }

  /* proof.cjs's digest, kept the same way, so the thread proof can print proof.cjs's own line. */
  const proof = { every: 0, h: 0x811c9dc5 >>> 0, out: [] as string[] };
  const f64 = new Float64Array(1), u32 = new Uint32Array(f64.buffer);
  const mixU = (v: number): void => { proof.h ^= v; proof.h = Math.imul(proof.h, 16777619) >>> 0; };
  const mixS = (v: unknown): void => { const s = String(v); for (let i = 0; i < s.length; i++) mixU(s.charCodeAt(i)); mixU(0x7f); };
  const mixN = (v: unknown): void => { if (typeof v !== 'number') { mixS(String(v)); return; } f64[0] = v; mixU(u32[0]); mixU(u32[1]); };
  function digestStep(): void {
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

  /* Page scripts a battle fought here needs because they shape it (the ghost battle's switch): atlas-place.js puts a
     launch in its place and day as the battle is set up, run-on.js steps a decided battle on for its minute. Each is
     loaded once, after the battle's own scripts; run-on asks to be let in where there is no page. */
  const loadedExtras = new Set<string>();
  function loadExtras(list: string[]): void {
    const S = root.CinderSim && root.CinderSim.Simulation;
    if (S) S.runOnHere = true;
    for (const f of list) {
      if (loadedExtras.has(f) || !/^[a-z0-9-]+\.js$/.test(f)) continue;
      loadedExtras.add(f);
      if (isNode) require(require('node:path').join(gameRoot, f)); else root.importScripts(f);
    }
  }

  function start(m: StartSpec): void {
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
    if (m.extras && m.extras.length) loadExtras(m.extras);
    sim = new S(m.seed);
    sim.setAutoplay(m.autoplay !== false);
    if (m.said) for (const [title, words] of m.said) sim.log(title, words);
    if (m.from) root.CinderFought.takeUp(sim, m.from);
    setupMs = Date.now() - t0;
    if (m.keep) { keeper = new root.CinderFought.Keeper(sim, m.keep, post); schedule(); return; }
    /* A watched battle's ghost hears what the battle hears from what the relay notes (ghost-relay.ts): each sound the battle
       gives the page is noted where it was made, inside whatever noted call made it, and played on the page when the
       step it was made in is laid there. */
    if (m.ghost && sim.ghostRecord) sim.ghostRecord(m.relay || []);
    if (m.onSound) {
      const g = sim;
      sim.onSound = m.ghost && g.ghostNote ? function () { g.ghostNote('onSound', Array.prototype.slice.call(arguments)); } : hear;
    }
    if (m.paced === 'page') lead = Math.max(1, Math.min(64, m.lead || 3));
    h = m.h || sim.stepSeconds || 1 / 60;
    if (m.digest && m.digest.every > 0) proof.every = m.digest.every;
    if (m.snapshot !== false) {
      const CS = root.CinderSnapshot;
      snap = CS.create(sim.units.length, CS.countObjects(sim));
      snap.clock[CS.CLOCK.h] = h;
      snap.onGrow = (s: any) => post({ t: 'tables', buffers: CS.buffers(s) });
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
      dump: m.setupDump && sim.ghostDump ? sim.ghostDump() : undefined,
    });
    if (snap) CS.freshWords(snap);
    lastWall = now();
    schedule();
  }

  /* One step, with the calls that arrived since the last one applied first, at the boundary, as the page applies them. */
  function applyCalls(): void {
    while (pendingCalls.length) {
      const c = pendingCalls.shift()!;
      callLog.push({ step: steps, op: c.op, args: c.args });
      /* what the relay notes while an order from the page is applied (a forced assault goes over the net) the page has
         already done, running the order on its ghost for the panel's answer: marked, so the ghost does not do it twice */
      const from = sim.ghostMark ? sim.ghostMark() : -1;
      sim[c.op].apply(sim, resolve(c.args));
      if (from >= 0) sim.ghostMarkPage(from);
    }
  }
  function stepOnce(): void {
    applyCalls();
    const t0 = now();
    sim.step(h);
    /* (Already fought 7.407: what it was made with, should the rest of it be fought to be kept) */
    if (steps === 0 && spec!.paced === 'page' && root.CinderFought) root.CinderFought.first(sim);
    const ms = now() - t0;
    lastStepMs = ms;
    runMs += ms;
    tally.ms += ms; tally.n++;
    steps++;
    if (proof.every && steps % proof.every === 0) digestStep();
  }

  function finished(): boolean { return !!sim.result || (spec!.steps != null && steps >= spec!.steps); }

  function report(force: boolean): void {
    const t = now();
    if (!force && t - lastPost < 16) return;
    lastPost = t;
    const CS = root.CinderSnapshot;
    if (snap) {
      const c = snap.clock;
      if (tally.n) c[CS.CLOCK.stepMs] = tally.ms / tally.n;
    }
    const cards = watched.length ? watched.map(card) : null;
    /* the ghost's diff: what changed since the last report, however many steps that was (ghost.ts compares with what it last sent) */
    reports++;
    /* a check of everything (tests): every man and member forgotten, so this diff sends them whole, and the dump of all */
    const full = !!spec!.ghost && !!spec!.ghostFull && reports % spec!.ghostFull === 0;
    if (full && sim.ghostForget) sim.ghostForget({ men: true, mem: true, sim: true });
    const d0 = now();
    const ghost = spec!.ghost && sim.ghostDiff ? sim.ghostDiff() : undefined;
    const diffMs = now() - d0;
    const ghostDump = !ghost ? undefined : full ? sim.ghostDump(2)
      : spec!.ghostCheck && reports % spec!.ghostCheck === 0 ? sim.ghostDump(spec!.ghostCheckLevel || 0) : undefined;
    post({ t: 'stepped', step: steps, time: sim.time, events, dropped: eventsDropped, words: snap ? CS.freshWords(snap) : null, cards, ghost, ghostDump, ms: lastStepMs, diffMs });
    events = [];
  }

  /* A watched man's card: a little more than the table holds (stage 4 widens it). */
  function card(id: number): any {
    const u = sim.unitById ? sim.unitById(id) : sim.units[id];
    if (!u) return { id, gone: true };
    return { id, hp: u.hp, alive: !!u.alive, posture: u.posture, intent: u.intent, weapon: u.weapon, rounds: u.rounds, suppression: u.suppression, fatigue: u.fatigue, morale: u.morale };
  }

  /* ---- the pacing loop ------------------------------------------------------------------------------------------ */
  /* One step per task, and a message read between any two steps. The next task is asked for through a MessageChannel,
     which runs at once; setTimeout(0) would add four milliseconds a step. A watched battle owns its clock here:
     acc += wall x speed x timeScale, a step whenever acc holds one, and a debt over a quarter of a second let go, as the
     page lets it go now. */
  let channel: MessageChannel | null = null;   // made at the start, so a test that only requires this file is not kept alive
  let queued = false, timer: any = null;
  function schedule(delayMs = 0): void {
    if (over || queued || timer) return;
    if (!channel) { channel = new MessageChannel(); channel.port1.onmessage = () => { queued = false; tick(); }; }
    if (delayMs > 1) { timer = setTimeout(() => { timer = null; tick(); }, delayMs); return; }
    queued = true;
    channel.port2.postMessage(0);
  }

  function tick(): void {
    if (over || !sim) return;
    try {
      if (keeper) { if (clock.paused) return; keeper.step(); if (!keeper.over) schedule(); return; }
      /* A watched battle: the page keeps the clock and lays each step's diff when its clock says; here the battle runs
         ahead of what the page has laid by `lead` steps at most, so an order the page gives takes effect that many steps
         after the picture it was given on. A decided battle steps on as long as the page lays it (run-on.js its minute);
         a step that moves no time (that minute over) is not sent, and the battle waits there. */
      if (spec!.paced === 'page') {
        if (spec!.steps != null && steps >= spec!.steps) return end();
        if (steps - acked >= lead) return;
        const t0 = sim.time;
        stepOnce();
        if (sim.result && !resultSent) {
          resultSent = true;
          post({ t: 'result', result: sim.result, reason: sim.resultReason || sim.reason || null, time: sim.time, step: steps });
        }
        if (sim.time === t0) return;
        report(true);
        schedule();
        return;
      }
      if (spec!.clocked) {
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
    } catch (e: any) {
      over = true;
      post({ t: 'error', message: String(e && e.message || e), stack: String(e && e.stack || '') });
    }
  }

  function end(): void {
    over = true;
    report(true);
    if (snap) snap.header[root.CinderSnapshot.HEADER.state] |= root.CinderSnapshot.STATE.stopped;
    post({ t: 'result', result: sim.result || null, reason: sim.resultReason || sim.reason || null, time: sim.time, step: steps });
  }

  /* ---- the named reads ------------------------------------------------------------------------------------------ */

  const VIEWS: Record<string, (args: any) => any> = {
    householdOutcome: () => sim.householdOutcome(),
    profile: () => root.CinderEngine.profile(sim),
    calls: () => callLog,
    ghostDump: () => sim.ghostDump ? sim.ghostDump() : null,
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

  function receive(m: any): void {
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
          /* what running the order on the ghost changed there: sent whole in the next diff, whatever the battle makes of it */
          if (m.touched && sim.ghostForget) sim.ghostForget(m.touched);
          schedule();
          return;
        case 'ack':
          acked = Math.max(acked, m.step | 0);
          if (typeof m.lead === 'number' && m.lead >= 1) lead = Math.min(64, m.lead | 0);
          schedule();
          return;
        case 'enough': if (keeper) keeper.finish(); return;
        /* (Already fought 7.407) The battle the page was watching, fought on to be kept: from where it stands, with every order it was given,
           and as fast as this thread can, for no page waits on its steps any more. */
        case 'keep':
          if (!sim || keeper || over || !root.CinderFought) return;
          applyCalls(); events = []; sim.onSound = null; clock.paused = false;
          keeper = new root.CinderFought.Keeper(sim, m.keep || {}, post);
          schedule();
          return;
        case 'further': if (keeper && !keeper.over) keeper.end += +m.seconds || 0; return;
        case 'watch': watched = Array.isArray(m.ids) ? m.ids.filter((x: any) => typeof x === 'number') : []; return;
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
    } catch (e: any) {
      if (m.t === 'ask') post({ t: 'answer', id: m.id, error: String(e && e.message || e) });
      else post({ t: 'error', message: String(e && e.message || e), stack: String(e && e.stack || '') });
    }
  }

  load();
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/battle-link.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* battle-link.ts (Seed 7.1, the battle off the main thread, stage 1): the page's end of a battle fought in a worker
   (battle-worker.ts), and the same handle for a battle fought on the page's own thread, so whoever uses it does not
   care which.

     CinderLink.why()                        null when a worker can be used here, or the reason it cannot
     CinderLink.start(spec, hooks)           a Promise of a worker's handle, or of null and the reason (the caller then
                                             fights on the page, exactly as it did before 7.1)
     CinderLink.local(spec, hooks)           the same handle for a battle on this thread (the fallback, the bench's
                                             "before"), stepped by handle.frame(now) under game.js's own budget
     CinderLink.prewarm()                    a spare worker loading the battle's scripts now, for the next start (Speed 7.3)
     CinderLink.spare()                      'none', 'loading' or 'loaded'
   A handle: mode, reason, ready (info), picture (the snapshot reader), clock(c), call(op, args), watch(ids),
   ask(view, args) -> Promise, frame(now), stop(). Hooks: stepped(msg), result(msg), error(msg).

   The worker is not used, and the page fights the battle itself, with no SharedArrayBuffer, a page that is not
   cross-origin isolated, a file: address, a worker that will not start or fails before it is ready, or a worker that
   answers with another protocol, edition or table schema (a stale cached script after an update). */
(function (root     ) {
  'use strict';
  if (typeof root.CinderSnapshot === 'undefined') return;
  const PROTO = 1;
  const CS = root.CinderSnapshot;

  /* Where the game's files are: beside this script, wherever the page that loaded it lives (the bench page is two
     folders down). */
  const base         = (() => {
    try {
      const s = typeof document !== 'undefined' && document.currentScript                            ;
      if (s && s.src) return new URL('.', s.src).href;
    } catch (e) { /* no document: Node */ }
    return '';
  })();

  function why()                {
    if (typeof Worker === 'undefined') return 'no workers here';
    if (typeof SharedArrayBuffer === 'undefined') return 'no SharedArrayBuffer';
    if (!root.crossOriginIsolated) return 'the page is not cross-origin isolated';
    if (typeof location !== 'undefined' && location.protocol === 'file:') return 'opened from a file';
    return null;
  }

                                                                                                                          
                    
                            
                          
               
                 
                                                                                       
                                                                             
                                                        
                                                                                                     
                               
                                                
                                                      
                                                                                                                             
                 
   

  /* The checks on 'ready', in the order they are worth reading in the console. */
  function mismatch(r     )                {
    if (!r || r.proto !== PROTO) return 'the worker speaks protocol ' + (r && r.proto) + ', the page ' + PROTO;
    const pageEdition = root.CINDERLINE_EDITION;
    if (pageEdition && r.edition && r.edition !== pageEdition) return 'the worker is edition ' + r.edition + ', the page ' + pageEdition;
    if (!r.hashes || r.hashes.men !== CS.hashes.men || r.hashes.objects !== CS.hashes.objects) return 'the worker\'s tables are another schema';
    return null;
  }

  /* ---- a spare worker (Speed 7.3) --------------------------------------------------------------------------------- */
  /* Before a battle worker can be given its battle it loads the battle's 306 scripts, one after another as importScripts
     does, which in the browser takes a second or more (each is a round trip of its own, whatever the server answers;
     Speed 7.3 measured that letting the browser cache them saves nothing here): nearly the whole wait between asking
     for a battle and seeing it.
     A spare started while the page is idle has done that already, and start() hands it the battle. It is exactly the
     worker start() would have made: the same file from the same address, loaded and waiting for 'start', having fought
     nothing and run nothing (no battle script starts a timer or a fetch of its own when loaded in a worker; the wasm
     cores and the sight workers start only when a battle first asks). It still answers 'ready' with its protocol,
     edition and table schema, and those are checked as a fresh worker's are. It holds the code as it was when it
     loaded: in a tree edited while a page is open, without a new edition, the next battle out of sight runs the files
     as they were (the spare made after it, the new ones), where 7.2 loaded them afresh. A worker is never given a
     second battle: one that has fought is stopped, as before.

     S.speedLoad (this edition's switch for loading) off, or prewarm off, and no spare is made: every start pays the
     load, as in 7.2. The battle is the same either way. One spare at most, about 25 MB of script heap while it waits. */
  const Sim = root.CinderSim && root.CinderSim.Simulation;
  if (Sim) Sim.speedLoad = Sim.speedLoad || { on: true, prewarm: true };
  let spare                = null, spareLoaded = false;
  const spareWanted = ()          => { const sw = Sim && Sim.speedLoad; return !sw || (!!sw.on && !!sw.prewarm); };
  function prewarm()          {
    if (!spareWanted()) return false;
    if (spare) return true;
    if (why()) return false;
    let w        ;
    try { w = new Worker(base + 'battle-worker.js'); } catch (e) { return false; }
    spare = w; spareLoaded = false;
    w.onmessage = (e              ) => { if (spare === w && e.data && e.data.t === 'loaded') spareLoaded = true; };
    /* A spare that fails to load is let go; the next start makes its own worker, and fails or not as it always did. */
    w.onerror = (e            ) => { e.preventDefault(); if (spare === w) spare = null; try { w.terminate(); } catch (x) { /* gone */ } };
    return true;
  }
  /* The spare, if there is one, or a new worker; start() sets its own handlers on it at once, in this same task, so no
     message or error of the spare's can fall between the two. With the switch turned off since the spare was made, the
     spare is let go and the worker is made new, as 7.2 made it. */
  function takeWorker()         {
    let w = spare;
    spare = null; spareLoaded = false;
    if (w && !spareWanted()) { try { w.terminate(); } catch (e) { /* gone */ } w = null; }
    return w || new Worker(base + 'battle-worker.js');
  }
  /* Once a battle is over, another spare when the page is next idle, ready for the battle after. */
  function prewarmSoon()       {
    const idle = typeof root.requestIdleCallback === 'function' ? (f            ) => root.requestIdleCallback(f, { timeout: 3000 }) : (f            ) => setTimeout(f, 1000);
    idle(() => { prewarm(); });
  }

  function start(spec     , hooks        = {}, options                         = {})                                                            {
    const no = why();
    if (no) return Promise.resolve({ handle: null, reason: no });
    return new Promise((resolve) => {
      let worker        ;
      try { worker = takeWorker(); } catch (e     ) { resolve({ handle: null, reason: 'the worker would not start: ' + (e && e.message) }); return; }
      let settled = false, nextAsk = 1;
      const asks = new Map                                                          ();
      const give = (handle               , reason               )       => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (!handle) { try { worker.terminate(); } catch (e) { /* gone already */ } console.warn('Cinderline: fighting on the page, not in a worker: ' + reason); }
        resolve({ handle, reason });
      };
      const timer = setTimeout(() => give(null, 'the worker did not get ready in time'), options.timeoutMs || 30000);
      const handle         = {
        mode: 'worker', reason: null, ready: null, picture: null, sim: null,
        clock(c) { worker.postMessage({ t: 'clock', speed: c.speed ?? 1, paused: !!c.paused, timeScale: c.timeScale ?? 1 }); },
        call(op, args = [], touched) { worker.postMessage(touched ? { t: 'call', op, args, touched } : { t: 'call', op, args }); },
        ack(step, lead) { worker.postMessage({ t: 'ack', step, lead }); },
        watch(ids) { worker.postMessage({ t: 'watch', ids }); },
        ask(view, args) {
          const id = nextAsk++;
          return new Promise((ok, fail) => { asks.set(id, { ok, fail }); worker.postMessage({ t: 'ask', id, view, args }); });
        },
        frame() { return { steps: 0, ms: 0 }; },   // the worker paces itself
        release() { worker.onmessage = worker.onerror = null; return worker; },
        stop() { try { worker.postMessage({ t: 'stop' }); } catch (e) { /* gone */ } setTimeout(() => { try { worker.terminate(); } catch (e) { /* gone */ } }, 1000); prewarmSoon(); },
      };
      worker.onerror = (e            ) => {
        if (!settled) { e.preventDefault(); give(null, 'the worker failed: ' + (e.message || 'an error')); return; }
        hooks.error && hooks.error({ message: e.message || 'the worker failed', stack: '' });
      };
      worker.onmessage = (e              ) => {
        const m = e.data;
        if (!m || typeof m !== 'object') return;
        switch (m.t) {
          case 'ready': {
            const bad = mismatch(m);
            if (bad) { give(null, bad); return; }
            handle.ready = m;
            if (m.buffers) {
              const snap = CS.adopt(m.buffers);
              handle.picture = CS.picture(snap);
              handle.picture.learn(Object.entries(m.words || {}).flatMap(([kind, list]               ) => (list            ).map((text, i) => [kind, i, text])));
            }
            give(handle, null);
            return;
          }
          case 'tables': if (handle.picture) { handle.picture.swap(CS.adopt(m.buffers)); hooks.tables && hooks.tables(); } return;
          case 'stepped': if (handle.picture && m.words && m.words.length) handle.picture.learn(m.words); hooks.stepped && hooks.stepped(m); return;
          case 'answer': { const a = asks.get(m.id); if (!a) return; asks.delete(m.id); if (m.error) a.fail(new Error(m.error)); else a.ok(m.value); return; }
          case 'result': hooks.result && hooks.result(m); return;
          case 'error': if (!settled) { give(null, 'the worker failed: ' + m.message); return; } hooks.error && hooks.error(m); return;
        }
      };
      worker.postMessage({ proto: PROTO, ...spec, t: 'start' });
    });
  }

  /* ---- the same handle, on this thread ------------------------------------------------------------------------ */
  /* The fallback, and the bench's "before": the battle is built and stepped here, under game.js's own rule (one step
     whenever one is due, more while they fit in 45 ms, the rest of the clock's debt let go: draw-tween's runSteps), and
     its picture is written into a snapshot of its own, so the drawing reads the same table either way. */
  const STEP_BUDGET_MS = 45;
  function local(spec     , hooks        = {})         {
    const S = root.CinderSim.Simulation;
    const keep = S.settings;
    let sim     ;
    try {
      S.settings = JSON.parse(JSON.stringify(spec.settings));
      sim = new S(spec.seed);
      sim.setAutoplay(spec.autoplay !== false);
    } finally { S.settings = keep; }
    /* The page's own sound when it has one; a page without (the bench) still gives the battle an ear, so the battle
       takes the same branches here as in the worker, which always has one when asked. */
    if (spec.onSound) sim.onSound = typeof root.playSound === 'function' ? root.playSound : () => {};
    const h         = spec.h || sim.stepSeconds || 1 / 60;
    const snap = CS.create(sim.units.length, CS.countObjects(sim), { shared: false });
    snap.clock[CS.CLOCK.h] = h;
    CS.attach(sim, snap);
    const clockState = { speed: 1, paused: false, timeScale: 1 };
    let acc = 0, last = -1, steps = 0, done = false;
    const tally = { battle: 0, wall: 0, ms: 0, n: 0 };
    const TW = root.CinderTween;
    const handle         = {
      mode: 'page', reason: null, sim,
      ready: { proto: PROTO, men: sim.units.length, objects: CS.countObjects(sim), h, map: sim.map ? { w: sim.map.w, h: sim.map.h } : null },
      picture: CS.picture(snap),
      clock(c) { Object.assign(clockState, c); },
      call(op, args = []) { sim[op].apply(sim, args); },
      ack() { /* stepped here, by the page's own clock */ },
      watch() { /* the page has the men themselves */ },
      ask(view, args) {
        if (view === 'householdOutcome') return Promise.resolve(JSON.parse(JSON.stringify(sim.householdOutcome())));
        if (view === 'profile') return Promise.resolve(root.CinderEngine.profile(sim));
        if (view === 'ops' && sim.opsBoard) return Promise.resolve(JSON.parse(JSON.stringify(sim.opsBoard(args || {}))));
        return Promise.reject(new Error('no such view: ' + view));
      },
      frame(now        ) {
        const wallDt = last < 0 ? 0 : (now - last) / 1000;
        last = now;
        if (done || clockState.paused) return { steps: 0, ms: 0 };
        const elapsed = Math.max(0, Math.min(0.08, wallDt));
        const ts = sim.timeScale > 0 && sim.timeScale < 1 ? sim.timeScale : 1;
        acc += elapsed * clockState.speed * ts * clockState.timeScale;
        const run = ()       => { sim.step(h); steps++; };
        const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
        const r = TW && TW.runSteps ? TW.runSteps(acc, h, STEP_BUDGET_MS * Math.min(3, Math.max(1, clockState.speed)), 10, clock, run)
          : (() => { const t0 = clock(); let n = 0; while (acc >= h && n < 10) { run(); acc -= h; n++; } return { n, acc, ms: clock() - t0 }; })();
        acc = r.acc;
        tally.battle += r.n * h; tally.wall += Math.max(0, Math.min(0.25, wallDt)); tally.ms += r.ms; tally.n += r.n;
        if (tally.n) snap.clock[CS.CLOCK.stepMs] = tally.ms / tally.n;
        if (tally.wall >= 0.5) { snap.clock[CS.CLOCK.simRate] = tally.battle / tally.wall; tally.battle = tally.wall = tally.ms = tally.n = 0; }
        if (r.n && hooks.stepped) hooks.stepped({ t: 'stepped', step: steps, time: sim.time, events: [], words: null, cards: null });
        if (sim.result && !done) { done = true; hooks.result && hooks.result({ t: 'result', result: sim.result, reason: null, time: sim.time, step: steps }); }
        return { steps: r.n, ms: r.ms };
      },
      stop() { done = true; CS.detach(sim); },
    };
    return handle;
  }

  /* ---- a top-down sketch drawn from the table --------------------------------------------------------------------- */
  /* Men as dots by side, a man down as a cross, the dead as a small grey cross, a ring for a shot in the last tenth of a
     second; vehicles as squares. It reads only the picture, never the battle, which is the whole point: the same lines
     draw a battle fought in the worker and one fought here. `fit` 'map' shows the whole field (the bench); 'men' follows
     the men (a trial on a big green), easing the view rather than jumping it. */
                                                         
  const SIDE = ['#3f6fb5', '#b5443f', '#5b8a3a', '#8a6d2a'];
  function sketch(canvas                   , pic     , info                                           , opts                                       = {})       {
    const g = canvas.getContext('2d') ;
    const W = canvas.width, Hh = canvas.height;
    const f = pic.cur, c = f.men.col, n = f.menRows;
    const map = info.map || { w: 200, h: 200 };
    let view       = opts.view || { cx: map.w / 2, cy: map.h / 2, span: Math.max(map.w, map.h) };
    if (opts.fit === 'men' && n) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) {
        if (!(c.flags[i] & CS.FLAG.alive)) continue;
        const x = c.x[i], y = c.y[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      if (x1 >= x0) {
        const want = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, span: Math.max(16, (x1 - x0) * 1.4, (y1 - y0) * 1.4 * W / Hh) };
        const k = opts.view ? 0.15 : 1;
        view = { cx: view.cx + (want.cx - view.cx) * k, cy: view.cy + (want.cy - view.cy) * k, span: view.span + (want.span - view.span) * k };
      }
    }
    const scale = (opts.fit === 'men' ? W : Math.min(W, Hh)) / view.span;
    const sx = (x        )         => W / 2 + (x - view.cx) * scale, sy = (y        )         => Hh / 2 + (y - view.cy) * scale;
    g.fillStyle = '#eef0ea'; g.fillRect(0, 0, W, Hh);
    g.strokeStyle = '#c9cfc4'; g.lineWidth = 1; g.strokeRect(sx(0) + 0.5, sy(0) + 0.5, map.w * scale, map.h * scale);
    const o = f.objects.col;
    for (let i = 0; i < f.objectRows; i++) {
      if (!(o.flags[i] & CS.OBJ_FLAG.whole) || o.flags[i] & CS.OBJ_FLAG.departed) continue;
      g.fillStyle = '#6a6f66'; g.fillRect(sx(o.x[i]) - 3, sy(o.y[i]) - 3, 6, 6);
    }
    const r = Math.max(1.5, Math.min(4, scale * 0.45));
    const now = f.time;
    for (let i = 0; i < n; i++) {
      const fl = c.flags[i];
      if (fl & (CS.FLAG.inVehicle | CS.FLAG.editorRemoved)) continue;
      const x = sx(pic.manX(i)), y = sy(pic.manY(i));
      const alive = fl & CS.FLAG.alive, down = fl & CS.FLAG.down;
      if (!alive || down) {
        g.strokeStyle = alive ? SIDE[c.team[i] % 4] : '#9a9d96'; g.lineWidth = alive ? 1.5 : 1;
        const d = alive ? r + 0.5 : r * 0.7;
        g.beginPath(); g.moveTo(x - d, y - d); g.lineTo(x + d, y + d); g.moveTo(x + d, y - d); g.lineTo(x - d, y + d); g.stroke();
        continue;
      }
      g.fillStyle = SIDE[c.team[i] % 4];
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      const a = pic.manAngle(i);
      if (Number.isFinite(a)) { g.strokeStyle = g.fillStyle; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 2.2, y + Math.sin(a) * r * 2.2); g.stroke(); }
      if (c.shotAt[i] >= 0 && now - c.shotAt[i] < 0.1) { g.strokeStyle = '#e0a020'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r + 3, 0, Math.PI * 2); g.stroke(); }
    }
    return view;
  }

  const spareState = ()         => (spare ? (spareLoaded ? 'loaded' : 'loading') : 'none');
  const CinderLink = { proto: PROTO, why, start, local, sketch, prewarm, spare: spareState, get base() { return base; } };
  root.CinderLink = CinderLink;
  /* The first spare once the page has loaded and gone idle, so the first battle in a worker (the ops room, a trial
     fought unseen) does not wait for the scripts either. */
  if (typeof document !== 'undefined' && typeof root.addEventListener === 'function') {
    if (document.readyState === 'complete') prewarmSoon(); else root.addEventListener('load', prewarmSoon, { once: true });
  }
  if (typeof module !== 'undefined') module.exports = CinderLink;
})(typeof globalThis !== 'undefined' ? globalThis : this);

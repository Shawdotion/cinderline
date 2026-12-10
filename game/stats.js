/* GENERATED from src/stats.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* stats.ts (Under the bonnet 7.43.3): what the machine is doing to fight and to draw the battle, on a card that opens from
   the LIVE badge. Click LIVE (or the FPS in the bottom strip, or press F8) for the basic card; the ADVANCED button, or
   Shift+F8, for the rest: frame times as a graph, where a step's time goes (the step frame's hooks and the engine's
   systems), every list the battle holds, the threads and workers, sound, the GPU, memory and the browser's long tasks.

   It reads what the game already keeps (game.js frameMs, simMs, simRate, simKept; CinderEngine.profile; the sight
   pool; GL.stats) and adds three timers of its own, round the drawing, round the step and round each of the step
   frame's hooks. They are put in the first time the card opens and do nothing but read a flag while it is shut, so a
   game with the card never opened runs exactly as before. Timing never touches the battle: nothing here is written on
   it, so every battle is the same with the card open or shut. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;

  const now               = () => performance.now();
  const N = 240; // frames the graph keeps: four seconds at 60
  const ring = { gap: new Float32Array(N), draw: new Float32Array(N), step: new Float32Array(N), at: 0, n: 0 };
  /* What has piled up since the last look, read and cleared every half second. */
  const tally = { stepMs: 0, steps: 0, drawMs: 0, draws: 0, hooks: new Map                                       () };
  let frameStep = 0; // step time since the last picture, for the graph
  let lastDraw = 0;
  let on = false; // the card is open: the timers count
  let deep = false; // the advanced half is showing
  let installed = false;
  let engineBefore = new Map                                       ();
  const longTasks                                    = [];

  /* ---- the timers --------------------------------------------------------------------------------------------- */

  /* Round the drawing: render is a global the game calls by name, and other files wrap it the same way (director.js,
     chassis-ui.js); wrapped last, this one is the outermost, so it times all of the picture. Each call is also a
     frame, so the gap since the last one is the frame's length as the eye sees it. */
  function wrapRender()       {
    const base = root.render;
    if (typeof base !== 'function' || base.__stats) return;
    const timed = function (         ) {
      if (!on) return base.apply(this, arguments);
      const t0 = now();
      const r = base.apply(this, arguments);
      const t1 = now();
      const ms = t1 - t0;
      tally.drawMs += ms; tally.draws++;
      if (lastDraw) {
        const i = ring.at;
        ring.gap[i] = t1 - lastDraw; ring.draw[i] = ms; ring.step[i] = frameStep;
        ring.at = (i + 1) % N; ring.n = Math.min(N, ring.n + 1);
      }
      lastDraw = t1; frameStep = 0;
      return r;
    };
    (timed       ).__stats = true;
    root.render = timed;
  }

  /* Round the step: the outermost step is step-frame.js's, on the prototype; this goes round it. Only the outer call
     is counted, so a battle that steps another inside its own step is not counted twice. */
  let depth = 0;
  function wrapStep()       {
    const P = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.prototype;
    if (!P || P.step.__stats) return;
    /* the battle's work on the page: a step, or on a battle fought on its own core (ghost-thread.ts) laying one, the
       step its relay replays inside the lay being part of it */
    for (const name of ['step', 'ghostApply']) {
      const base = P[name];
      if (typeof base !== 'function') continue;
      const timed = function (           arg     ) {
        if (!on || depth) return base.call(this, arg);
        depth++;
        const t0 = now();
        try { return base.call(this, arg); } finally {
          const ms = now() - t0;
          depth--;
          tally.stepMs += ms; tally.steps++; frameStep += ms;
        }
      };
      (timed       ).__stats = true;
      P[name] = timed;
    }
  }

  /* Round each hook of the step frame (step-frame.js): the named work at the start and the end of every step. A hook
     registered again gets a new function, so this looks again every half second and wraps what is new. */
  function wrapHooks()       {
    const F = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.stepFrame;
    if (!F) return;
    for (const phase of ['start', 'end']) {
      for (const h of F[phase]                                    ) {
        if (h.fn.__stats) continue;
        const base = h.fn, key = phase + ' · ' + h.name;
        const timed = function (           dt        ) {
          if (!on) return base.call(this, dt);
          const t0 = now();
          try { return base.call(this, dt); } finally {
            let t = tally.hooks.get(key);
            if (!t) tally.hooks.set(key, (t = { ms: 0, calls: 0 }));
            t.ms += now() - t0; t.calls++;
          }
        };
        (timed       ).__stats = true;
        h.fn = timed;
      }
    }
  }

  /* The browser's own word for a frame it could not keep: a task on the main thread longer than 50 ms. */
  function watchLongTasks()       {
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) longTasks.push({ at: e.startTime, ms: e.duration });
        while (longTasks.length > 200) longTasks.shift();
      }).observe({ type: 'longtask', buffered: false }       );
    } catch (e) { /* not in this browser */ }
  }

  function install()       {
    if (installed) return;
    installed = true;
    wrapRender(); wrapStep(); wrapHooks(); watchLongTasks();
  }

  /* ---- reading ------------------------------------------------------------------------------------------------- */

  /* game.js keeps its numbers as top-level `let`s: shared by every classic script by name, but not on window. */
  function g(name        )      {
    try { return (0, eval)('typeof ' + name + "==='undefined'?undefined:" + name); } catch (e) { return undefined; }
  }

  /* The p-th share of a list of numbers, by sorting a copy: the frame at 99% is the one only 1 in 100 is slower than. */
  function pct(xs          , p        )         {
    if (!xs.length) return 0;
    const s = xs.slice().sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.floor(p * s.length))];
  }

  function frames()           {
    const out           = [];
    for (let k = 0; k < ring.n; k++) out.push(ring.gap[(ring.at - ring.n + k + N) % N]);
    return out;
  }

  /* A window closes when it holds at least two pictures, or after three seconds: on a slow machine a half second may
     hold no frame at all, and a window with no steps in it says nothing about a step. Rates are over its real length. */
  let last      = null;
  let windowStart = now();
  function sample()      {
    const t = now(), span = (t - windowStart) / 1000;
    if (last && !(span >= 0.5 && tally.draws >= 2) && span < 3) return last;
    windowStart = t;
    const sim = g('sim'), paused = g('paused'), speed = g('speed');
    const gaps = frames();
    const mean = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : g('frameMs') || 0;
    const stepPer = tally.steps ? tally.stepMs / tally.steps : g('simMs') || 0;
    const drawPer = tally.draws ? tally.drawMs / tally.draws : 0;
    const stepsPerFrame = tally.draws ? tally.steps / tally.draws : 0;
    const units = (sim && sim.units) || [];
    let alive = 0;
    const sides = new Map                ();
    for (const u of units) if (u.alive) { alive++; sides.set(u.team, (sides.get(u.team) || 0) + 1); }

    /* The engine keeps running totals per system; the difference since the last look is this half second's. */
    const engine                                                                    = [];
    const E = root.CinderEngine;
    if (E && sim) {
      const next = new Map                                       ();
      for (const p of E.profile(sim)) {
        const was = engineBefore.get(p.name) || { ms: 0, calls: 0 };
        next.set(p.name, { ms: p.ms, calls: p.calls });
        if (p.calls > was.calls) engine.push({ name: p.name, ms: p.ms - was.ms, calls: p.calls - was.calls, maxMs: p.maxMs });
      }
      engineBefore = next;
    }
    const hooks = [...tally.hooks].map(([name, t]) => ({ name, ms: t.ms, calls: t.calls }));

    const pool = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.sightWorkerPool;
    const audio = g('audio');
    const GL = root.CinderGL;
    const mem = (performance       ).memory;
    const cutoff = now() - 10000;
    const recent = longTasks.filter((t) => t.at > cutoff);

    const s = {
      paused: !!paused, speed: speed || 1,
      fps: mean > 0 ? 1000 / mean : 0,
      frameMs: mean,
      p50: pct(gaps, 0.5), p95: pct(gaps, 0.95), p99: pct(gaps, 0.99), worst: gaps.length ? Math.max(...gaps) : 0,
      simRate: g('simRate'), simKept: g('simKept'),
      stepMs: stepPer, stepsPerSec: tally.steps / Math.max(0.001, span), stepsInWindow: tally.steps, stepsPerFrame, stepFrameMs: stepPer * stepsPerFrame,
      stepH: sim && sim.stepSeconds || 1 / 60,
      drawMs: drawPer,
      battle: sim ? {
        time: sim.time || 0, tick: sim.tick || 0, men: units.length, alive, sides: [...sides].sort((a, b) => a[0] - b[0]),
        vehicles: (sim.vehicles || []).length, rounds: (sim.projectiles || []).length, objects: (sim.objects || []).length,
      } : null,
      lists: sim ? listsOf(sim) : [],
      engine: engine.sort((a, b) => b.ms - a.ms),
      hooks: hooks.sort((a, b) => b.ms - a.ms),
      threads: {
        cores: navigator.hardwareConcurrency || 0,
        isolated: !!root.crossOriginIsolated,
        sight: pool ? { size: pool.size, ready: pool.ready, broken: !!pool.broken, mismatches: pool.mismatches || 0 } : null,
        sound: root.CinderSoundWorker ? (root.CinderSoundWorker.worker ? 'worker' : root.CinderSoundWorker.failed ? 'failed' : 'not started') : 'none',
        battle: root.CinderLink ? (root.CinderLink.why() || 'a worker can be used') + ' · spare ' + root.CinderLink.spare() : 'no link',
      },
      audio: audio && audio.ac ? { state: audio.ac.state, rate: audio.ac.sampleRate, latency: (audio.ac.baseLatency || 0) + (audio.ac.outputLatency || 0) } : null,
      gl: GL ? { active: !!GL.active, ms: GL.stats && GL.stats.ms, instances: GL.stats && GL.stats.instances, renderer: renderer(GL) } : null,
      memory: mem ? { used: mem.usedJSHeapSize / 1048576, limit: mem.jsHeapSizeLimit / 1048576 } : null,
      longTasks: { count: recent.length, ms: recent.reduce((a, t) => a + t.ms, 0), worst: recent.reduce((a, t) => Math.max(a, t.ms), 0) },
      dom: document.getElementsByTagName('*').length,
    };
    tally.stepMs = tally.steps = tally.drawMs = tally.draws = 0;
    tally.hooks.clear();
    return (last = s);
  }

  /* Every list the battle holds, longest first: what the battle is carrying about, by count. */
  function listsOf(sim     )                          {
    const out                          = [];
    for (const k of Object.keys(sim)) {
      const v = sim[k];
      if (Array.isArray(v) && v.length) out.push([k, v.length]);
      else if (v instanceof Map && v.size) out.push([k + ' (map)', v.size]);
    }
    return out.sort((a, b) => b[1] - a[1]).slice(0, 24);
  }

  let rendererName                = null;
  function renderer(GL     )         {
    if (rendererName !== null) return rendererName;
    const gl = GL.core && GL.core.gl;
    rendererName = '';
    try {
      const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) rendererName = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
    } catch (e) { /* hidden by the browser */ }
    return rendererName;
  }

  /* ---- the card ------------------------------------------------------------------------------------------------ */

  const css = `
#statsCard{position:fixed;top:64px;left:40%;z-index:1000;width:286px;max-height:calc(100vh - 150px);overflow:auto;
 background:var(--ui-panel-solid,#f7f9f6);color:var(--ui-ink,#2f3f45);border:1px solid var(--ui-line,#c3cfc8);
 border-radius:var(--ui-radius,4px);box-shadow:var(--ui-shadow,0 6px 22px #2c3a3d1f);font:11px/1.45 var(--ui-font,system-ui);padding:8px 10px}
#statsCard.deep{width:420px}
#statsCard[hidden]{display:none}
#statsCard h4{margin:8px 0 3px;font-size:9px;letter-spacing:.12em;color:var(--ui-blue,#3c7fa0);font-weight:700}
#statsCard .row{display:flex;justify-content:space-between;gap:8px}
#statsCard .row b{font:600 11px var(--ui-mono,monospace)}
#statsCard .k{color:#6c7b80}
#statsCard .why{font-size:10px;color:#6c7b80;margin:2px 0 4px}
#statsCard .bar{display:flex;height:9px;border-radius:2px;overflow:hidden;background:var(--ui-sunk,#e7ece7);margin:4px 0 1px}
#statsCard .bar i{display:block;height:100%}
#statsCard .key{display:flex;gap:10px;font-size:9px;color:#6c7b80}
#statsCard .key i{display:inline-block;width:8px;height:8px;border-radius:1px;margin-right:3px;vertical-align:-1px}
#statsCard table{width:100%;border-collapse:collapse;font:10px var(--ui-mono,monospace)}
#statsCard td{padding:1px 0}#statsCard td+td{text-align:right;padding-left:6px}
#statsCard td.nm{max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--ui-font,system-ui)}
#statsCard .tools{display:flex;gap:6px;margin-top:8px}
#statsCard button.sb{font:600 9px var(--ui-font,system-ui);letter-spacing:.08em;padding:3px 7px;border:1px solid var(--ui-line,#c3cfc8);
 background:var(--ui-panel-solid,#f7f9f6);color:inherit;border-radius:3px;cursor:pointer}
#statsCard button.sb.on{background:var(--ui-blue-soft,#d6e7ee)}
#statsCard canvas{width:100%;height:84px;display:block;background:var(--ui-sunk,#e7ece7);border-radius:2px}
#state,#perf{cursor:pointer}
`;
  const COL = { step: '#3c7fa0', draw: '#5c7d52', rest: '#c9b98f' };

  let card                     = null;
  function build()              {
    const st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    const el = document.createElement('div');
    el.id = 'statsCard';
    el.hidden = true;
    el.innerHTML = '<div id="statsBody"></div><div class="tools">' +
      '<button class="sb" data-a="deep" title="More: graphs, where a step goes, threads, memory (Shift+F8)">ADVANCED</button>' +
      '<button class="sb" data-a="copy" title="Copy every number on the card as text, to paste into a report or a chat">COPY</button>' +
      '<button class="sb" data-a="shut" title="Close (F8)">CLOSE</button></div>';
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      const a = (e.target               ).closest('button')?.getAttribute('data-a');
      if (a === 'deep') { deep = !deep; place(); draw(); }
      else if (a === 'copy') copy();
      else if (a === 'shut') toggle(false);
    });
    document.body.appendChild(el);
    return el;
  }

  const f1 = (x        ) => (x || 0).toFixed(1), f2 = (x        ) => (x || 0).toFixed(2);
  const row = (k        , v        , title         ) =>
    '<div class="row"' + (title ? ' title="' + title + '"' : '') + '><span class="k">' + k + '</span><b>' + v + '</b></div>';

  function draw()       {
    if (!card) return;
    const s = last || sample();
    card.classList.toggle('deep', deep);
    (card.querySelector('[data-a=deep]')               ).classList.toggle('on', deep);
    let h = '';

    /* The frame and where its time went: the step (the battle), the drawing, and the rest (the browser, the GPU
       catching up, waiting for the screen). */
    h += '<h4>FRAME</h4>';
    h += row('Frames a second', Math.round(s.fps) + '  <span class="k">(' + f1(s.frameMs) + ' ms each)</span>');
    h += row('Slowest 1 in 100', f1(s.p99) + ' ms', 'The frame only one in a hundred is slower than, over the last four seconds: the stutters an average hides.');
    const total = Math.max(s.frameMs, 0.001), stepF = Math.min(total, s.stepFrameMs), drawF = Math.min(total - stepF, s.drawMs);
    const rest = Math.max(0, total - stepF - drawF);
    h += '<div class="bar"><i style="width:' + (100 * stepF / total) + '%;background:' + COL.step + '"></i><i style="width:' + (100 * drawF / total) +
      '%;background:' + COL.draw + '"></i><i style="width:' + (100 * rest / total) + '%;background:' + COL.rest + '"></i></div>';
    h += '<div class="key"><span><i style="background:' + COL.step + '"></i>battle ' + f1(stepF) + '</span><span><i style="background:' + COL.draw +
      '"></i>drawing ' + f1(drawF) + '</span><span><i style="background:' + COL.rest + '"></i>browser/idle ' + f1(rest) + ' ms</span></div>';

    h += '<h4>BATTLE CLOCK</h4>';
    if (s.paused) h += row('State', 'paused');
    else {
      const slow = typeof s.simRate === 'number' && s.simRate < s.speed * 0.95;
      /* a battle fought on a core of its own (ghost-thread.ts): the page only lays each step, the worker sets the pace */
      const TH = root.CinderThread, th = TH && TH.sim && TH.sim === root.sim ? TH.state : null;
      h += row('Battle speed', f2(s.simRate) + '× <span class="k">of ' + f2(s.speed) + '× asked</span>');
      if (slow) h += '<div class="why">' + (th
        ? 'Fought on a core of its own: as fast as that core steps it and tells the page.'
        : typeof s.simKept === 'number' && s.simKept < 0.95
        ? 'This machine cannot step it faster: the steps a frame may take ran out of time.'
        : 'The browser is giving the page few frames (a hidden or covered window).') + '</div>';
      if (th) h += row('Worker\'s step', f2(th.ms + th.diffMs) + ' ms <span class="k">(' + f2(th.diffMs) + ' of them telling the page what changed)</span>',
        'The battle is fought in a worker on another core; each step it sends the page what changed, and the page lays it on the battle it draws.');
      h += row(th ? 'Laying a step' : 'One step', f2(s.stepMs) + ' ms <span class="k">for ' + f1(s.stepH * 1000) + ' ms of battle</span>',
        th ? 'The page\'s own time a step: what changed, laid on the battle it draws.' : 'Wall time to fight one step, against the battle time the step covers. Under 1:1 the battle can keep real time.');
      h += row('Steps', f1(s.stepsPerSec) + '/s · ' + f1(s.stepsPerFrame) + ' a frame');
    }
    if (s.battle) {
      const b = s.battle;
      h += row('Men', b.alive + ' standing of ' + b.men + (b.sides.length ? ' <span class="k">(' + b.sides.map((x          ) => x[1]).join(' / ') + ')</span>' : ''));
      h += row('Vehicles · rounds in flight', b.vehicles + ' · ' + b.rounds);
    }
    h += '<h4>MACHINE</h4>';
    const t = s.threads;
    h += row('Cores', t.cores + (t.sight ? ' <span class="k">· sight workers ' + t.sight.ready + '/' + t.sight.size + (t.sight.broken ? ' (stood down)' : '') + '</span>' : ''));
    if (s.memory) h += row('Script memory', Math.round(s.memory.used) + ' MB');

    if (deep) h += advanced(s);
    (card.querySelector('#statsBody')               ).innerHTML = h;
    if (deep) graph(card.querySelector('#statsGraph')                     );
  }

  function table(rows                                                    , per        , limit        )         {
    if (!rows.length) return '<div class="why">Nothing timed yet.</div>';
    let h = '<table><tr><td class="nm k">name</td><td class="k">ms a step</td><td class="k">share</td></tr>';
    const sum = rows.reduce((a, r) => a + r.ms, 0) || 1;
    for (const r of rows.slice(0, limit))
      h += '<tr><td class="nm" title="' + r.name + '">' + r.name + '</td><td>' + (r.ms / Math.max(1, per)).toFixed(3) + '</td><td>' + Math.round(100 * r.ms / sum) + '%</td></tr>';
    return h + '</table>';
  }

  function advanced(s     )         {
    let h = '<h4>FRAME TIMES, LAST FOUR SECONDS</h4><canvas id="statsGraph" width="800" height="168"></canvas>';
    h += '<div class="key"><span><i style="background:' + COL.step + '"></i>battle</span><span><i style="background:' + COL.draw +
      '"></i>drawing</span><span><i style="background:' + COL.rest + '"></i>whole frame</span><span>lines: 60 and 30 a second</span></div>';
    h += row('Middle · 1 in 20 · 1 in 100 · worst', f1(s.p50) + ' · ' + f1(s.p95) + ' · ' + f1(s.p99) + ' · ' + f1(s.worst) + ' ms');
    h += row('Long tasks, last 10 s', s.longTasks.count + (s.longTasks.count ? ' <span class="k">(' + Math.round(s.longTasks.ms) + ' ms, worst ' + Math.round(s.longTasks.worst) + ')</span>' : ''),
      'The browser counts any piece of work on the page that held it for over 50 ms: each is a hitch you can feel.');

    const steps = Math.max(1, s.stepsInWindow);
    const hookSum = s.hooks.reduce((a        , r     ) => a + r.ms, 0) / steps;
    h += '<h4>WHERE A STEP GOES</h4>';
    h += '<div class="why">The step frame\'s hooks run at the start and end of every step; the rest is the battle\'s own step and the files wrapped round it.</div>';
    h += row('Hooks · the rest', hookSum.toFixed(2) + ' · ' + Math.max(0, s.stepMs - hookSum).toFixed(2) + ' ms');
    h += table(s.hooks, steps, 10);
    h += '<h4>ENGINE SYSTEMS</h4>';
    h += table(s.engine, steps, 12);

    h += '<h4>WHAT THE BATTLE HOLDS</h4>';
    if (s.battle) h += row('Battle time · tick', f1(s.battle.time) + ' s · ' + s.battle.tick);
    h += '<table>' + s.lists.map((l                  ) => '<tr><td class="nm">' + l[0] + '</td><td>' + l[1] + '</td></tr>').join('') + '</table>';

    h += '<h4>THREADS AND WORKERS</h4>';
    const t = s.threads;
    h += row('Shared memory (isolated page)', t.isolated ? 'yes' : 'no', 'Workers can share the battle\'s memory only on a page served with isolation headers (serve.cjs).');
    h += row('Sight workers', t.sight ? t.sight.ready + ' of ' + t.sight.size + (t.sight.broken ? ', stood down' : '') + ' · ' + t.sight.mismatches + ' mismatches' : 'none');
    h += row('Sound worker', t.sound);
    h += '<div class="row"><span class="k">Battle worker</span><b style="font-weight:400;text-align:right">' + t.battle + '</b></div>';

    h += '<h4>SOUND, GPU, MEMORY</h4>';
    h += row('Audio', s.audio ? s.audio.state + ' · ' + s.audio.rate + ' Hz · ' + Math.round(s.audio.latency * 1000) + ' ms out' : 'off');
    if (s.gl) {
      h += row('3D drawing', s.gl.active ? 'on' : 'off (2D map)');
      if (s.gl.active && typeof s.gl.ms === 'number') h += row('3D pass (CPU)', f2(s.gl.ms) + ' ms');
      if (s.gl.renderer) h += '<div class="why" title="' + s.gl.renderer + '">' + s.gl.renderer + '</div>';
    }
    if (s.memory) h += row('Script memory', Math.round(s.memory.used) + ' of ' + Math.round(s.memory.limit) + ' MB');
    h += row('Page elements', String(s.dom));
    return h;
  }

  /* The last four seconds, one column a frame: the whole frame as a band, the battle and the drawing as lines. */
  function graph(c                          )       {
    if (!c) return;
    const x = c.getContext('2d');
    if (!x) return;
    /* The top of the graph is 50 ms, or the next round step above the slower frames, so a slow machine's frames are
       shown rather than all cut off at the top. */
    const p95 = pct(frames(), 0.95);
    const top = p95 < 45 ? 50 : [100, 200, 500, 1000, 2000, 5000, 10000].find((v) => v > p95 * 1.1) || 20000;
    const W = c.width, H = c.height;
    x.clearRect(0, 0, W, H);
    const y = (ms        ) => H - Math.min(1, ms / top) * H;
    const col = W / N;
    for (let k = 0; k < ring.n; k++) {
      const i = (ring.at - ring.n + k + N) % N, px = (N - ring.n + k) * col;
      x.fillStyle = COL.rest; x.fillRect(px, y(ring.gap[i]), Math.ceil(col), H - y(ring.gap[i]));
      x.fillStyle = COL.draw; x.fillRect(px, y(ring.draw[i] + ring.step[i]), Math.ceil(col), H - y(ring.draw[i] + ring.step[i]));
      x.fillStyle = COL.step; x.fillRect(px, y(ring.step[i]), Math.ceil(col), H - y(ring.step[i]));
    }
    x.strokeStyle = '#2f3f4588'; x.setLineDash([6, 6]); x.lineWidth = 2;
    for (const ms of [1000 / 60, 1000 / 30]) { x.beginPath(); x.moveTo(0, y(ms)); x.lineTo(W, y(ms)); x.stroke(); }
    x.setLineDash([]);
    x.fillStyle = '#2f3f45'; x.font = '20px sans-serif';
    x.fillText(top + ' ms', 6, 22);
  }

  function copy()       {
    const s = last || sample();
    const text = JSON.stringify({ edition: root.CINDERLINE_EDITION, at: new Date().toISOString(), ...s }, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v, 1);
    const done = () => { const b = card && card.querySelector('[data-a=copy]'); if (b) { b.textContent = 'COPIED'; setTimeout(() => { b.textContent = 'COPY'; }, 1200); } };
    try { navigator.clipboard.writeText(text).then(done, () => { console.log(text); }); } catch (e) { console.log(text); }
  }

  /* ---- opening and shutting ------------------------------------------------------------------------------------ */

  /* Just under the LIVE badge it opens from, kept on the screen at either width. */
  function place()       {
    const badge = document.getElementById('state');
    if (!card || !badge) return;
    const r = badge.getBoundingClientRect(), w = deep ? 420 : 286;
    card.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left - 20)) + 'px';
    card.style.top = Math.max(8, r.bottom + 10) + 'px';
  }

  let timer      = null;
  function toggle(open          , advanced          )       {
    if (!card) card = build();
    const want = open === undefined ? card.hidden === true : open;
    if (advanced !== undefined) deep = advanced;
    card.hidden = !want;
    on = want;
    if (want) {
      place();
      windowStart = now();
      install();
      lastDraw = 0; ring.n = 0;
      engineBefore = new Map();
      const sim = g('sim');
      if (root.CinderEngine && sim) for (const p of root.CinderEngine.profile(sim)) engineBefore.set(p.name, { ms: p.ms, calls: p.calls });
      tally.stepMs = tally.steps = tally.drawMs = tally.draws = 0; tally.hooks.clear();
      last = null;
      draw();
      if (!timer) timer = setInterval(() => { wrapHooks(); sample(); draw(); }, 500);
    } else if (timer) { clearInterval(timer); timer = null; }
  }

  function hook()       {
    for (const id of ['state', 'perf']) {
      const el = document.getElementById(id);
      if (!el || (el       ).__stats) continue;
      (el       ).__stats = true;
      /* A plain click opens or shuts the card as it was; Shift opens it advanced (or shuts it, if it is). */
      el.addEventListener('click', (e            ) => {
        e.stopPropagation();
        if (e.shiftKey) toggle(!(card && !card.hidden && deep), true); else toggle();
      });
    }
  }
  root.addEventListener('keydown', (e               ) => {
    if (e.code !== 'F8' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (e.shiftKey) toggle(true, !(card && !card.hidden && deep));
    else toggle();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();

  /* For a test, a bench or a report: the card's last numbers, without closing its window early. */
  root.CinderStats = { toggle, read: () => last, open: () => on };
})(typeof globalThis !== 'undefined' ? globalThis : this);

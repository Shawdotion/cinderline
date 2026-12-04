/* GENERATED from src/engine.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* engine.ts (Seed 7.1): the engine's first pieces. Tables, systems that say what they touch, a scheduler that orders
   them by meaning and times each one, and an event ring.

   Until now every file of the battle added its behaviour by wrapping a method of the Simulation: keep the old
   function, install a new one that calls it. That is how the game grew quickly, and also why what runs first in a
   step hangs on the order of index.html, and why nothing can safely run on another thread (nothing says what it
   reads or writes). New work comes in here instead, as systems:

     CinderEngine.system({
       name: 'smoke.spread',
       reads: ['field.smoke', 'weather.wind'], writes: ['field.smoke'],
       every: 0.1,                      battle seconds between runs; omitted, every step
       after: ['fire.burn'],            order by what it needs, not by where its file loads
       when: (sim) => ...,              whether this battle runs it at all (a model's switch, a mode)
       run(sim, dt) { ... },
     });

   The order is worked out once from `after`/`before`, ties broken by name, so it never depends on load order.
   Two systems that write the same thing with no order between them are reported by CinderEngine.check(). The
   scheduler runs at the start and the end of every step (the step frame's hooks, sim.js and step-frame.js), and with
   no system wanting to run it does nothing at all: no dice, no state, so a battle without one is fought to the bit
   as before.

   Tables keep the many-of-a-kind data the way the CPU likes it, one typed array per column (the packed infected rows,
   z-schema.js, showed 5.3-5.9x over objects; a smoke field measured 5.7x and 8x less memory). A table can sit in
   shared memory, which is how a battle in a worker hands its picture to the page. */
(function (root     ) {
  'use strict';

  /* ---- tables ----------------------------------------------------------------------------------------------- */

                                                                                
                                                                                                                               
                                            

  const ARRAY_OF                                                                                                                               = {
    f64: Float64Array, f32: Float32Array, i32: Int32Array, u32: Uint32Array,
    i16: Int16Array, u16: Uint16Array, i8: Int8Array, u8: Uint8Array,
  };

                                      
                          
                            
                          
                             
                     
                  
                            
                                        
                  
                                    
                  
                                   
   

  /* FNV-1a over the schema text: the page and a worker compare it before trusting each other's tables. */
  function fnv1a(text        )         {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return h;
  }

  /* The columns are laid out widest first in one buffer, so every typed array is aligned to its own size. */
  function layout(columns         , capacity        )                                                     {
    const names = Object.keys(columns).sort((a, b) => ARRAY_OF[columns[b]].BYTES_PER_ELEMENT - ARRAY_OF[columns[a]].BYTES_PER_ELEMENT || (a < b ? -1 : a > b ? 1 : 0));
    const offsets                         = {};
    let bytes = 0;
    for (const n of names) {
      offsets[n] = bytes;
      bytes += ARRAY_OF[columns[n]].BYTES_PER_ELEMENT * capacity;
    }
    return { bytes, offsets };
  }

  /* options.buffer: views on a buffer made elsewhere (another thread's table, handed over with its capacity), laid out
     by the same rule, so a reader on the page sees the writer's rows without a copy. */
  function table                   (name        , columns   , options                                                                    = {})           {
    const adopted = options.buffer || null;
    const shared = adopted ? typeof SharedArrayBuffer !== 'undefined' && adopted instanceof SharedArrayBuffer : !!options.shared && typeof SharedArrayBuffer !== 'undefined';
    const schema = name + '|' + Object.keys(columns).map((k) => k + ':' + columns[k]).join(';');
    const t = {
      name, schema, hash: fnv1a(schema), shared,
      capacity: 0, count: 0,
      buffer: new ArrayBuffer(0)                   ,
      col: {}                                  ,
      add()         {
        if (t.count === t.capacity) t.ensure(Math.max(16, t.capacity * 2));
        return t.count++;
      },
      /* Rows stay dense: the last row moves into the gap. Returns the row that moved there (or -1), so whoever keeps
         an index of rows can follow it. */
      removeSwap(row        )         {
        const last = --t.count;
        if (row === last) return -1;
        for (const k in t.col) t.col[k][row] = t.col[k][last];
        return last;
      },
      clear()       { t.count = 0; },
      ensure(capacity        )       {
        if (capacity <= t.capacity) return;
        const { bytes, offsets } = layout(columns, capacity);
        const buffer = shared ? new SharedArrayBuffer(bytes) : new ArrayBuffer(bytes);
        const col = {}                                  ;
        for (const k in columns) {
          const array = new ARRAY_OF[columns[k]](buffer, offsets[k], capacity);
          if (t.capacity) array.set(t.col[k].subarray(0, t.count));
          col[k] = array;
        }
        t.buffer = buffer;
        t.col = col;
        t.capacity = capacity;
      },
    };
    if (adopted) {
      const capacity = options.capacity || 0;
      const { bytes, offsets } = layout(columns, capacity);
      if (adopted.byteLength < bytes) throw new Error('CinderEngine.table ' + name + ': the buffer is too small for ' + capacity + ' rows');
      for (const k in columns) t.col[k] = new ARRAY_OF[columns[k]](adopted, offsets[k], capacity);
      t.buffer = adopted;
      t.capacity = capacity;
      return t;
    }
    t.ensure(options.capacity || 16);
    return t;
  }

  /* ---- systems and their order ---------------------------------------------------------------------------------- */

  /* 'publish' (Seed 7.1) runs after everything else in the step, the battle's own end hooks included: systems that only
     look at the finished step, to hand it to someone (the snapshot for the page). Such a system writes nothing. */
                                           
                        
                 
                     
                      
                   
                  
                     
                      
                                 
                                        
   
                                                                                                                                               

  const systems               = [];
  let ordered                      = null;

  function system(spec            )       {
    if (!spec || typeof spec.name !== 'string' || typeof spec.run !== 'function') throw new Error('CinderEngine.system needs a name and a run function');
    const found = systems.findIndex((s) => s.name === spec.name);
    const entry             = {
      ...spec,
      index: found >= 0 ? found : systems.length,
      phase: spec.phase || 'end',
      reads: spec.reads || [], writes: spec.writes || [],
      after: spec.after || [], before: spec.before || [],
    };
    if (found >= 0) systems[found] = entry; // registering a name again replaces it, as the step frame's hooks do
    else systems.push(entry);
    ordered = null;
  }

  /* Kahn's algorithm over the `after`/`before` edges; among the systems free to go next, the first by name goes
     first. A name with no system behind it is ignored, so a system may say it follows one that a mode leaves out. */
  function order()               {
    if (ordered) return ordered;
    const byName = new Map(systems.map((s) => [s.name, s]));
    const needs = new Map                     (systems.map((s) => [s.name, new Set        ()]));
    for (const s of systems) {
      for (const a of s.after) if (byName.has(a)) needs.get(s.name) .add(a);
      for (const b of s.before) if (byName.has(b)) needs.get(b) .add(s.name);
    }
    const out               = [];
    const done = new Set        ();
    while (out.length < systems.length) {
      const ready = systems.filter((s) => !done.has(s.name) && [...needs.get(s.name) ].every((n) => done.has(n)));
      if (!ready.length) {
        const stuck = systems.filter((s) => !done.has(s.name)).map((s) => s.name);
        throw new Error('CinderEngine: systems wait on each other in a circle: ' + stuck.join(', '));
      }
      ready.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      out.push(ready[0]);
      done.add(ready[0].name);
    }
    return (ordered = out);
  }

  /* Pairs of systems that write the same thing in the same phase without an order between them: legal (the name
     order still decides, the same way every time) but worth knowing, and the first thing a reviewer should read. */
  function check()                          {
    const list = order();
    const position = new Map(list.map((s, i) => [s.name, i]));
    const before = (a            , b            )          => {
      const seen = new Set        ();
      const stack = [b.name];
      while (stack.length) {
        const n = stack.pop() ;
        if (n === a.name) return true;
        if (seen.has(n)) continue;
        seen.add(n);
        const s = list[position.get(n) ];
        for (const x of s.after) if (position.has(x)) stack.push(x);
        for (const other of list) if (other.before.includes(n)) stack.push(other.name);
      }
      return false;
    };
    const conflicts           = [];
    for (const s of list) if (s.phase === 'publish' && s.writes.length) conflicts.push(`${s.name}: a publish system writes ${s.writes.join(', ')}`);
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (a.phase !== b.phase) continue;
        const shared = a.writes.filter((w) => b.writes.includes(w) || b.reads.includes(w)).concat(b.writes.filter((w) => a.reads.includes(w)));
        if (shared.length && !before(a, b) && !before(b, a)) conflicts.push(`${a.name} / ${b.name}: ${[...new Set(shared)].join(', ')}`);
      }
    }
    return { conflicts };
  }

  /* ---- what each battle keeps: accumulators, timings, events ---------------------------------------------------- */
  /* Held beside the battle in a WeakMap, never on it: the battle's own state (what the proofs hash, what a save
     might copy) is untouched by the engine's bookkeeping. */

                                                               
                                                                           
                                                                   
                                                                                             

  const states = new WeakMap                     ();
  function stateOf(sim        )              {
    let s = states.get(sim);
    if (!s) states.set(sim, (s = { acc: new Map(), timing: new Map(), ring: { cap: 4096, seq: 0, items: [] } }));
    return s;
  }

  const clock               = typeof performance !== 'undefined' ? () => performance.now() : () => Date.now();

  function runPhase(sim     , phase       , dt        )       {
    const list = order();
    let state                     = null;
    for (const s of list) {
      if (s.phase !== phase) continue;
      if (s.when && !s.when(sim)) continue;
      state ||= stateOf(sim);
      let runs = 1;
      let step = dt;
      if (s.every && s.every > dt) {
        /* A slow system banks the step's time and runs, with exactly `every`, once enough has built up. The steps
           are a fixed length, so this lands on the same steps in every engine and on every machine. */
        const acc = (state.acc.get(s.name) || 0) + dt;
        runs = 0;
        let left = acc;
        while (left >= s.every - 1e-9) { runs++; left -= s.every; }
        state.acc.set(s.name, left);
        step = s.every;
      }
      for (let k = 0; k < runs; k++) {
        const t0 = clock();
        s.run(sim, step);
        const ms = clock() - t0;
        let timing = state.timing.get(s.name);
        if (!timing) state.timing.set(s.name, (timing = { calls: 0, ms: 0, maxMs: 0 }));
        timing.calls++;
        timing.ms += ms;
        if (ms > timing.maxMs) timing.maxMs = ms;
      }
    }
  }

  /* Events: things that happen once (a round fired, a man hit, a cloud bursting) for whoever reads them later, the
     drawing and the sound included, instead of each of them wrapping the method that made it happen. */
  function emit(sim     , type        , data      )       {
    const ring = stateOf(sim).ring;
    ring.items.push({ seq: ++ring.seq, t: sim.time || 0, type, data });
    if (ring.items.length > ring.cap) ring.items.splice(0, ring.items.length - ring.cap);
  }
  function since(sim     , seq        )                {
    const items = stateOf(sim).ring.items;
    let i = items.length;
    while (i > 0 && items[i - 1].seq > seq) i--;
    return items.slice(i);
  }

  /* What the engine knows of itself, for the inspector, the atlas diagrams and anyone learning the code. */
  function describe()                                                                                                                                    {
    return order().map((s) => ({ name: s.name, phase: s.phase, every: s.every || null, reads: s.reads, writes: s.writes, after: s.after, before: s.before }));
  }
  function profile(sim        )                                                                                    {
    const timing = stateOf(sim).timing;
    return order().filter((s) => timing.has(s.name)).map((s) => {
      const t = timing.get(s.name) ;
      return { name: s.name, calls: t.calls, ms: +t.ms.toFixed(3), meanMs: +(t.ms / t.calls).toFixed(4), maxMs: +t.maxMs.toFixed(3) };
    });
  }

  /* The publish phase's hook is put last among the step's end hooks, and only when it is first wanted (a snapshot
     attached to a battle). The engine's own end hook is registered as engine.js loads, near the top of the battle's
     files, so the end hooks of files loaded later (dispatch, groupPlan, holdout, ...) run after it; a publish run from
     there would hand over a step that was not yet finished. Registered on demand, it also means a battle with nothing
     to publish (every headless run, every proof) has no new hook at all. */
  function publishLast()       {
    const S = root.CinderSim && root.CinderSim.Simulation;
    const frame = S && S.stepFrame;
    if (!frame) return;
    const at = frame.end.findIndex((h                  ) => h.name === 'enginePublish');
    if (at >= 0 && at === frame.end.length - 1) return;
    if (at >= 0) frame.end.splice(at, 1);
    frame.end.push({ name: 'enginePublish', fn: function (           dt        ) { runPhase(this, 'publish', dt); } });
    frame.sorted = null;
  }

  const CinderEngine = { table, fnv1a, system, order: () => order().map((s) => s.name), check, describe, profile, emit, since, runPhase, publishLast };
  root.CinderEngine = CinderEngine;

  /* Into the step: the step frame's named hooks run at the start and the end of every step that is fought. */
  const Sim = root.CinderSim && root.CinderSim.Simulation;
  if (Sim && Sim.onStepStart && Sim.onStepEnd) {
    Sim.onStepStart('engine', function (           dt        ) { runPhase(this, 'start', dt); });
    Sim.onStepEnd('engine', function (           dt        ) { runPhase(this, 'end', dt); });
  }

  if (typeof module !== 'undefined') module.exports = CinderEngine;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/snapshot.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* snapshot.ts (Seed 7.1, the battle off the main thread, stage 1): the picture of a battle as named columns, written
   once at the end of every step, double-buffered, so that the battle can be fought on one thread and drawn on another.

   Why columns and not the battle's own objects: copying every man whole (functions dropped, other men as ids) was
   measured at 46 ms to copy, 46 to serialise and 41 to read back, 3.8 MB a time, for 331 men with 386 distinct fields
   each. The cost is in the field names. A table of what is drawn is a few kilobytes and copies in microseconds.

   The columns are draw-tween.js's own (where a man is, which way he faces, where his head looks, which way he is
   going, and the flags that say not to slide him across a change), plus the few things a sketch of the fight needs
   (his posture, pace, side, health, weapon and what he means to do, when he last fired and was last hit). Positions
   stay 64-bit, as draw-tween keeps them, so a picture drawn from the table is drawn from the same numbers.

   Who writes: the engine system 'snapshot.write', in the 'publish' phase, after the step's last word. Its `when` is
   false unless a snapshot is attached to that battle, so a headless run and every proof run nothing new.
   Who reads: the page (battle-link.ts), by copying the front buffer into rows of its own and checking that nobody
   wrote while it copied. The page never waits on the battle; at worst it keeps last frame's rows. */
(function (root     ) {
  'use strict';

                                                                                
                                            
                                                                                                                               
                                                                                                                                                                                           

  /* ---- the schema ------------------------------------------------------------------------------------------------ */

  /* One row per sim.units index, in that order (draw-tween's own indexing). */
  const MEN          = {
    id: 'i32',                         // checks the row is the same man in both snapshots; a different id never slides
    x: 'f64', y: 'f64', z: 'f64',
    angle: 'f64', head: 'f64', travel: 'f64',          // u.angle, u.head, u._travel
    pitch: 'f32', lean: 'f32', speed: 'f32',           // the drawn pose: the aim's pitch, u.lean, u._speed
    shotAt: 'f32', hitAt: 'f32',                       // battle time of his last shot and his last hit (-1: never)
    flags: 'u16',
    posture: 'u8', pace: 'u8', team: 'u8', hp: 'u8',
    weapon: 'u16',                                     // a word of the weapon dictionary; 0xffff none
    intent: 'u8',                                      // a word of the intent dictionary; 255 past its end
  };
  /* Vehicles, transports, boats, aircraft, helicopters and drones, in draw-tween's eachObject order. */
  const OBJECTS          = {
    id: 'i32', kind: 'u8', flags: 'u8',
    x: 'f64', y: 'f64', z: 'f64', angle: 'f64', turretAngle: 'f64', heading: 'f64',
  };

  /* A man's flags. The first six are draw-tween's manFlags (draw-tween.js is a page file and is not loaded with the
     battle, so they are written out here, bit for bit the same); the rest say what the sketch draws differently. */
  const FLAG = {
    alive: 1, mounted: 2, carried: 4, editorRemoved: 8, dragged: 16, inVehicle: 32,
    down: 64, possessed: 128, zombie: 256, mech: 512, swimming: 1024,
  }         ;
  /* An object's flags: draw-tween's objFlags. */
  const OBJ_FLAG = { whole: 1, destroyed: 2, departed: 4, editorRemoved: 8 }         ;
  const KIND = ['vehicle', 'tank', 'transport', 'boat', 'aircraft', 'helicopter', 'drone', 'extraction', 'aftermath', 'outbreak']         ;

  /* The shared header: Int32Array(16). Each buffer has its own rows, step and write count, because the back buffer may
     hold a different number of men from the front one (a reinforcement arriving between two publishes). */
  const H = {
    menHash: 0, objectsHash: 1, front: 2, publishes: 3, step: 4, menRows: 5, objectRows: 6, state: 7,
    writes: 8,      // 8 + buffer: odd while that buffer is being written (a seqlock each)
    rows: 10,       // 10 + buffer: men rows in that buffer
    objRows: 12,    // 12 + buffer: object rows in that buffer
    stepOf: 14,     // 14 + buffer: the step that buffer shows
  }         ;
  /* The clock: Float64Array(8). [0], [1] the battle time of buffer 0 and 1; then the step's length, the battle speed
     (battle seconds per wall second) and the mean step's milliseconds, which only the worker's pacing writes. */
  const C = { time: 0, h: 2, simRate: 3, stepMs: 4 }         ;
  const STATE = { result: 1, paused: 2, stopped: 4 }         ;

  const schemaText = (name        , cols         )         => name + '|' + Object.keys(cols).map((k) => k + ':' + cols[k]).join(';');
  const HASHES = { men: CinderEngine.fnv1a(schemaText('men', MEN))          , objects: CinderEngine.fnv1a(schemaText('objects', OBJECTS))           };

  /* ---- words: the strings a column holds by number -------------------------------------------------------------- */
  /* Weapon, intent, posture and pace are words, not numbers. Each kind keeps a dictionary that grows as the battle
     meets new words: the page is sent the whole of it in 'ready' and what is new in each 'stepped'. Growing it beats a
     fixed list, which would drift from the battle's own words the first time somebody added one. */
                                                           
  const WORD_MAX                           = { weapon: 0xfffe, intent: 254, posture: 254, pace: 254 };
  const WORD_NONE                           = { weapon: 0xffff, intent: 255, posture: 255, pace: 255 };
                                                                                                                                              
  function newWords()        {
    return {
      list: { weapon: [], intent: [], posture: [], pace: [] },
      index: { weapon: new Map(), intent: new Map(), posture: new Map(), pace: new Map() },
      fresh: [],
    };
  }
  function word(w       , kind          , text         )         {
    if (typeof text !== 'string' || !text) return WORD_NONE[kind];
    const known = w.index[kind].get(text);
    if (known !== undefined) return known;
    const list = w.list[kind];
    if (list.length >= WORD_MAX[kind]) return WORD_NONE[kind];
    const i = list.length;
    list.push(text);
    w.index[kind].set(text, i);
    w.fresh.push([kind, i, text]);
    return i;
  }

  /* ---- the snapshot -------------------------------------------------------------------------------------------- */

                      
                    
                       
                        
                        
                            
                 
                                                                                                            
                                           
   
                                                                                                                                                                                                          

  const canShare = ()          => typeof SharedArrayBuffer !== 'undefined';
  function bytes(n        , shared         )                  { return shared ? new SharedArrayBuffer(n) : new ArrayBuffer(n); }

  /* A snapshot sized for a battle: its men and objects and a quarter again, so a reinforcement rarely makes it grow. */
  function create(menCount        , objectCount        , options                       = {})           {
    const shared = options.shared !== false && canShare();
    const menCap = Math.max(16, Math.ceil(menCount * 1.25));
    const objCap = Math.max(8, Math.ceil(objectCount * 1.25));
    const header = new Int32Array(bytes(16 * 4, shared));
    const clock = new Float64Array(bytes(8 * 8, shared));
    header[H.menHash] = HASHES.men | 0;
    header[H.objectsHash] = HASHES.objects | 0;
    header[H.front] = 1;   // the first publish writes buffer 0
    const pair = (name        , cols         , cap        )                 =>
      [CinderEngine.table(name, cols, { capacity: cap, shared }), CinderEngine.table(name, cols, { capacity: cap, shared })];
    return { shared, header, clock, men: pair('men', MEN, menCap), objects: pair('objects', OBJECTS, objCap), words: newWords(), onGrow: null };
  }

  function buffers(s          )          {
    return {
      header: s.header.buffer, clock: s.clock.buffer,
      men: [s.men[0].buffer, s.men[1].buffer], objects: [s.objects[0].buffer, s.objects[1].buffer],
      menCapacity: s.men[0].capacity, objectCapacity: s.objects[0].capacity,
    };
  }

  /* The page's side of a snapshot made by the worker: views on the same memory, no copy. */
  function adopt(b         )           {
    const pair = (name        , cols         , bufs                                    , cap        )                 =>
      [CinderEngine.table(name, cols, { buffer: bufs[0], capacity: cap }), CinderEngine.table(name, cols, { buffer: bufs[1], capacity: cap })];
    return {
      shared: true, header: new Int32Array(b.header), clock: new Float64Array(b.clock),
      men: pair('men', MEN, b.men, b.menCapacity), objects: pair('objects', OBJECTS, b.objects, b.objectCapacity),
      words: newWords(), onGrow: null,
    };
  }

  /* ---- writing (the battle's side) ------------------------------------------------------------------------------ */

  const num = (v         )         => (typeof v === 'number' ? v : NaN);
  const orZero = (v         )         => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const orNever = (v         )         => (typeof v === 'number' && Number.isFinite(v) ? v : -1);

  function manFlags(sim     , u     )         {
    return (u.alive ? FLAG.alive : 0) | (u.mounted ? FLAG.mounted : 0) | (u.carried ? FLAG.carried : 0)
      | (u.editorRemoved ? FLAG.editorRemoved : 0) | (u.draggedBy != null ? FLAG.dragged : 0) | (u.vehicle ? FLAG.inVehicle : 0)
      | (u.alive && u.incapacitated ? FLAG.down : 0) | (u.possessed || sim.possessed === u ? FLAG.possessed : 0)
      | (u.zombie ? FLAG.zombie : 0) | (u.mech ? FLAG.mech : 0) | (u.swimming ? FLAG.swimming : 0);
  }

  /* Only reads, and only plain fields: an accessor that did work on a read would make the picture change the battle.
     The digest of a battle with a snapshot attached is the same as without (harness/thread-proof.cjs proves it). */
  function writeMen(sim     , t       , w       )         {
    const U = sim.units         ;
    const n = U.length;
    const c = t.col;
    for (let i = 0; i < n; i++) {
      const u = U[i];
      c.id[i] = typeof u.id === 'number' ? u.id : -1;
      c.x[i] = num(u.x); c.y[i] = num(u.y); c.z[i] = orZero(u.z);
      c.angle[i] = num(u.angle); c.head[i] = num(u.head); c.travel[i] = num(u._travel);
      c.pitch[i] = u.ctrl && typeof u.ctrl.pitch === 'number' ? u.ctrl.pitch : 0;
      c.lean[i] = orZero(u.lean); c.speed[i] = orZero(u._speed);
      c.shotAt[i] = orNever(u.lastShotAt);
      c.hitAt[i] = u.lastHit ? orNever(u.lastHit.time) : -1;
      c.flags[i] = manFlags(sim, u);
      c.posture[i] = word(w, 'posture', u.posture);
      c.pace[i] = word(w, 'pace', u.pace);
      c.team[i] = (u.team | 0) & 255;
      const hp = typeof u.hp === 'number' ? u.hp : 0;
      c.hp[i] = hp <= 0 ? 0 : hp >= 255 ? 255 : Math.round(hp);
      c.weapon[i] = word(w, 'weapon', u.weapon);
      c.intent[i] = word(w, 'intent', u.intent);
    }
    return n;
  }

  /* draw-tween's eachObject walk, with each thing's kind. */
  function eachObject(s     , fn                                )       {
    const V = s.vehicles; if (V) for (let i = 0; i < V.length; i++) fn(V[i], 0);
    if (s.tank && !(V && V.indexOf(s.tank) >= 0)) fn(s.tank, 1);
    const T = s.transports; if (T) for (let i = 0; i < T.length; i++) fn(T[i], 2);
    const B = s.boats; if (B) for (let i = 0; i < B.length; i++) fn(B[i], 3);
    const A = s.aircraft; if (A) for (let i = 0; i < A.length; i++) fn(A[i], 4);
    /* (One rotor, and from One fleet 7.194 always: a mission's record of an aircraft is not an object of its own; the
       aircraft is one of s.rotors) */
    const D = s.drones; if (D && D.list) for (let i = 0; i < D.list.length; i++) fn(D.list[i], 6);
  }
  function countObjects(sim     )         { let n = 0; eachObject(sim, () => { n++; }); return n; }

  const idOf = (id         )         => (typeof id === 'number' ? id | 0 : CinderEngine.fnv1a(String(id)) | 0);
  function writeObjects(sim     , t       )         {
    let n = 0;
    eachObject(sim, (o, kind) => {
      if (n >= t.capacity) return;
      const c = t.col;
      c.id[n] = idOf(o.id); c.kind[n] = kind;
      c.flags[n] = (o.hp > 0 ? OBJ_FLAG.whole : 0) | (o.destroyed ? OBJ_FLAG.destroyed : 0) | (o.departed ? OBJ_FLAG.departed : 0) | (o.editorRemoved ? OBJ_FLAG.editorRemoved : 0);
      c.x[n] = num(o.x); c.y[n] = num(o.y); c.z[n] = num(o.z);
      c.angle[n] = num(o.angle); c.turretAngle[n] = num(o.turretAngle); c.heading[n] = num(o.heading);
      n++;
    });
    return n;
  }

  /* A table too small for the battle gets new, larger buffers (both of the pair, so they stay alike). The page goes on
     reading the old ones, which no longer change, until it is sent the new ones. */
  function fit(s          , men        , objects        )       {
    let grew = false;
    if (men > s.men[0].capacity) { const cap = Math.ceil(men * 1.25); s.men[0].ensure(cap); s.men[1].ensure(cap); grew = true; }
    if (objects > s.objects[0].capacity) { const cap = Math.ceil(objects * 1.25); s.objects[0].ensure(cap); s.objects[1].ensure(cap); grew = true; }
    if (grew && s.onGrow) s.onGrow(s);
  }

  /* One publish: write the buffer the page is not pointed at, then point it there. */
  function write(sim     , s          )       {
    const h = s.header;
    fit(s, sim.units.length, countObjects(sim));
    const b = 1 - Atomics.load(h, H.front);
    Atomics.add(h, H.writes + b, 1);                       // odd: being written
    const men = writeMen(sim, s.men[b], s.words);
    const objects = writeObjects(sim, s.objects[b]);
    h[H.rows + b] = men;
    h[H.objRows + b] = objects;
    h[H.stepOf + b] = sim.tick | 0;
    s.clock[C.time + b] = typeof sim.time === 'number' ? sim.time : 0;
    Atomics.add(h, H.writes + b, 1);                       // even: done
    Atomics.store(h, H.front, b);                          // point the page at it
    h[H.step] = sim.tick | 0; h[H.menRows] = men; h[H.objectRows] = objects;
    if (sim.result) h[H.state] |= STATE.result;
    Atomics.add(h, H.publishes, 1);
  }

  /* Beside the battle, never on it: the battle's own state (what the proofs hash, what a save copies) is untouched. */
  const attached = new WeakMap                  ();
  function attach(sim     , s          )           {
    attached.set(sim, s);
    CinderEngine.publishLast();
    write(sim, s);              // the first picture at once, before the first step
    return s;
  }
  function detach(sim     )       { attached.delete(sim); }
  function of(sim     )                  { return (sim && attached.get(sim)) || null; }

  CinderEngine.system({
    name: 'snapshot.write',
    phase: 'publish',            // after the step's last word; a publish system may read anything and write nothing
    reads: ['units', 'vehicles', 'transports', 'aircraft', 'drones'], writes: [],
    when: (sim     ) => attached.has(sim),
    run(sim     ) { write(sim, attached.get(sim) ); },
  });

  /* ---- reading (the page's side) -------------------------------------------------------------------------------- */

                                                                                                                                                       
  function newFrame(s          )        {
    return {
      men: CinderEngine.table('men', MEN, { capacity: s.men[0].capacity }),
      objects: CinderEngine.table('objects', OBJECTS, { capacity: s.objects[0].capacity }),
      menRows: 0, objectRows: 0, time: -1, step: -1, arrivedAt: 0, publishes: -1,
    };
  }

  /* Copy the front buffer into `into`, and keep it only if nobody wrote that buffer while it was copied. Three tries,
     then give up and keep what was there: the main thread may never wait on the battle. */
  function copy(s          , into       )          {
    const h = s.header;
    for (let tries = 0; tries < 3; tries++) {
      const f = Atomics.load(h, H.front);
      const w = Atomics.load(h, H.writes + f);
      if (w & 1) continue;                                   // being written: look again
      const men = s.men[f], objects = s.objects[f];
      const nm = Math.min(h[H.rows + f], men.capacity), no = Math.min(h[H.objRows + f], objects.capacity);
      if (nm > into.men.capacity) into.men.ensure(men.capacity);
      if (no > into.objects.capacity) into.objects.ensure(objects.capacity);
      for (const k in MEN) into.men.col[k].set(men.col[k].subarray(0, nm));
      for (const k in OBJECTS) into.objects.col[k].set(objects.col[k].subarray(0, no));
      const time = s.clock[C.time + f], step = h[H.stepOf + f], publishes = h[H.publishes];
      if (Atomics.load(h, H.writes + f) !== w) continue;     // written while we copied: look again
      into.menRows = nm; into.objectRows = no; into.time = time; into.step = step; into.publishes = publishes;
      return true;
    }
    return false;
  }

  /* The page's picture: the last two snapshots it read, and where between them to draw. The picture runs one step
     behind the battle, as draw-tween's does. A row slides from `prev` to `cur` only if it is the same man in the same
     state and moved no further than a man can (draw-tween's LIMIT and SNAP, read from draw-tween itself); otherwise he
     is drawn where `cur` has him. */
                     
                       
                                          
                                
                                               
                               
                                           
                                 
                                                                                  
                                                   
                                                          
                            
   

  function wrap(a        )         { const TAU = Math.PI * 2; a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }

  function picture(s          )          {
    const tween = root.CinderTween;
    const limit         = tween && tween.LIMIT ? tween.LIMIT.man : 0;      // no draw-tween, no sliding
    const snap         = tween && typeof tween.SNAP === 'number' ? tween.SNAP : 0;
    const p          = {
      snapshot: s, prev: newFrame(s), cur: newFrame(s), spare: newFrame(s), alpha: 1, time: 0, tries: 0, torn: 0, reads: 0,
      /* Once a frame: if the battle has published since the last read, the current becomes the previous and the new
         one is read in. Returns whether there was a new one. */
      read(now        )          {
        const h = p.snapshot.header;
        if (Atomics.load(h, H.publishes) === p.cur.publishes) return false;
        const spare = p.spare;                     // a third frame: a torn copy never spoils the two being drawn
        p.tries++;
        if (!copy(p.snapshot, spare)) { p.torn++; return false; }
        if (spare.step === p.cur.step) return false;
        spare.arrivedAt = now;
        p.spare = p.prev; p.prev = p.cur; p.cur = spare;
        p.reads++;
        return true;
      },
      /* tDraw = cur.time - h + (now - cur.arrivedAt) x speed, kept between prev.time and cur.time. Returns alpha. */
      at(now        , speed        )         {
        const { prev, cur } = p;
        const h = p.snapshot.clock[C.h] || 1 / 30;
        if (prev.time < 0 || cur.time <= prev.time) { p.alpha = 1; p.time = cur.time; return 1; }
        let t = cur.time - h + ((now - cur.arrivedAt) / 1000) * speed;
        if (t < prev.time) t = prev.time;
        if (t > cur.time) t = cur.time;
        p.time = t;
        return (p.alpha = (t - prev.time) / (cur.time - prev.time));
      },
      /* Bit 1: his turning may be drawn between the snapshots; bit 2: his position may. */
      manSlides(i        )         {
        const { prev, cur } = p;
        if (!limit || p.alpha >= 1 || i >= prev.menRows || i >= cur.menRows) return 0;
        const a = prev.men.col, b = cur.men.col;
        if (a.id[i] !== b.id[i] || a.flags[i] !== b.flags[i]) return 0;
        const steps = Math.max(1, cur.step - prev.step);
        const dx = b.x[i] - a.x[i], dy = b.y[i] - a.y[i], far = limit * steps;
        return 1 | (dx * dx + dy * dy <= far * far ? 2 : 0);
      },
      manX(i        )         { const b = p.cur.men.col.x[i]; return p.manSlides(i) & 2 ? p.prev.men.col.x[i] + (b - p.prev.men.col.x[i]) * p.alpha : b; },
      manY(i        )         { const b = p.cur.men.col.y[i]; return p.manSlides(i) & 2 ? p.prev.men.col.y[i] + (b - p.prev.men.col.y[i]) * p.alpha : b; },
      manAngle(i        )         {
        const b = p.cur.men.col.angle[i];
        if (!(p.manSlides(i) & 1)) return b;
        const d = wrap(b - p.prev.men.col.angle[i]);
        return Math.abs(d) > snap ? b : b - d * (1 - p.alpha);
      },
      word(kind          , i        )                { const list = p.snapshot.words.list[kind]; return i < list.length ? list[i] : null; },
      learn(fresh                                   )       { for (const [kind, i, text] of fresh) p.snapshot.words.list[kind][i] = text; },
      /* New buffers from the worker (a table grew): the frames keep their rows, the reads go to the new memory. */
      swap(next          )       { next.words = p.snapshot.words; p.snapshot = next; },
    };
    return p;
  }

  /* The words met so far, all of them (for 'ready'), and what is new since the last call (for 'stepped'). */
  function allWords(s          )                             {
    const l = s.words.list;
    return { weapon: l.weapon.slice(), intent: l.intent.slice(), posture: l.posture.slice(), pace: l.pace.slice() };
  }
  function freshWords(s          )                                    { const f = s.words.fresh; s.words.fresh = []; return f; }

  const CinderSnapshot = {
    MEN, OBJECTS, FLAG, OBJ_FLAG, KIND, HEADER: H, CLOCK: C, STATE, hashes: HASHES,
    create, buffers, adopt, attach, detach, of, write, picture, allWords, freshWords, countObjects,
  };
  root.CinderSnapshot = CinderSnapshot;
  if (typeof module !== 'undefined') module.exports = CinderSnapshot;
})(typeof globalThis !== 'undefined' ? globalThis : this);

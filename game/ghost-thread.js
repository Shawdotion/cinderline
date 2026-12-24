/* GENERATED from src/ghost-thread.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ghost-thread.ts (the ghost battle's switch): the watched battle fought on a thread of its own, and the page drawing its
   ghost (showcase/reading/battle-thread-plan.md; first built as A core of its own 7.67, 18 Nov, and never shipped).

   The page steps the battle inside its animation frame and then draws (game.ts), so the picture comes at the step's
   pace: at 7.328 the base battle (502 men) stepped in 18 ms on the mean and 145-183 at its worst, beside a 16 ms
   drawing. Here the battle the page launches is built twice from the same seed and settings: in a worker
   (battle-worker.ts), which fights it, and on the page, which never steps it and lays on it each step the worker sends
   (ghost.ts). Every page script reads the ghost as it read the battle, and the page's clock, pause and speed stay the
   page's: game.ts lays a step whenever its clock would have stepped one, and a step that has not come yet waits for the
   next frame.

   THE PACE. The worker steps at most `lead` steps past the last step the page has laid (3 at one speed, more when the
   page lays several a frame) and waits for the page to say what it has laid (ack). So an order given on a picture takes
   effect a few steps later (3 steps, a tenth of a second at thirty a second), as if given a tenth of a second late.

   THE CHECK. The page's ghost and the worker's battle must be the same battle: what the drawing reads of each as it was
   set up (P.ghostDump) is compared field by field before a step is laid (S.ghostCompare). Anything different, and the
   worker is let go: the ghost has never been stepped, so it is still the battle as it was made, and the page fights it
   itself, as before.

   THE ORDERS. The command panel's orders (command-ui.ts, game.ts) run on the ghost, so the panel has its answer at once
   (how many men moved, or why not), and go to the worker with what they changed on the ghost (ghostForget): the battle
   makes of the order what it makes of it, a few steps on, and the next diff sends those men whole, so the ghost is the
   battle's again either way. The player's own hands (first person, a vehicle's wheel, an aircraft's stick) and the
   sandbox's tools write onto the battle from the page every frame; they stay with battles fought on the page, and a
   hand put out on a battle fought in the worker is held back with a word on the page saying why. The wraps that do
   this are the battle's own (ghost-relay.ts), and ask the link here (GH.thread) which battle is the worker's ghost.

   THE PAGE'S EYES AND EARS. What the page's watchers are told at the outlet's points (the sound, the drawing's blood and
   bursts, the words said aloud) is noted in the worker at every point the page watches and told to them here, step by
   step, after the step's changes are laid (ghost-relay.ts).

   The setup's BATTLE THREAD chooses: By its size (the default: a core of its own from T.autoMen men, else this page),
   This page (as it has been) or Its own. A battle fought on the page runs nothing here. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || typeof document === 'undefined') return;
  const S = SIM.Simulation, P = S.prototype, GH = S.ghostModel, L = root.CinderLink;
  if (!GH || !L || typeof P.ghostApply !== 'function' || typeof P.ghostDump !== 'function') return;

  const T      = S.threadModel = S.threadModel || {
    /* on: every battle on its own thread; auto: a battle of autoMen men or more. Measured in the page (headless Edge,
       2026-12-09): 179 men drew at 117 frames a second fought on the page and 98 on a thread of its own (the page lays
       each step, the worker diffs it), 906 men at 1.8 on the page and 133 on its own thread */
    on: false,
    auto: true,
    autoMen: 300,
    lead: 3,
    leadMax: 16,
    /* page scripts that shape the battle where it is fought: the atlas's shaping of a launch, the minute after a result */
    extras: ['atlas-place.js', 'run-on.js'],
    /* modes whose tools write onto the battle from the page as it runs */
    pageOnly: ['sandbox'],
  };
  T.stats = { launched: 0, refused: 0, lays: 0, layMs: 0, orders: 0, held: 0, why: null                 , firstBytes: 0 };
  /* (the command panel's orders and the player's own hands: the battle's lists, GH.orders and GH.hands, ghost-relay.ts) */
  /* members an order may change inside without a new list or length: always sent whole after one */
  const ALWAYS = ['squads', 'orderMarks'];

                    
                                                                                                     
                                                                                                      
   
  let cur                = null;

  function stop(why               )       {
    const th = cur; if (!th) return;
    cur = null; th.dead = true;
    if (th.handle) th.handle.stop();
    if (why) { T.stats.why = why; console.info('Cinderline: the battle is fought on the page: ' + why); if (th.up && th.up.wake) th.up.wake(); }
  }
  /* (Already fought 7.407) Its core let go of, for what is left of the battle to be fought there as fast as it can and kept (fought-play.ts TP.rest): the
     thread, and what the battle on it was made from. The battle on the page stands where it was last told. Null if it is not on a core. */
  const holds = (g     )          => !!cur && cur.sim === g && cur.ready && !cur.dead && !!cur.handle.release;
  const release = (g     )      => { const th = cur; if (!th || !holds(g)) return null; cur = null; th.dead = true; return { worker: th.handle.release(), ...th.made }; };
  /* a battle let go of on the page (a RESTART made another) lets its worker go too */
  setInterval(() => { if (cur && root.sim !== cur.sim) stop(null); }, 1000);

  /* ---- the launch ------------------------------------------------------------------------------------------------ */
  /* `up`: a battle fought beforehand and taken over at the step on the page (fought-play.ts): its settings and seed, and
     `from`, the parts of its file that lead there. The worker brings its own battle to that step and sends the whole of it
     with its first diff, so there is no setup to compare. If no worker takes it, `wake` readies the page's own. */
  function begin(g     , up      )       {
    if (!g || !g.units || !(up || T.on || (T.auto && g.units.length >= T.autoMen))) return;
    if (!up && T.pageOnly.includes(g.mode)) { T.stats.refused++; T.stats.why = 'the ' + g.mode + "'s tools write onto the battle from the page"; return; }
    const no = L.why(); if (no) { T.stats.refused++; T.stats.why = no; return; }
    const settings = JSON.parse(JSON.stringify((up && up.settings) || S.settings || {}));
    const h = g.stepSeconds || 1 / 60;
    /* the ghost as it was set up, before anything is laid on it */
    const was = up ? null : g.ghostDump(0);
    const th         = { sim: g, handle: null, queue: [], pending: [], laid: 0, ready: false, dead: false, lead: T.lead, lastEnd: 0, perFrame: 0, ms: 0, diffMs: 0, up, made: null };
    cur = th;
    T.stats.launched++; T.stats.why = null;
    /* the points the page's watchers watch, noted where the battle is fought */
    const relay = S.outlet ? Object.keys(S.outlet.watched()) : [];
    /* the seed it was launched with: g.seed is the dice's state, moved on by every roll since */
    const seed = up ? up.seed : g.operationSeed != null ? g.operationSeed : g.diceSeed;
    /* (Every word 7.419) What the launch wrote in the battle's log once it was set up: the draw's own line (random-start.ts). The
       worker's battle is made from the seed and the settings, and had no such line: the check found the two different, and no
       battle of the draw was ever fought on a thread of its own. So the line goes too, and is written there at the same moment. */
    const said = !up && g.randomSkirmish && g.randomSkirmish.said ? [g.randomSkirmish.said] : undefined;
    th.made = { settings, seed };
    L.start({ settings, seed, autoplay: !!g.autoplay, h, clocked: false, paced: 'page', lead: T.lead, onSound: true, snapshot: false,
      ghost: true, extras: up ? [] : T.extras, said, setupDump: !up, from: up ? up.from : undefined, relay }, {
      stepped: (m     ) => { if (!th.dead) th.queue.push(m); },
      /* (the worker stops at an error, as the page's frames stop at one in a battle fought here: said on the page too) */
      error: (m     ) => { if (th.dead) return; console.warn('Cinderline: the battle\'s thread failed', m && m.message, m && m.stack); T.stats.why = 'failed: ' + (m && m.message); say('The battle stopped on its own core: ' + (m && m.message || 'an error') + '.'); },
    }, up ? { timeoutMs: 180000 } : {}).then((r     ) => {
      if (th.dead) { if (r.handle) r.handle.stop(); return; }
      if (!r.handle) { stop(r.reason || 'no worker'); return; }
      th.handle = r.handle;
      const diffs = up ? [] : setupCheck(was, r.handle.ready && r.handle.ready.dump);
      if (diffs.length) { stop('its setup differs from the worker\'s at ' + JSON.stringify(diffs[0]).slice(0, 240)); return; }
      for (const p of th.pending) th.handle.call(p.op, p.args, p.touched);
      th.pending.length = 0;
      th.ready = true;
    });
  }
  /* What the page reads of the two battles as they were set up, the same in every field. Members only the page has are its
     own caches (scorch, decals) and are left out. */
  function setupCheck(a     , b     )        {
    if (!b) return [['no setup came from the worker']];
    for (const k of Object.keys(a.mem)) if (!(k in b.mem)) delete a.mem[k];
    return S.ghostCompare(a, b, 4, true);
  }

  /* outermost on every launch (the last script): whatever the page's own wraps make, that battle is the one sent */
  function wrapLaunch()       {
    const base = root.launchOperation;
    if (typeof base !== 'function' || base.__thread) return;
    const wrapped = function (         ) {
      /* (Already fought 7.407: a launch that is only to be caught and fought ahead leaves the battle on the page alone) */
      if (!(root.CinderTape && root.CinderTape.asked)) stop(null);
      const r = base.apply(this, arguments);
      try { begin(root.sim); } catch (e     ) { stop('could not be sent: ' + (e && e.message)); }
      return r;
    };
    (wrapped       ).__thread = true;
    root.launchOperation = wrapped;
  }

  /* ---- the frame's side (game.ts) -------------------------------------------------------------------------------- */
  function due()          { return !!cur && cur.ready && cur.queue.length > 0; }
  function lay()       {
    const th = cur; if (!th || !th.ready) return;
    const m = th.queue.shift(); if (!m) return;
    const t0 = performance.now();
    if (m.ghost) th.sim.ghostApply(m.ghost);
    th.laid = m.step;
    /* the worker's own time a step, and the part of it spent telling the page (the diff), as running means */
    if (typeof m.ms === 'number') { th.ms = th.ms ? th.ms * 0.95 + m.ms * 0.05 : m.ms; th.diffMs = th.diffMs ? th.diffMs * 0.95 + (m.diffMs || 0) * 0.05 : (m.diffMs || 0); }
    T.stats.lays++; T.stats.layMs += performance.now() - t0;
    /* the lead: twice what the page lays in a frame, and one, so a frame never finds the next step still to come because
       the worker was waiting for its ack; grown at once, let down one step a second. Steps laid in one frame follow each
       other within a millisecond or so; a gap of more is a new frame. At most T.leadMax: a page given few frames (a
       covered window) lays ten a frame, and an order must not wait seconds. */
    if (t0 - th.lastEnd > 3) th.perFrame = 0;
    th.perFrame++;
    const want = Math.min(T.leadMax || 16, Math.max(T.lead, 2 * th.perFrame + 1));
    if (want > th.lead) th.lead = want;
    else if (want < th.lead && T.stats.lays % 30 === 0) th.lead--;
    th.handle.ack(m.step, th.lead);
    th.lastEnd = performance.now();
  }

  /* ---- the orders --------------------------------------------------------------------------------------------- */
  /* A man or a vehicle as the worker finds it again ({man: id}, {vehicle: id}); a point or an option as it is. */
  function wire(g     , x     , d        )      {
    if (x === null || typeof x !== 'object') return typeof x === 'function' ? undefined : x;
    if (d > 5) return undefined;
    if (Array.isArray(x)) return x.map((y     ) => wire(g, y, d + 1));
    if (typeof x.id === 'number' && g.units[x.id] === x) return { man: x.id };
    if (x.id != null && ((g.vehicles && g.vehicles.indexOf(x) >= 0) || g.tank === x)) return { vehicle: x.id };
    const o      = {};
    for (const k of Object.keys(x)) { const v = wire(g, x[k], d + 1); if (v !== undefined) o[k] = v; }
    return o;
  }
  const memberKeys = (g     )           => Object.keys(g).filter((k) => !GH.fixed.includes(k) && !GH.local.includes(k) && typeof g[k] !== 'function');
  /* what an order may change on the ghost, looked at before it: each man's every field and every member, by value or by
     reference, a list by its length too (a click's worth) */
  function look(g     )      {
    const F           = GH.fieldsOf(g), U = g.units, men        = new Array(U.length);
    for (let i = 0; i < U.length; i++) {
      const u = U[i]; if (!u) continue;
      const a = new Array(F.length * 2);
      for (let j = 0; j < F.length; j++) { const v = u[F[j]]; a[2 * j] = v; a[2 * j + 1] = Array.isArray(v) ? v.length : -1; }
      men[i] = a;
    }
    const mem      = {};
    for (const k of memberKeys(g)) { const v = g[k]; mem[k] = [v, Array.isArray(v) ? v.length : -1]; }
    return { F, men, mem };
  }
  function touched(g     , was     , args       )      {
    const F           = was.F, U = g.units, men = new Set        ();
    for (let i = 0; i < U.length; i++) {
      const u = U[i]; if (!u) continue;
      const a = was.men[i];
      if (!a) { men.add(u.id); continue; }
      for (let j = 0; j < F.length; j++) {
        const v = u[F[j]], w = a[2 * j];
        if ((v !== w && (v === v || w === w)) || (Array.isArray(v) ? v.length : -1) !== a[2 * j + 1]) { men.add(u.id); break; }
      }
    }
    /* the men and vehicles the order names: what it did inside their records is not seen from outside */
    const veh = new Set     (), vids = new Set((g.vehicles || []).map((v     ) => v && v.id));
    const named = (x     , d        )       => {
      if (typeof x === 'number') { if (Number.isInteger(x) && x >= 0 && g.units[x]) men.add(x); if (vids.has(x)) veh.add(x); return; }
      if (!x || typeof x !== 'object' || d > 2) return;
      if (Array.isArray(x)) { for (const y of x) named(y, d + 1); return; }
      if (typeof x.id === 'number' && g.units[x.id] === x) men.add(x.id);
      else if (x.id != null && vids.has(x.id)) veh.add(x.id);
    };
    for (const a of args) named(a, 0);
    const sim           = [], mem           = [];
    for (const k in was.mem) {
      const v = g[k], w = was.mem[k];
      if (v !== w[0] || (Array.isArray(v) ? v.length : -1) !== w[1]) (GH.sim.includes(k) ? sim : mem).push(k);
    }
    for (const k of ALWAYS) if (k in g && !mem.includes(k)) mem.push(k);
    return { men: [...men], sim, mem, fleet: veh.size ? { vehicles: [...veh] } : undefined };
  }
  /* The link the battle's own wraps ask (ghost-relay.ts): whether a battle is the ghost of the one in the worker; an order
     run on it, then sent with what it changed; the player's own hands, which write the battle from the page every frame,
     refused (not on a battle fought in a worker, yet). */
  GH.thread = {
    ghostOf: (g     )          => !!cur && cur.sim === g && !cur.dead,
    order(g     , op        , base     , args       )      {
      const th = cur          , was = look(g);
      let r     ;
      try { r = base.apply(g, args); }
      finally {
        const t = touched(g, was, args), w = wire(g, args, 0);
        T.stats.orders++;
        if (th.handle && !th.dead) th.handle.call(op, w, t); else th.pending.push({ op, args: w, touched: t });
      }
      return r;
    },
    refused(_g     , m        )       {
      T.stats.held++;
      console.info('Cinderline: the player\'s own hands stay with battles fought on the page (' + m + ')');
      say('This battle is fought on a core of its own. A man, a wheel or a stick is taken only in a battle fought on this page: BATTLE THREAD in the setup, This page.');
    },
  };
  /* a word on the page, under the top bar, for a few seconds (the battle's own notes are drawn only in a man's eyes) */
  let sayEl                     = null, sayT      = 0;
  function say(text        )       {
    if (!document.body) return;
    if (!sayEl) {
      sayEl = document.createElement('div');
      sayEl.style.cssText = 'position:fixed;left:50%;top:84px;transform:translateX(-50%);max-width:520px;padding:8px 14px;background:var(--panel);color:var(--text);border:1px solid var(--line);font-size:12px;line-height:1.45;z-index:60;pointer-events:none;transition:opacity .5s;opacity:0';
      document.body.appendChild(sayEl);
    }
    sayEl.textContent = text; sayEl.style.opacity = '1';
    clearTimeout(sayT); sayT = setTimeout(() => { if (sayEl) sayEl.style.opacity = '0'; }, 6000);
  }

  /* ---- the setup's choice ------------------------------------------------------------------------------------------ */
  function choice()       {
    let v                = null;
    try { v = localStorage.getItem('cinderline.battleThread'); } catch (e) { /* none kept */ }
    const set = (w               )       => { T.on = w === 'worker'; T.auto = w !== 'worker' && w !== 'page'; };
    set(v);
    const fp = document.querySelector('#firePlan');
    const label = fp && fp.closest('label');
    if (!label || document.querySelector('#battleThread')) return;
    label.insertAdjacentHTML('afterend', '<label class="setup-label">BATTLE THREAD<select id="battleThread">' +
      '<option value="auto">By its size · its own from ' + T.autoMen + ' men, else this page</option>' +
      '<option value="page">This page · fought where it is drawn, as it has been</option>' +
      '<option value="worker">Its own · fought on a core of its own, the page draws it</option></select></label>' +
      '<p id="battleThreadNote" class="setup-note">Its own: the battle is fought on another core and the page draws what it sends, ' +
      'so the picture keeps its pace however heavy the fight. Orders from the command panel go across, a tenth of a second ' +
      'after the picture they were given on; first person, driving and flying by hand, and the sandbox stay with battles fought on the page.</p>');
    const el = document.querySelector('#battleThread')                            ;
    if (!el) return;
    el.value = T.on ? 'worker' : T.auto ? 'auto' : 'page';
    el.addEventListener('change', () => { set(el.value); try { localStorage.setItem('cinderline.battleThread', el.value); } catch (e) { /* not kept */ } });
  }

  wrapLaunch();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', choice); else choice();

  root.CinderThread = {
    get sim() { return cur && !cur.dead ? cur.sim : null; },
    get state() { return cur ? { ready: cur.ready, queue: cur.queue.length, laid: cur.laid, lead: cur.lead, ms: cur.ms, diffMs: cur.diffMs } : null; },
    due, lay, stop, begin, holds, release, model: T,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

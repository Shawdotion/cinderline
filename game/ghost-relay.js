/* GENERATED from src/ghost-relay.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The ghost's relay (the ghost battle, ghost.ts): what the page does when the battle does something, done on the page's
   copy of a battle fought in a worker.

   The page watches the battle at the outlet's points and nowhere else (outlet.ts, One way 7.247): a round on a man, a
   burst, a door worked, a transmission, a sound and what made it, the end of each step. With the battle fought in a worker
   those calls happen there, where no page script watches, and the copy on the page never steps; so nothing of it would
   be seen or heard. So:

   In the worker (P.ghostRecord(points), with the points the page watches): a watcher of the battle's own at each of them
   notes every call, with what it was handed as it was handed it (a man by his id, as in a diff: ghost.ts copy), what it
   gave back, and the calls noted while it ran (a step holds every call made in it; a sound holds the page's own
   playSound the battle called inside it). The battle's onSound, which is the page's playSound on the page, is noted the
   same way (P.ghostNote). What was noted goes with the next diff (P.ghostCalls).

   On the page (P.ghostReplay, after the diff it came with is laid): each noted call told to the page's watchers as the
   outlet's own wrap tells them (S.outlet.replay): their befores, the calls inside it, their afters, on the copy as the
   step left it. The battle's own work is not done again: its result is already in the diff.

   A call made while an order from the page was applied in the worker (a forced assault said over the net) was done on the
   page already, when the order ran on the copy for the panel's answer: marked (P.ghostMarkPage) and not told twice.
   Neither side asked (a battle on the page, a headless proof): nothing here runs. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, GH = S.ghostModel;
  if (!GH || !GH.copy || !S.outlet) return;
  GH.relayStats = { calls: 0, replayed: 0, skipped: 0 };
  /* A battle set up is the page's own (its copy was set up on the page and its watchers saw it): never noted. */
  GH.relayNever = GH.relayNever || ['setup'];

  /* what each recording battle has noted since the last diff, and the call being made (calls inside it go on its list) */
                                         
  const REC = new WeakMap          ();
  function note(sim     , R     , m        , a                )      {
    GH.bindStep(sim);
    const args = new Array(a.length);
    for (let i = 0; i < a.length; i++) args[i] = GH.copy(a[i], 0);
    const node      = { m, a: args, r: undefined, k: null };
    if (R.top) (R.top.k || (R.top.k = [])).push(node); else R.list.push(node);
    GH.relayStats.calls++;
    return node;
  }

  /* the worker's side: a watcher of its own at each point the page watches */
  P.ghostRecord = function (           points          )       {
    if (REC.has(this)) return;
    const R      = { list: [], top: null };
    REC.set(this, R);
    for (const m of points) {
      if (GH.relayNever.includes(m) || !S.outlet.points.includes(m)) continue;
      S.outlet.watch(m, {
        before: (sim     , a     ) => {
          const R2 = REC.get(sim); if (!R2) return undefined;
          const node = note(sim, R2, m, a), up = R2.top;
          R2.top = node;
          return { node, up };
        },
        after: (sim     , _a     , r     , tok     ) => {
          const R2 = REC.get(sim); if (!R2 || !tok) return;
          if (r !== undefined) tok.node.r = GH.copy(r, 0);
          R2.top = tok.up;
        },
      });
    }
  };
  /* A call the battle makes to the page that is none of the outlet's points (its onSound, given it by whoever made it):
     noted where it was made, inside the noted call that made it, and made again on the copy's own (the page's playSound). */
  P.ghostNote = function (           m        , a       )       { const R = REC.get(this); if (R) note(this, R, m, a); };
  P.ghostCalls = function (         )                    {
    const R = REC.get(this); if (!R || !R.list.length) return undefined;
    const out = R.list; R.list = [];
    return out;
  };
  /* where the list stood before an order from the page was applied, and every call noted since marked as the page's */
  P.ghostMark = function (         )         { const R = REC.get(this); return R ? R.list.length : -1; };
  P.ghostMarkPage = function (           from        )       {
    const R = REC.get(this); if (!R) return;
    for (let i = from; i < R.list.length; i++) R.list[i].page = 1;
  };

  /* the page's side: the noted calls told to the page's watchers, in their order, after the diff they came with is laid */
  function replay(g     , node     )       {
    GH.relayStats.replayed++;
    const args = node.a.map((x     ) => GH.live(g, x));
    const inner = node.k ? () => { for (const kid of node.k) replay(g, kid); } : null;
    if (node.m === 'onSound') { if (typeof g.onSound === 'function') g.onSound.apply(g, args); return; }
    S.outlet.replay(node.m, g, args, node.r === undefined ? undefined : GH.live(g, node.r), inner);
  }
  P.ghostReplay = function (           calls                   )       {
    if (!calls) return;
    for (const node of calls) {
      if (node.page === 1) { GH.relayStats.skipped++; continue; }
      replay(this, node);
    }
  };

  /* ---- the ghost of a battle fought elsewhere: the page's orders and its player's hands ---------------------------
     The page gives orders and takes a man, a wheel or a stick through the battle's own methods. On a battle that is the
     ghost of one fought in a worker (GH.thread, which the page's link sets, ghost-thread.ts, says which battle that is),
     an order runs here, so its answer and what it changed are on the page at once, and goes to the worker after
     (GH.thread.order); the player's own hands, which write into the battle from the page every frame, are refused
     (GH.thread.refused). On any other battle each runs as it did. These were the page's wraps (7.67), and a page file
     must not put a method on the battle (One way 7.247): being another battle's ghost is this battle's own state, so the
     wraps are the battle's, outermost of its own (the last of its scripts), and the page names only its link. */
  GH.orders = GH.orders || ['setAutoplay', 'command', 'postOrder', 'groupOrder', 'formationOrder', 'mountUp', 'debus', 'setStance', 'setReins', 'setAllReins',
    /* (Word of command 7.380) whose side the player holds (src/ai-orders.ts setControl), and an order said aloud
       (word-of-command.ts sayOrder) */
    'setControl', 'sayOrder',
    /* (The mayfly 7.348) a hover vehicle told what to do by the page's buttons (mayfly.ts), and the Laboratory's test
       (laboratory.ts) */
    'mayflyOrder', 'labOrder', 'mayflyRunOrder',
    /* (Green light 7.354) a drop called from the page's control (paratroopers-fx.ts) */
    'requestDrop',
    /* (The Relief Column 7.366) you, booked in at the base's money office (relief-column.ts) */
    'columnOrder',
    /* (At a word 7.373) the field tools and the line (sandbox.ts, spawn-line.ts): a hand edit of a battle fought in a
       worker was made on the ghost alone, where nothing steps it, so what it made stood where it was put for ever */
    'adminSpawn', 'adminUndo', 'spawnLineCommand'];
  GH.hands = GH.hands || ['possess', 'takeWheel', 'takeStick'];
  /* (an order an order gives on its way, a group's to each man, goes with the one given) */
  let inOrder = false;
  for (const op of GH.orders) {
    const base = P[op];
    if (typeof base !== 'function' || base.__ghost) continue;
    const w = function (         ) {
      const L = GH.thread;
      if (inOrder || !L || !L.ghostOf(this)) return base.apply(this, arguments);
      inOrder = true;
      try { return L.order(this, op, base, Array.prototype.slice.call(arguments)); }
      finally { inOrder = false; }
    };
    (w       ).__ghost = true;
    P[op] = w;
  }
  for (const m of GH.hands) {
    const base = P[m];
    if (typeof base !== 'function' || base.__ghost) continue;
    const w = function (         ) {
      const L = GH.thread;
      if (L && L.ghostOf(this)) { L.refused(this, m); return false; }
      return base.apply(this, arguments);
    };
    (w       ).__ghost = true;
    P[m] = w;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
